const assert = require('node:assert/strict')
const { resolve } = require('node:path')
const { pathToFileURL } = require('node:url')
const { chromium } = require('playwright')

async function openTitle(browser, touch = false) {
  const context = await browser.newContext({ hasTouch: touch, isMobile: touch, offline: true })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('request', (request) => {
    if (/^https?:/.test(request.url())) errors.push('Solicitud de red durante el juego sin conexión')
  })
  await page.addInitScript(() => {
    window.requestAnimationFrame = () => 0
    document.addEventListener('securitypolicyviolation', (event) => {
      throw Error('Recurso bloqueado por ' + event.effectiveDirective)
    })
  })
  await page.goto(pathToFileURL(resolve(__dirname, '..', process.argv[2] || 'index.html')).href)
  const policy = await page.evaluate(
    () => document.querySelector('meta[http-equiv="Content-Security-Policy"]')?.content ?? ''
  )
  assert.match(policy, /default-src 'none'/)
  assert.doesNotMatch(policy, /'unsafe-inline'|'unsafe-eval'/)
  if (await page.locator('script[src]').count()) assert.match(policy, /script-src 'self'/)
  else assert.match(policy, /script-src 'sha256-/)
  assert.deepEqual(errors, [])
  await page.locator('#campaign').waitFor({ state: 'visible' })
  return { page, errors }
}

async function openGame(browser, touch = false) {
  const { page, errors } = await openTitle(browser, touch)
  await page.keyboard.press('Enter')
  assert(await page.evaluate('screenId === "cine"'))
  await page.keyboard.press('Escape')
  assert(await page.evaluate('screenId === "game" && game === "start"'))
  return { page, errors }
}

async function verifySave(browser) {
  const { page, errors } = await openTitle(browser)
  const other = await page.context().newPage()
  await other.goto(page.url())
  await other.evaluate(() => {
    const progress = { wins: [2550, 2630, 2590, 2730], epilogue: true }
    localStorage.setItem('tuquito.historia.v1', JSON.stringify(progress))
  })
  await other.close()
  await page.keyboard.press('m')
  await page.reload()
  await page.locator('#campaign').waitFor({ state: 'visible' })
  assert.equal(await page.locator('#campaignName').textContent(), 'Ver el final')
  assert.equal(await page.locator('#volume').getAttribute('aria-pressed'), 'false')
  assert.deepEqual(errors, [])
  await page.context().close()
  console.log('Silenciar conserva el final pendiente de otra pestaña al recargar')
}

async function advance(page, ticks) {
  await page.evaluate((steps) => {
    for (let i = 0; i < steps; i++) tick()
    draw()
  }, ticks)
}

async function verifyHeldKey(page) {
  for (const code of ['ArrowRight', 'KeyD']) {
    await page.evaluate('reset()')
    await page.keyboard.down(code)
    await advance(page, 1100)
    await page.keyboard.down(code)
    assert(await page.evaluate('game === "start" && lives === 2 && lifeTicks === 0'), code)
    await page.keyboard.up(code)
    await page.keyboard.press('ArrowLeft')
    assert(await page.evaluate('game === "run" && lives === 2 && desired === 2'))
  }
}

async function verifyKeyboard(browser) {
  const { page, errors } = await openGame(browser)
  await page.keyboard.press('ArrowLeft')
  await advance(page, 120)
  assert(await page.evaluate('game === "run" && eaten > 0 && charge === maxCharge'))
  await page.keyboard.press('Space')
  assert(await page.evaluate('hiddenTicks > 0 && uses === 1'))
  await page.keyboard.press('p')
  assert(await page.evaluate('mode === "pause"'))
  assert(await page.locator('#mixPanel').isVisible())
  for (let i = 0; i < 8; i++) {
    await page.keyboard.down('Tab')
    assert(await page.locator('#panel :focus').count(), 'Tab sostenido salió de la pausa')
  }
  await page.keyboard.up('Tab')
  await page.keyboard.press('Escape')
  assert(await page.evaluate('!mode && game === "run"'))
  await verifyHeldKey(page)
  assert.deepEqual(errors, [])
  await page.context().close()
  console.log('Teclado, apagón, foco en pausa y nueva pulsación tras la captura correctos')
}

function center(page, selector, id) {
  return page.locator(selector).evaluate((element, id) => {
    element.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    const rect = element.getBoundingClientRect()
    const x = rect.x + rect.width / 2
    const y = rect.y + rect.height / 2
    const target = document.elementFromPoint(x, y)
    if (!element.contains(target)) throw Error(element.id + ' tapado por ' + target?.tagName)
    return { x, y, id }
  }, id)
}

async function verifyHeldTouch(page, touch, left) {
  const right = await center(page, '#small [data-dir="0"]', 1)
  await page.evaluate('reset()')
  await touch('touchStart', right)
  await advance(page, 1100)
  await touch('touchMove', left)
  await touch('touchEnd')
  assert(await page.evaluate('game === "start" && lives === 2 && lifeTicks === 0'))
  await page.touchscreen.tap(left.x, left.y)
  assert(await page.evaluate('game === "run" && lives === 2 && desired === 2'))
}

async function verifyTouch(browser) {
  const { page, errors } = await openGame(browser, true)
  const input = await page.context().newCDPSession(page)
  const touch = (type, ...touchPoints) => input.send('Input.dispatchTouchEvent', { type, touchPoints })
  for (const [width, height] of [[320, 568], [375, 812], [820, 1180], [844, 390]]) {
    await page.setViewportSize({ width, height })
    const moon = await center(page, '#off', 2)
    const left = await center(page, '#small [data-dir="2"]', 1)
    for (const both of [false, true]) {
      await page.evaluate('reset()')
      if (both) await touch('touchStart', left)
      else await page.keyboard.press('ArrowLeft')
      await advance(page, 120)
      assert(await page.evaluate('charge === maxCharge'))
      if (both) {
        await touch('touchStart', left, moon)
        assert(await page.evaluate('!!padTouch && hiddenTicks > 0'))
        await touch('touchEnd')
      } else await page.touchscreen.tap(moon.x, moon.y)
      assert(await page.evaluate('uses === 1 && charge === 0 && hiddenTicks > 0'))
    }
    await verifyHeldTouch(page, touch, left)
    await page.keyboard.press('h')
    await center(page, '#score')
    await center(page, '#returnHome')
    await page.keyboard.press('h')
    console.log(width + '×' + height, 'apagón, dos dedos, captura táctil y ayuda correctos')
  }
  assert.deepEqual(errors, [])
  await page.context().close()
}

async function verify() {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    console.log('Prueba sin conexión de', process.argv[2] || 'index.html')
    await verifySave(browser)
    await verifyKeyboard(browser)
    await verifyTouch(browser)
  } finally {
    await browser.close()
  }
}

verify().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
