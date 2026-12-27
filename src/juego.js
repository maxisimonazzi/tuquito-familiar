'use strict'

let round = 1,
  runSeed = 0,
  fullView = false,
  bestScore = 0,
  oldBest = 0,
  lastTotal = 0,
  storedScore = 0
const recordKey = 'tuquito.eterna.record'
function readBest() {
  try {
    const value = Number(localStorage.getItem(recordKey))
    if (Number.isSafeInteger(value) && value >= 0) return value
  } catch {}
  return 0
}
bestScore = storedScore = readBest()
function saveBest() {
  if (bestScore <= storedScore) return
  try {
    bestScore = Math.max(readBest(), bestScore)
    localStorage.setItem(recordKey, String(bestScore))
    storedScore = bestScore
  } catch {
    storageWarning()
  }
}
let index = 0,
  world,
  start,
  lair,
  mill,
  lane,
  gate,
  layout,
  board,
  shrines,
  ways,
  lengths,
  passable,
  count,
  baseDog,
  doorX,
  doorY
const gateOpen = () => eaten === count
const food = new Uint8Array(total)
const px = (x) => 93 + 46.45 * x,
  py = (y) => 96 + 46.42 * y
const mapped = (n, axis, unit) => {
  let p = [[0, 0]]
  for (let i = 0; i < axis.length; i += 2) p.push([axis[i + 1], Math.round(unit(axis[i]))])
  p.push(unit === px ? [W, W] : [H, H])
  for (let i = 1; i < p.length; i++)
    if (n <= p[i][0])
      return p[i - 1][1] + ((n - p[i - 1][0]) * (p[i][1] - p[i - 1][1])) / (p[i][0] - p[i - 1][0])
  return n
}

let endless = false
function configure() {
  if (endless) index = (round - 1) % 4
  world = endless ? sow(runSeed, round, index) : { ...levels[index], mind: index }
  layout = world.tiles
  start = world.start
  lair = world.lair
  shrines = world.shrines
  mill = cell(world.exit, 4)
  lane = cell(world.exit, 3)
  gate = cell(world.exit, 2)
  doorX = world.door ? mapped(world.door[0], world.ax, px) : px(world.exit)
  if (world.door && world.mirror) doorX = W - doorX
  doorY = world.door ? mapped(world.door[1], world.ay, py) : py(2) + 7
  board = layout.concat(lane, gate)
  ways = new Array(total)
  lengths = new Array(total)
  passable = new Set(board)
  baseDog = (world.speed * 8) / clockRate
  count = layout.length - shrines.length - 3
  for (const n of board) {
    ways[n] = directions.map((d) => {
      const x = X(n) + dx[d],
        y = Y(n) + dy[d],
        m = cell(x, y)
      return x >= 0 && x < cols && passable.has(m) ? m : -1
    })
  }
  for (const n of board) {
    const costs = new Uint16Array(total).fill(65535),
      q = [n]
    costs[n] = 0
    for (let j = 0; j < q.length; j++)
      for (const k of ways[q[j]]) {
        if (k >= 0 && costs[k] === 65535) {
          costs[k] = costs[q[j]] + 1
          q.push(k)
        }
      }
    lengths[n] = costs
  }
}
const exiting = (p) =>
  p === hero &&
  p.y < 32 &&
  p.y >= 16 &&
  Math.abs(p.x - world.exit * 8) < 3.1 &&
  gateOpen() &&
  (p.n === gate || p.n === lane)
    ? clamp((32 - p.y) / 14, 0, 1)
    : 0
const sx = (p) => px(p.x / 8) + exiting(p) * (doorX - px(world.exit)),
  sy = (p) => py(p.y / 8) + exiting(p) * (doorY - py(2) - 8)
const make = (n, d) => ({ x: X(n) * 8, y: Y(n) * 8, n, d, phase: 0, walk: 0, still: true })
let game = 'start',
  ready = false,
  hero,
  dog,
  desired,
  points,
  lives,
  eaten,
  scares,
  mode = '',
  hunt = 0,
  runTicks = 0,
  elapsed = 0,
  lifeTicks = 0
let dark = 0,
  burst = 0,
  lit = 0,
  impact = 0,
  lag = 0,
  last = 0,
  hold = 0,
  loss = 0,
  fx = [],
  atPointer = null,
  drag = null,
  alarm = 0,
  fanfare = 0,
  shake = 0
let hiddenTicks = 0,
  charge = 0,
  scent = [],
  gateTicks = 0,
  night = 0,
  notice = 0,
  uses = 0
const stride = 16 / 32,
  scaredDog = 10 / 32,
  chew = clockRate / 6.2 - 8 / stride
let chewDebt = 0,
  covered = 0,
  danger = 0
const cellAt = (p) => cell(Math.floor((p.x + 3) / 8), Math.floor((p.y + 4) / 8))
const triggerNear = () => dist(hero, dog) < 8 * 4.2
function resetLife() {
  hero = make(start, 0)
  dog = make(lair, X(lair) > X(start) ? 2 : 0)
  chewDebt = 0.5
  game = 'start'
  desired = 0
  atPointer = null
  drag = null
  hold = 0
  loss = 0
  hunt = 0
  lifeTicks = 0
  alarm = 0
  hiddenTicks = 0
  scent = []
  night = 0
  notice = 0
  lit = 0
  dark = 0
  burst = 0
  impact = 0
  shake = 0
  fx = []
  lag = 0
}
function reset() {
  if (!endless || round === 1) {
    points = 0
    lives = 3
  }
  lastTotal = points
  eaten = scares = uses = runTicks = fanfare = charge = gateTicks = covered = danger = 0
  ways[mill][3] = -1
  food.fill(0)
  for (const n of layout)
    if (n !== start && n !== lair && n !== mill) food[n] = shrines.includes(n) ? 2 : 1
  resetLife()
  fillSugar()
  closePanel()
  syncStats()
  $('hint').textContent = ''
}
function syncStats() {
  for (const [i, k] of Array.from($('cells').children).entries()) k.classList.toggle('full', i < charge)
  if (endless) bestScore = Math.max(bestScore, points)
  $('topscore').textContent = String(bestScore).padStart(6, '0')
  $('goal').textContent = '/ ' + count
  $('got').textContent = eaten
  $('points').textContent = String(points).padStart(6, '0')
  for (const [i, k] of Array.from($('lives').children).entries()) k.classList.toggle('fill', i < lives)
  $('lives').setAttribute('aria-label', lives + ' vidas')
}
function requestDir(d) {
  if (!ready || mode || screenId !== 'game') return
  if (game === 'start') {
    game = 'run'
    fullView = false
    updatePreview()
    lag = 0
    last = performance.now()
    sound('start')
  }
  if (game === 'run') {
    desired = d
    atPointer = null
  }
}
function puff(x, y, num, color, power) {
  for (let i = 0; i < num; i++) {
    const a = Math.random() * TAU,
      k = power * (0.38 + 0.62 * Math.random())
    fx.push({
      x,
      y,
      vx: Math.cos(a) * k,
      vy: Math.sin(a) * k - 23,
      size: 1.6 + Math.random() * 2.4,
      color,
      left: 0,
      life: 0.16 + Math.random() * (num > 6 ? 0.51 : 0.16),
    })
  }
}
function blackout() {
  if (!ready || mode || screenId !== 'game' || game !== 'run' || hiddenTicks || hunt) return
  if (charge < maxCharge) {
    notice = 105
    return
  }
  charge = 0
  hiddenTicks = nightTime
  notice = 0
  uses++
  scent = [hero.n]
  let n = hero.n,
    d = hero.d
  for (let i = 0; i < 15; i++) {
    const edges = ways[n]
    if (edges[d] === -1 || edges[d] === lane) {
      const open = directions.filter((k) => k !== back(d) && edges[k] !== -1 && edges[k] !== lane)
      if (!open.length) break
      d = open[0]
    }
    n = edges[d]
    scent.push(n)
  }
  lit = 0
  alarm = 0
  sound('out')
  syncStats()
}
function unlock() {
  ways[mill][3] = lane
  gateTicks = 0
  notice = 0
  sound('whistle')
  puff(doorX, doorY, 20, '#ffe09e', 119)
}
function enterMill() {
  game = 'win'
  fanfare = 141
  hiddenTicks = 0
  hunt = 0
  dark = 0
  burst = 0.55
  night = 0
  lit = 0
  if (!endless) clearChapter()
  sound('win')
  puff(doorX, doorY, 31, '#ffe29d', 132)
}
function turnTail() {
  if (dog.x % 8 === 0 && dog.y % 8 === 0) {
    guideDog(true)
    return
  }
  const split = dog.d % 2 ? dog.y : dog.x
  const left =
    dog.d % 2 ? cell(dog.x / 8, Math.floor(split / 8)) : cell(Math.floor(split / 8), dog.y / 8)
  const right = left + (dog.d % 2 ? cols : 1)
  const toLeft = lengths[hero.n][left],
    toRight = lengths[hero.n][right]
  if (toLeft !== toRight) dog.d = (toLeft > toRight ? 2 : 0) + (dog.d % 2)
}
function collect(n) {
  const item = food[n]
  if (!item) return
  food[n] = 0
  if (item === 1) {
    removeSugar(n)
    eaten++
    points += 10
    chewDebt += chew
    hold = Math.floor(chewDebt)
    chewDebt -= hold
    if (!hiddenTicks) {
      lit = 1
      if (charge < maxCharge && ++charge === maxCharge) {
        notice = 0
        sound('ready')
      }
    }
    puff(
      px(X(n)),
      py(Y(n)),
      hiddenTicks ? 2 : 5,
      hiddenTicks ? '#a2c1d5' : '#fff8be',
      hiddenTicks ? 33 : 77
    )
    sound('sugar')
    if (eaten === count) unlock()
  } else {
    points += 50
    hold = 7
    hunt = limit
    burst = 1
    lit = 1
    alarm = 0
    shake = 0.17
    hiddenTicks = 0
    night = 0
    notice = 0
    scares++
    scent = []
    turnTail()
    puff(sx(hero), sy(hero), 27, '#fff0ab', 192)
    sound('blade')
    sound('howl')
  }
  syncStats()
}
function runHero() {
  if (hold > 0) {
    hold--
    return
  }
  hero.phase += stride
  if (hero.phase < 1) return
  hero.phase--
  const edges = ways[hero.n]
  if (atPointer) {
    let nearest = 34
    for (const d of directions) {
      let gain = (atPointer.x - sx(hero)) * dx[d] + (atPointer.y - sy(hero)) * dy[d]
      if (gain > nearest && edges[d] >= 0) {
        nearest = gain
        desired = d
      }
    }
  }
  if (edges[desired] >= 0) hero.d = desired
  const d = hero.d,
    tx = X(hero.n) * 8,
    ty = Y(hero.n) * 8
  if (edges[d] < 0 && ((dy[d] && hero.y === ty) || (dx[d] && hero.x === tx))) {
    hero.still = true
    return
  }
  hero.still = false
  hero.x += dx[d] || Math.sign(tx - hero.x)
  hero.y += dy[d] || Math.sign(ty - hero.y)
  hero.walk++
  const n = cellAt(hero)
  if (n !== hero.n) {
    hero.n = n
    collect(n)
  }
}
function ahead(n, d, size) {
  let z = n
  for (let k = 0; k < size; k++) {
    if (ways[z][d] === -1) {
      const open = directions.filter((v) => ways[z][v] >= 0 && v !== back(d))
      if (open.length !== 1) break
      d = open[0]
    }
    z = ways[z][d]
  }
  return z
}
function predictRoute(steps) {
  let n = hero.n,
    dir = hero.d
  for (let j = 0; j < steps; j++) {
    let choice = -1,
      best = -Infinity
    for (const d of directions) {
      const m = ways[n][d]
      if (m < 0 || d === back(dir) || m === lane) continue
      const onward = ahead(m, d, 2)
      let score = (d === dir ? 1.6 : 0) + 0.2 * lengths[dog.n][onward]
      if (gateOpen()) score -= lengths[mill][onward] * 1.6
      else score += (food[m] === 2 ? 3.5 : food[m] * 1.35) + (food[onward] ? 1 : 0)
      if (score > best) {
        best = score
        choice = d
      }
    }
    if (choice < 0) break
    dir = choice
    n = ways[n][choice]
  }
  return n
}
function guideDog(fleeNow = false) {
  const n = dog.n,
    exits = ways[n]
  const choices = directions.filter(
    (d) => exits[d] !== -1 && exits[d] !== lane && (fleeNow || d !== back(dog.d))
  )
  if (choices.length < 2) {
    dog.d = choices[0] ?? back(dog.d)
    return
  }
  if (hiddenTicks) {
    const pos = scent.indexOf(n)
    const next = pos < 0 ? -1 : exits.indexOf(scent[pos + 1])
    if (choices.includes(next)) {
      dog.d = next
      return
    }
    if (pos !== -1 && choices.includes(dog.d)) return
    const dest = pos === -1 ? scent[0] : scent.at(-1)
    dog.d = choices.sort(
      (a, b) =>
        lengths[dest][exits[a]] - lengths[dest][exits[b]] ||
        (a === dog.d ? -1 : b === dog.d ? 1 : a - b)
    )[0]
    return
  }
  const gap = lengths[hero.n][n]
  let goal = hero.n
  if (!hunt && !hero.still && world.mind && gap > 3) {
    const rhythm = Math.floor(lifeTicks / (world.mind === 3 ? 252 : 391)) % 4
    if (world.mind === 1 && rhythm % 2 === 1) goal = ahead(hero.n, hero.d, Math.min(gap - 1, 4))
    if (world.mind === 2 && rhythm !== 0) goal = predictRoute(Math.min(6, gap))
    if (world.mind === 3) {
      if (rhythm === 1) goal = ahead(hero.n, hero.d, 5)
      else if (rhythm !== 0 || gap > 8) goal = predictRoute(Math.min(8, gap + 1))
      if (gateOpen() && lengths[hero.n][mill] < 10 && gap > 5) goal = ahead(hero.n, hero.d, 3)
    }
  }
  let rank = Infinity,
    go = dog.d
  if (hunt) {
    let refuge = n,
      best = -Infinity
    for (const z of layout) {
      const separation = lengths[z][hero.n],
        travel = lengths[z][n]
      if (travel > separation && gap > 2) continue
      const value = separation - 0.24 * travel
      if (value > best) {
        best = value
        refuge = z
      }
    }
    goal = refuge
  }
  for (const d of choices) {
    const k = exits[d]
    let cost = lengths[goal][k] + 0.18 * lengths[hero.n][k]
    if (hunt) cost = lengths[goal][k] - (gap < 7 ? 2.2 : 0.69) * lengths[hero.n][k]
    if (d === dog.d) cost -= 0.09
    if (cost < rank) {
      go = d
      rank = cost
    }
  }
  dog.d = go
}
function runDog() {
  if (lifeTicks < 48 && !hunt) return
  let rate = baseDog
  const far = lengths[hiddenTicks ? scent[0] : hero.n][dog.n]
  if (hunt) rate = scaredDog
  else if (far > 17) rate = 0.575
  dog.phase += rate
  if (dog.phase < 1) return
  dog.phase--
  if (dog.x % 8 === 0 && dog.y % 8 === 0) guideDog()
  dog.x += dx[dog.d]
  dog.y += dy[dog.d]
  dog.n = cellAt(dog)
  dog.walk++
  dog.still = false
}
function resolve() {
  if (hunt || game !== 'run') return
  if (!hiddenTicks && alarm === 0 && triggerNear()) {
    alarm = 215
    sound('growl')
  }
  if (dist(hero, dog) > 6.1) return
  lives--
  loss = 114
  game = 'caught'
  shake = 0.58
  impact = 1
  atPointer = null
  hiddenTicks = 0
  scent = []
  puff(sx(hero), sy(hero), 25, '#ffb46c', 161)
  sound('caught')
  syncStats()
}
function tick() {
  if (mode || screenId !== 'game') return
  elapsed += step
  shake = Math.max(0, shake - step * 2)
  lit = Math.max(0, lit - step * 4.7)
  burst = Math.max(0, burst - step * 1.1)
  impact = Math.max(0, impact - step * 2)
  for (const p of fx) {
    p.x += p.vx * step
    p.y += p.vy * step
    p.vy += 255 * step
    p.left += step
  }
  if (fx.length) fx = fx.filter((p) => p.left < p.life)
  if (gateOpen() && gateTicks < 500) gateTicks++
  if (notice) notice--
  night += ((hiddenTicks ? 1 : 0) - night) * (hiddenTicks ? 0.29 : 0.135)
  if (game === 'caught') {
    if (--loss <= 0) {
      if (lives === 0) {
        game = 'lost'
        panel('lost')
      } else {
        resetLife()
        if (held.size) requestDir(keymap[Array.from(held).at(-1)])
      }
    }
    return
  }
  if (game === 'win') {
    if (--fanfare === 0) {
      game = 'won'
      if (endless) panel('won')
      else afterChapter()
    } else if (fanfare > 55 && fanfare % 11 === 0) puff(doorX, doorY - 8, 8, '#fff0a5', 99)
    return
  }
  if (game !== 'run') return
  runTicks++
  lifeTicks++
  if (hunt) covered++
  else if (lengths[hero.n][dog.n] <= 4) danger++
  if (alarm) alarm--
  runHero()
  if (game !== 'run') return
  if (hero.n === gate && gateOpen()) {
    enterMill()
    return
  }
  runDog()
  resolve()
  if (game !== 'run') return
  if (hiddenTicks > 0 && --hiddenTicks === 0) {
    scent = []
    sound('on')
    alarm = 0
  }
  if (hunt > 0 && --hunt === 0) {
    sound('chain')
    sound('end')
    alarm = 0
  }
  if (hunt === 142) sound('warn')
  dark += ((hunt ? 0.18 : 1) - dark) * (hunt ? 0.036 : 0.009)
}
