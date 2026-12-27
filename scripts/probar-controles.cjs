const assert = require('node:assert/strict')
const { resolve } = require('node:path')
const { pathToFileURL } = require('node:url')
const { chromium } = require('playwright')

async function verify() {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    const page = await browser.newPage({ hasTouch: true, isMobile: true, offline: true })
    const input = await page.context().newCDPSession(page)
    const touch = (type, ...touchPoints) => input.send('Input.dispatchTouchEvent', { type, touchPoints })
    const center = (selector, id) =>
      page.locator(selector).evaluate((element, id) => {
        element.scrollIntoView({ block: 'nearest', inline: 'nearest' })
        const rect = element.getBoundingClientRect()
        const x = rect.x + rect.width / 2, y = rect.y + rect.height / 2
        const target = document.elementFromPoint(x, y)
        if (!element.contains(target)) throw Error(element.id + ' tapado por ' + target?.tagName)
        return { x, y, id }
      }, id)
    await page.addInitScript(() => { window.requestAnimationFrame = () => 0 })
    await page.goto(pathToFileURL(resolve(__dirname, '..', process.argv[2] || 'index.html')).href)
    await page.waitForFunction('ready', null, { polling: 25 })
    await page.keyboard.press('Enter')
    await page.keyboard.press('Escape')
    for (const [width, height] of [[320, 568], [375, 812], [820, 1180], [844, 390]]) {
      await page.setViewportSize({ width, height })
      const moon = await center('#off', 2)
      const left = await center('#small [data-dir="2"]', 1)
      for (const both of [false, true]) {
        await page.evaluate('reset()')
        if (both) await touch('touchStart', left)
        else await page.keyboard.press('ArrowLeft')
        await page.evaluate('for (let i = 0; i < 120; i++) tick()')
        assert(await page.evaluate('charge === maxCharge'))
        if (both) {
          await touch('touchStart', left, moon)
          assert(await page.evaluate('!!padTouch && hiddenTicks > 0'))
          await touch('touchEnd')
        } else await page.touchscreen.tap(moon.x, moon.y)
        assert(await page.evaluate('uses === 1 && charge === 0 && hiddenTicks > 0'))
      }
      await page.keyboard.press('h')
      await center('#score')
      await center('#returnHome')
      await page.keyboard.press('h')
      console.log(width + '×' + height, 'apagón, dos dedos y ayuda correctos')
    }
    for (const code of ['ArrowRight', 'KeyD']) {
      await page.evaluate('reset()')
      await page.keyboard.down(code)
      await page.evaluate('for (let i = 0; i < 1100; i++) tick()')
      await page.keyboard.down(code)
      assert(await page.evaluate('game === "start" && lives === 2 && lifeTicks === 0'), code)
      await page.keyboard.up(code)
      await page.keyboard.press('ArrowLeft')
      assert(await page.evaluate('game === "run" && lives === 2 && desired === 2'))
    }
    console.log('La nueva vida espera una pulsación nueva')
  } finally {
    await browser.close()
  }
}

verify().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
