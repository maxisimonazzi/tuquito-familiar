'use strict'

function sequence(seed) {
  let n = seed >>> 0
  return () => {
    n = (n + 0x6d2b79f5) >>> 0
    let t = Math.imul(n ^ (n >>> 15), n | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const neighbors = Array.from({ length: total }, (_, n) =>
  directions
    .map((d) => {
      const x = X(n) + dx[d],
        y = Y(n) + dy[d]
      return x < 0 || y < 0 || x >= cols || y >= rows ? -1 : cell(x, y)
    })
    .filter((m) => m >= 0)
)
function routes(set, n) {
  const q = [n],
    cost = new Int16Array(total).fill(-1)
  cost[n] = 0
  for (let k = 0; k < q.length; k++)
    for (const u of neighbors[q[k]]) {
      if (set.has(u) && cost[u] < 0) {
        q.push(u)
        cost[u] = cost[q[k]] + 1
      }
    }
  return cost
}
function circuit(set) {
  const time = new Int16Array(total),
    low = new Int16Array(total)
  let visits = 0,
    ok = true
  function dfs(n, parent) {
    low[n] = time[n] = ++visits
    let children = 0,
      degree = 0
    for (const u of neighbors[n]) {
      if (!set.has(u)) continue
      degree++
      if (u === parent) continue
      if (time[u]) low[n] = Math.min(low[n], time[u])
      else {
        children++
        dfs(u, n)
        low[n] = Math.min(low[n], low[u])
        if (parent !== -1 && low[u] >= time[n]) ok = false
      }
    }
    if (degree < 2 || (parent === -1 && children > 1)) ok = false
  }
  dfs(set.values().next().value, -1)
  return ok && visits === set.size
}
function sow(seed, rnd, zone = (rnd - 1) % 4) {
  const random = sequence(seed ^ Math.imul(0x2c1b3c6d, rnd))
  const int = (n) => Math.floor(random() * n),
    pick = (a) => a[int(a.length)]
  const set = new Set()
  const horizontal = (x, y, w) => {
    for (let k = 0; k <= w; k++) set.add(cell(x + k, y))
  }
  const vertical = (x, y, h) => {
    for (let k = 0; k <= h; k++) set.add(cell(x, y + k))
  }
  const split = (length, parts, k) => {
    const lo = Math.max(3 * k, length - 5 * (parts - k)),
      hi = Math.min(5 * k, length - 3 * (parts - k))
    return lo + int(hi - lo + 1)
  }

  const stage = levels[zone],
    exit = stage.exit,
    areas = []
  let keep = () => false
  function pack(x, y, w, h, a, b) {
    if (a === 1 && b === 1) {
      areas.push([x, y, w, h])
      horizontal(x, y, w)
      horizontal(x, y + h, w)
      vertical(x, y, h)
      vertical(x + w, y, h)
    } else if (a > 1 && (b === 1 || random() < a / (a + b))) {
      const k = 1 + int(a - 1),
        s = split(w, a, k)
      pack(x, y, s, h, k, b)
      pack(x + s, y, w - s, h, a - k, b)
    } else {
      const k = 1 + int(b - 1),
        s = split(h, b, k)
      pack(x, y, w, s, a, k)
      pack(x, y + s, w, h - s, a, b - k)
    }
  }
  if (zone === 0) {
    vertical(0, 2, 14)
    vertical(5, 0, 16)
    for (const y of [2, 7, 11, 16]) horizontal(0, y, 5)
    const w = 5 + int(3)
    pack(5, 0, 21, 16, w, w === 5 ? 5 : 4 + int(2))
    pack(26, 4, 6, 12, 2, 3 + int(2))
    keep = (n) => X(n) <= 5 || (X(n) === 26 && Y(n) <= 4) || (X(n) >= 26 && Y(n) === 4)
  } else if (zone === 1) {
    if (int(2)) {
      pack(8, 0, 8, 4, 2, 1)
      pack(0, 4, 12, 12, 3 + int(2), 3 + int(2))
    } else {
      pack(8, 0, 4, 8, 1, 2)
      pack(12, 0, 4, 4, 1, 1)
      pack(0, 4, 8, 4, 2, 1)
      pack(0, 8, 12, 8, 3 + int(2), 2)
    }
    for (let n of stage.tiles) if (Y(n) <= 4 && X(n) >= 16 && X(n) <= 24) set.add(n)
    horizontal(12, 4, 12)
    pack(12, 4, 8, 6, 1, 1)
    pack(12, 10, 8, 4, 2, 1)
    if (int(2)) {
      pack(24, 0, 8, 4, 2, 1)
      pack(20, 4, 12, 12, 3 + int(2), 3 + int(2))
    } else {
      pack(24, 0, 8, 8, 2, 2)
      pack(20, 4, 4, 4, 1, 1)
      pack(20, 8, 12, 8, 3 + int(2), 2)
    }
  } else if (zone === 2) {
    for (let n of stage.tiles) if (X(n) <= 3 || X(n) >= 24) set.add(n)
    pack(3, 0, 7, 4, 2, 1)
    pack(17, 0, 7, 4, 2, 1)
    pack(3, 4, 21, 12, 6 + int(2), 4)
    keep = (n) => X(n) <= 3 || X(n) >= 24 || (Y(n) <= 4 && X(n) >= 10 && X(n) <= 17)
  } else {
    for (let dir = 0; dir <= 1; dir++) {
      const wing = (x, y, w, h, a, b) => pack(dir ? 32 - x - w : x, y, w, h, a, b)
      const transition = pick([4, 7, 10, 13])
      wing(0, 0, 11, transition, 3, Math.floor(transition / 3))
      if (transition > 4)
        wing(11, 4, 2, transition - 4, 1, transition === 10 ? 1 + int(2) : transition === 13 ? 2 : 1)
      wing(
        0,
        transition,
        13,
        16 - transition,
        3 + int(2),
        Math.max(1, Math.floor((16 - transition) / 3) - (transition < 10 ? int(2) : 0))
      )
    }
    pack(13, 4, 6, 3, 1 + int(2), 1)
    pack(13, 7, 6, 6, 1, 1)
    pack(13, 13, 6, 3, 1 + int(2), 1)
  }
  if (zone === 0 || zone === 2) {
    areas.length = 0
    const exits = (n) => neighbors[n].filter((m) => set.has(m))
    const target = 236 + int(24)
    let cuts = 0
    while (set.size > target) {
      const options = []
      for (const n of set) {
        const branches = exits(n)
        if (branches.length < 3) continue
        for (let b of branches) {
          const strip = []
          let a = n
          while (strip.length <= 9) {
            const t = exits(b)
            if (t.length !== 2 || keep(b)) break
            strip.push(b)
            const c = t[0] === a ? t[1] : t[0]
            a = b
            b = c
          }
          if (n >= b || !strip.length || strip.length > 9 || exits(b).length < 3) continue
          const edge = strip.some((z) => Y(z) === 0 || Y(z) === 16 || X(z) === 32)
          const bias = edge ? (cuts < 2 ? 0.9 : -0.12) : 0
          options.push([random() + bias - 0.065 * Math.abs(strip.length - 3), strip])
        }
      }
      let removed = false
      options.sort((a, b) => b[0] - a[0])
      for (const [, strip] of options) {
        for (const z of strip) set.delete(z)
        if (circuit(set)) {
          removed = true
          cuts++
          break
        }
        for (const z of strip) set.add(z)
      }
      if (!removed) break
    }
  }

  if (zone === 1 || zone === 3) {
    const sizeLimit = 244 + int(19)
    let more = true
    while (set.size > sizeLimit && more) {
      more = false
      const choices = []
      for (let i = 0; i < areas.length; i++)
        for (let j = 0; j < areas.length; j++) {
          const [x, y, w, h] = areas[i],
            [u, v, s, r] = areas[j]
          if (x + w === u && y === v && h === r && h <= 4 && w + s <= (zone === 1 ? 8 : 6))
            choices.push([
              i,
              j,
              [x, y, w + s, h],
              Array.from({ length: h - 1 }, (_, b) => cell(u, y + b + 1)),
            ])
          if (x === u && w === s && y + h === v && w <= 4 && h + r <= 6)
            choices.push([
              i,
              j,
              [x, y, w, h + r],
              Array.from({ length: w - 1 }, (_, b) => cell(x + b + 1, v)),
            ])
        }
      while (choices.length) {
        const [i, j, area, strip] = choices.splice(int(choices.length), 1)[0]
        if (strip.includes(cell(exit, 4))) continue
        for (const n of strip) set.delete(n)
        if (circuit(set)) {
          areas[i] = area
          areas.splice(j, 1)
          more = true
          break
        }
        for (const n of strip) set.add(n)
      }
    }
  }
  const mirror = random() < 0.5
  const flip = (n) => (mirror ? cell(32 - X(n), Y(n)) : n)
  const cells = Array.from(set).sort((a, b) => a - b)
  const lanes = cells.filter((n) => X(n) > 0 && X(n) < 32 && set.has(n + 1) && set.has(n - 1))
  const center = lanes.filter((n) => X(n) >= 7 && X(n) <= 14 && Y(n) >= 5 && Y(n) <= 11)
  const first =
    pick(center) ??
    pick(lanes.filter((n) => X(n) > 5 && X(n) < 18 && Y(n) > 4)) ??
    pick(lanes.filter((n) => n !== cell(exit, 4)))
  const costs = routes(set, first)
  const costIdeal = 14 + int(5)
  const score = (n) =>
    Math.abs(costs[n] - costIdeal) +
    0.16 * Math.abs(23 - X(n)) +
    0.09 * Math.abs(8 - Y(n)) +
    random() * 2
  const ideal = lanes.filter((n) => costs[n] >= 13 && costs[n] <= 21 && n !== cell(exit, 4))
  const den = (
    ideal.length ? ideal : cells.filter((n) => costs[n] === costIdeal && n !== cell(exit, 4))
  )
    .map((n) => [n, score(n)])
    .sort((a, b) => a[1] - b[1])[0][0]
  const fromDen = routes(set, den),
    edge = cell(exit, 4)
  const picks = [],
    dists = []
  const west = pick([2, 3, 7, 11, 15]),
    east = pick([5, 9, 13, 16])
  const anchors = [
    [int(5), west],
    [28 + int(5), east],
    [11 + int(10), west + east >= 17 ? 0 : 16],
  ]
  for (let i = 0; i < 3; i++) {
    const [u, v] = anchors[i]
    let chosen = -1,
      best = -Infinity
    for (const n of cells) {
      if (n === first || n === den || n === edge || picks.includes(n)) continue
      const gap = Math.min(22, ...dists.map((d) => d[n]))
      const quality =
        -Math.abs(u - X(n)) -
        Math.abs(v - Y(n)) +
        random() * 4.1 +
        0.4 * gap -
        2 * Math.max(0, 9 - costs[n], 6 - fromDen[n]) -
        4 * Math.max(0, 15 - gap)
      if (quality > best) {
        best = quality
        chosen = n
      }
    }
    picks.push(chosen)
    dists.push(routes(set, chosen))
  }
  const layout = cells.map(flip)
  const speed = 7.4 + Math.min(rnd - 1, 6) * 0.05
  const mind = rnd === 1 ? 0 : rnd <= 3 ? 1 : rnd <= 5 ? 2 : 3
  const where = mirror
    ? stage.where
        .replace('derecha', 'temp')
        .replace('izquierda', 'derecha')
        .replace('temp', 'izquierda')
    : stage.where
  return {
    ...stage,
    where,
    zone,
    tiles: layout,
    start: flip(first),
    lair: flip(den),
    exit: mirror ? 32 - exit : exit,
    shrines: picks.map(flip),
    mind,
    speed,
    mirror,
    land: cells,
    areas,
    pattern: (seed + Math.imul(31873, rnd)) >>> 0,
  }
}
