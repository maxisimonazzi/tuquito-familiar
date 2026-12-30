import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createContext, runInContext } from 'node:vm'

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8')
const runs = JSON.parse(read('./recorridos.json'))

function gameContext(saved = new Map()) {
  const noop = () => {}
  const element = { children: [], setAttribute: noop, addEventListener: noop, getContext: () => ({}) }
  const ctx = createContext({
    document: { getElementById: () => element, addEventListener: noop },
    matchMedia: () => ({ matches: false }),
    localStorage: { getItem: (key) => saved.get(key) ?? null, setItem: (key, v) => saved.set(key, v) },
    performance,
    setTimeout: noop,
    clearTimeout: noop,
    updatePreview: noop,
    removeSugar: noop,
    fillSugar: noop,
    closePanel: noop,
    unpad: noop,
    sound: noop,
    mute: noop,
    toggleMusic: noop,
    soundOn: true,
  })
  for (const part of ['base', 'niveles', 'guardado', 'generador', 'juego', 'interfaz', 'historia']) {
    const file = '../src/' + part + '.js'
    runInContext(read(file), ctx, { filename: file })
  }
  const evaluate = (expression) => runInContext(expression, ctx)
  evaluate("ready=true;screenId='game'")
  return { ctx, evaluate }
}

test('Los cuatro recorridos abren la salida y guardan únicamente al cruzarla', () => {
  const saved = new Map()
  const { ctx, evaluate } = gameContext(saved)
  assert.equal(evaluate('finished()'), false)
  for (const [chapter, route] of runs.entries()) {
    evaluate('index=' + chapter)
    ctx.configure()
    ctx.reset()
    assert.equal(evaluate('count'), route.sugar)
    assert.equal(evaluate('ways[mill][3]'), -1)
    let next = 0
    for (let i = 0; i < route.ticks; i++) {
      while (route.inputs[next]?.[0] === i) {
        const action = route.inputs[next++][1]
        if (action === 4) ctx.blackout()
        else ctx.requestDir(action)
      }
      ctx.tick()
      if (i < route.ticks - 1 && i % 100 === 0) assert.equal(evaluate('completed()'), chapter)
    }
    assert.equal(next, route.inputs.length)
    assert.equal(evaluate("game==='win' && hero.n===gate && gateOpen()"), true)
    assert.equal(evaluate('lives'), 3)
    assert.equal(evaluate('scares'), 3)
    assert.equal(evaluate('points'), route.points)
    assert.equal(evaluate('completed()'), chapter + 1)
    assert.equal(evaluate('finished()'), chapter === 3)
  }
  const reopened = gameContext(saved)
  assert.equal(reopened.evaluate('finished() && memory.epilogue'), true)
  assert.equal(reopened.evaluate('rankTotal()'), 10500)
})

test('Solo los puntajes posibles y consecutivos habilitan capítulos y el epílogo', () => {
  const reopen = (wins) => {
    const save = JSON.stringify({ wins, epilogue: true })
    return gameContext(new Map([['tuquito.historia.v1', save]])).evaluate
  }
  const minimum = reopen([2400, 2480, 2440, 2580])
  assert.equal(minimum('finished() && memory.epilogue'), true)
  for (const invalid of [1, 2470, 2490, 2680, '2480', null]) {
    const check = reopen([2450, invalid, 2590, 2730])
    assert.equal(check('completed()'), 1, String(invalid))
    assert.equal(check('rankTotal()'), 2450)
    assert.equal(check('memory.epilogue'), false)
  }
  assert.equal(reopen({ 0: 2550 })('completed()'), 0)
})

test('Una lectura bloqueada conserva la campaña en disco y permite avanzar en la pestaña', () => {
  const story = JSON.stringify({ wins: [2550, 2630, 2590, 2730], epilogue: true })
  const saved = new Map([['tuquito.historia.v1', story]])
  let blocked = true
  const { ctx, evaluate } = gameContext({
    get(key) {
      if (blocked) throw Error('Lectura bloqueada')
      return saved.get(key)
    },
    set: (key, value) => saved.set(key, value),
  })
  ctx.saveChapter(0, 2400)
  assert.equal(evaluate('completed()'), 1)
  assert.equal(gameContext(saved).evaluate('rankTotal()'), 10500)
  assert.equal(evaluate('canSave'), false)
  blocked = false
  ctx.saveChapter(1, 2480)
  assert.equal(evaluate('canSave'), true)
  const reopened = gameContext(saved)
  assert.equal(reopened.evaluate('rankTotal()'), 10500)
  assert.equal(reopened.evaluate('memory.epilogue'), true)
})

test('El récord de La noche eterna sobrevive a una lectura fallida y se actualiza al recuperarse', () => {
  const saved = new Map([['tuquito.eterna.record', '9000']])
  const { ctx, evaluate } = gameContext(saved)
  const read = ctx.localStorage.getItem
  ctx.localStorage.getItem = () => {
    throw Error('Lectura bloqueada')
  }
  saved.set('tuquito.eterna.record', '12000')
  evaluate('bestScore = 9500')
  ctx.saveBest()
  assert.equal(gameContext(saved).evaluate('bestScore'), 12000)
  ctx.localStorage.getItem = read
  ctx.saveBest()
  assert.equal(evaluate('bestScore'), 12000)
  evaluate('bestScore = 12500')
  ctx.saveBest()
  assert.equal(gameContext(saved).evaluate('bestScore'), 12500)
})

test('En I y III se puede elegir cualquier salida sin chocar en el primer segundo y medio', () => {
  const { ctx, evaluate } = gameContext()
  for (const [chapter, speed] of [[0, 7.4], [2, 7.52]]) {
    evaluate('index=' + chapter)
    ctx.configure()
    assert.equal(evaluate('world.speed'), speed)
    assert.equal(evaluate('world.mind'), chapter)
    for (let d = 0; d < 4; d++) {
      ctx.reset()
      ctx.requestDir(d)
      for (let i = 0; i < 60; i++) ctx.tick()
      assert(evaluate('dog.walk > 0'))
      const ticks = evaluate('Math.ceil(1.5 * clockRate)')
      for (let i = 60; i < ticks; i++) ctx.tick()
      assert.equal(evaluate('lives'), 3, 'Capítulo ' + (chapter + 1) + ', dirección ' + d)
    }
  }
})

test('Tras una captura se espera otra dirección sin perder puntos ni más vidas', () => {
  const { ctx, evaluate } = gameContext()
  ctx.configure()
  ctx.reset()
  ctx.requestDir(0)
  for (let i = 0; i < 900 && evaluate('game === "run"'); i++) ctx.tick()
  assert.equal(evaluate('game'), 'caught')
  const before = evaluate('[points, eaten, runTicks, charge]')
  for (let i = 0; i < 900; i++) ctx.tick()
  assert.equal(evaluate('game === "start" && lives === 2 && lifeTicks === 0'), true)
  assert.deepEqual(evaluate('[points, eaten, runTicks, charge]'), before)
  ctx.requestDir(2)
  ctx.tick()
  assert.equal(evaluate('game === "run" && lifeTicks === 1 && desired === 2'), true)
})

test('Las tres cruces duran cuatro segundos y solo seis terrones recargan el apagón', () => {
  const { ctx, evaluate } = gameContext()
  ctx.configure()
  ctx.reset()
  ctx.requestDir(0)
  const food = evaluate('layout.filter(n=>food[n]===1)')
  for (const n of food.slice(0, 5)) ctx.collect(n)
  ctx.blackout()
  assert.equal(evaluate('hiddenTicks'), 0)
  ctx.collect(food[5])
  ctx.blackout()
  assert.equal(evaluate('charge'), 0)
  assert.equal(evaluate('hiddenTicks'), Math.round(1.5 * evaluate('clockRate')))
  ctx.collect(food[6])
  assert.equal(evaluate('charge'), 0)
  const blades = evaluate('layout.filter(n=>food[n]===2)')
  assert.equal(blades.length, 3)
  for (const n of blades) {
    ctx.collect(n)
    assert.equal(evaluate('hiddenTicks'), 0)
    assert.equal(evaluate('hunt'), Math.round(4 * evaluate('clockRate')))
  }
})

test('La noche eterna conserva la semilla y los recorridos transitables en los cuatro escenarios', () => {
  const { ctx, evaluate } = gameContext()
  for (const seed of [0, 1, 3456, 40966, 0xffffffff]) {
    for (let r = 1; r <= 16; r++) {
      const level = ctx.sow(seed, r)
      const cells = new Set(level.tiles)
      const items = [level.start, level.lair, level.exit + 4 * evaluate('cols'), ...level.shrines]
      assert.equal(level.zone, (r - 1) % 4)
      assert.equal(level.art, evaluate('levels[' + level.zone + '].art'))
      assert.equal(cells.size, level.tiles.length)
      assert.deepEqual(ctx.sow(seed, r), level)
      assert.equal(level.shrines.length, 3)
      assert.equal(new Set(items).size, items.length)
      assert(items.every((n) => cells.has(n)))
      const distances = ctx.routes(cells, level.start)
      assert(level.tiles.every((n) => distances[n] >= 0))
      assert(level.speed <= 7.71)
    }
  }
})

test('El último terrón abre el portón y el juego espera a que el jugador salga', () => {
  const { ctx, evaluate } = gameContext()
  ctx.configure()
  ctx.reset()
  ctx.requestDir(0)
  for (const n of evaluate('layout.filter(n=>food[n]===1)')) ctx.collect(n)
  assert.equal(evaluate('gateOpen()&&ways[mill][3]===lane'), true)
  assert.equal(evaluate('game'), 'run')
  assert.equal(evaluate('completed()'), 0)
})

test('El relato y los créditos tienen imágenes, sonidos y tiempos válidos', () => {
  const { evaluate } = gameContext()
  const assets = createContext({})
  runInContext(read('../assets/juego/banco.js'), assets)
  const { IMG, FRAMES, clips } = runInContext('({IMG,FRAMES,clips})', assets)
  const groups = evaluate('segments')
  assert.equal(groups.length, 8)
  for (const [img, len, caption, cues, kind] of [...groups, evaluate('creditRoll')].flat()) {
    assert(Object.hasOwn(FRAMES, img), img)
    if (kind === 'signal') assert.equal(len, 0)
    else assert(len > 0 && caption.length > 0)
    for (const [t, name] of cues) {
      assert(t >= 0 && t < len, name)
      assert(Object.hasOwn(clips, name), name)
    }
  }
  for (const stage of evaluate('levels')) assert(Object.hasOwn(IMG, stage.art))
})

test('La luz lejana responde a los dos destellos cortos y uno largo de los hermanos', () => {
  const { evaluate } = gameContext()
  const [, duration, , cues, kind] = evaluate('creditRoll.at(-1)')
  assert.equal(kind, 'farewell')
  assert.deepEqual(Array.from(cues, ([, clip]) => clip), [
    'spark', 'spark', 'long', 'spark', 'spark', 'long',
  ])
  const times = Array.from(cues, ([t]) => Math.round(t * 1000))
  for (const i of [0, 3]) {
    assert.equal(times[i + 1] - times[i], 540)
    assert.equal(times[i + 2] - times[i], 1100)
  }
  assert(times[3] > times[2] + 790)
  assert(duration * 1000 > times[5] + 790)
})

test('Los créditos vuelven a la portada sin tocar el avance o al resultado tras el epílogo', () => {
  const saved = new Map()
  const { ctx, evaluate } = gameContext(saved)
  const before = evaluate('JSON.stringify(memory)')
  const films = []
  ctx.screenFilm = (parts, done) => films.push({ parts: Array.from(parts), done })
  ctx.showCredits()
  assert.deepEqual(films.shift(), { parts: ['credits'], done: ctx.showTitle })
  assert.equal(evaluate('JSON.stringify(memory)'), before)
  assert.equal(evaluate('finished()'), false)
  assert.equal(saved.size, 0)

  evaluate('memory.wins = [2550, 2630, 2590, 2730]; memory.epilogue = true')
  ctx.showEnding()
  const ending = films.shift()
  assert.deepEqual(ending.parts, [7])
  ending.done()
  assert.deepEqual(films.shift(), { parts: ['credits'], done: ctx.showFinish })
  assert.equal(evaluate('finished() && !memory.epilogue'), true)
  assert.equal(evaluate('rankTotal()'), 10500)
})
