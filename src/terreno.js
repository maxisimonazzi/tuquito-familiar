'use strict'

const plates = [],
  textureData = []
function originalPlate(img) {
  if (!plates[index]) {
    const src = layer(W, H),
      c = src.getContext('2d', { willReadFrequently: index === 0 || index === 2 })
    projectField(c, img)
    plates[index] = src
  }
  return plates[index]
}
function carveField(c, img, world) {
  const plate = originalPlate(img)
  if (!world.land) {
    c.drawImage(plate, 0, 0)
    return
  }
  const boardArt = world.mirror ? layer(W, H) : c.canvas
  const out = boardArt.getContext('2d')
  if (index === 1 || index === 3) frameIslands(out, plate, world)
  else plantField(out, plate, world)
  if (world.mirror) {
    c.save()
    c.translate(W, 0)
    c.scale(-1, 1)
    c.drawImage(boardArt, 0, 0)
    c.restore()
  }
}
function plantField(c, plate, world) {
  const modelRows = new Set(levels[index].tiles)
  if (!textureData[index]) textureData[index] = plate.getContext('2d').getImageData(0, 0, W, H).data
  const originalField = textureData[index],
    jungle = index === 2
  const min = jungle ? 2 : 5,
    max = jungle ? 24 : 32
  const fixed = (x, y) =>
    (jungle && x === 24 && y < 15) || (y < 4 && (jungle ? x >= 10 && x < 17 : x >= 26))
  const random = sequence(world.pattern),
    field = new Set(world.land)
  const mask = (rows, x, y) => {
    let key = 0
    for (let j = 0; j < 4; j++) {
      const u = x + (j & 1),
        v = y + (j >> 1)
      if (u >= 0 && u < cols && v >= 0 && v < 17 && rows.has(cell(u, v))) key |= 1 << j
    }
    return key
  }
  const atlas = Array.from({ length: 16 }, () => [])
  const stride = 36,
    ix = (x, y) => x + (y + 2) * stride
  const delta = new Int32Array(21 * stride)
  for (let y = -1; y <= 16; y++)
    for (let x = min; x <= max; x++) {
      if (fixed(x, y) && !(jungle && y === -1 && x === 10)) continue
      atlas[mask(modelRows, x, y)].push([x, y])
    }
  const source = originalField
  const cost = (p, q, step) => {
    let error = 0
    for (let j = 0; j < 6; j++) {
      const a = p + j * step,
        b = q + j * step
      error +=
        Math.abs(source[a] - source[b]) +
        Math.abs(source[a + 1] - source[b + 1]) +
        Math.abs(source[a + 2] - source[b + 2])
    }
    return error * 0.0014
  }
  for (let y = -1; y <= 16; y++)
    for (let x = min; x <= max; x++) {
      if (fixed(x, y)) continue
      const linked = mask(field, x, y)
      const id = ix(x, y),
        a = delta[id - 1],
        b = delta[id - stride]
      const p = 4 * (W * Math.round(py(y)) + Math.round(px(x)))
      let best = -Infinity
      for (const [u, v] of atlas[linked]) {
        const dx = u - x,
          dy = v - y
        const d = 4 * (Math.round(46.42 * dy) * W + Math.round(46.45 * dx))
        let merit = (d === a ? 1.5 : 0) + (d === b ? 1.5 : 0) + (d === 0 ? 0.65 : 0) + random() * 1.18
        if (d && (jungle ? u === 24 || (u >= 9 && u <= 17 && v < 4) : u >= 25 && v <= 4)) merit -= 4
        if ((x === 32) !== (u === 32)) merit -= 0.75
        if ((y === 16) !== (v === 16) || (y === -1) !== (v === -1)) merit -= 1
        if (d !== a) merit -= cost(p + d + 3 * W * 4, p + a + 3 * W * 4, 8 * W * 4)
        if (d !== b) merit -= cost(p + d + 12, p + b + 12, 32)
        if (mask(field, x + 1, y) === mask(modelRows, u + 1, v)) merit += 0.57
        if (mask(field, x, y + 1) === mask(modelRows, u, v + 1)) merit += 0.55
        if (mask(field, x + 1, y + 1) === mask(modelRows, u + 1, v + 1)) merit += 0.38
        if (merit > best) {
          best = merit
          delta[id] = d
        }
      }
    }
  function weights(n, origin, pitch) {
    const span = 11,
      a = new Int16Array(n),
      b = new Float32Array(n)
    for (let i = 0; i < n; i++) {
      const k = Math.floor((i - origin - span) / pitch)
      a[i] = k
      const f = clamp((i - origin - (k + 1) * pitch + span) / (2 * span), 0, 1)
      b[i] = f * f * (3 - 2 * f)
    }
    return [a, b]
  }
  const [xs, wx] = weights(W, px(0), 46.45),
    [ys, wy] = weights(H, py(0), 46.42)
  const output = c.createImageData(W, H),
    dest = output.data
  dest.set(source)
  for (let y = 34; y < 899; y++) {
    const j = ys[y],
      fy = wy[y]
    for (let x = 220; x < 1639; x++) {
      const i = ix(xs[x], j),
        fx = wx[x],
        k = (y * W + x) * 4
      const a = delta[i],
        b = fx ? delta[i + 1] : a,
        d = fy ? delta[i + stride] : a,
        e = fy && fx ? delta[i + stride + 1] : d
      if (!(a | b | d | e)) continue
      for (let q = k; q < k + 3; q++) {
        const one = source[q + a] * (1 - fx) + source[q + b] * fx
        const two = source[q + d] * (1 - fx) + source[q + e] * fx
        dest[q] = one * (1 - fy) + two * fy
      }
    }
  }
  c.putImageData(output, 0, 0)
}

const islands = [
  null,
  [
    [12, 0, 4, 4],
    [24, 0, 4, 4],
    [28, 0, 4, 4],
    [0, 4, 3, 4],
    [7, 8, 3, 3],
    [3, 11, 4, 3],
    [7, 11, 3, 3],
    [12, 10, 4, 4],
    [16, 10, 4, 4],
    [20, 4, 4, 3],
    [24, 4, 8, 3],
    [20, 7, 4, 6],
    [24, 7, 5, 3],
    [24, 10, 5, 3],
    [20, 13, 4, 3],
    [24, 13, 5, 3],
    [29, 11, 3, 5],
  ],
  null,
  [
    [0, 0, 4, 3],
    [4, 0, 4, 3],
    [8, 0, 3, 6],
    [0, 3, 4, 4],
    [4, 3, 4, 3],
    [4, 6, 4, 4],
    [8, 6, 3, 4],
    [0, 7, 4, 5],
    [4, 10, 4, 6],
    [0, 12, 4, 4],
    [8, 10, 5, 3],
    [8, 13, 5, 3],
    [11, 4, 2, 6],
    [13, 4, 6, 3],
    [13, 13, 3, 3],
    [16, 13, 3, 3],
    [21, 0, 3, 6],
    [24, 0, 4, 3],
    [28, 0, 4, 3],
    [28, 3, 4, 4],
    [24, 3, 4, 3],
    [21, 6, 3, 4],
    [24, 6, 4, 4],
    [28, 7, 4, 5],
    [24, 10, 4, 6],
    [28, 12, 4, 4],
  ],
]
function frameIslands(c, src, world) {
  const rand = sequence(world.pattern)
  const pool = islands[index],
    uses = pool.map(() => 0),
    factory = index === 1
  c.drawImage(src, 0, 0)
  if (factory) c.drawImage(src, 1578, 150, 94, 214, 1578, 389, 94, 254)
  const steam = [],
    fires = [],
    placed = []
  const mat = layer(510, 345),
    b = mat.getContext('2d')
  for (const [x, y, w, h] of world.areas) {
    if ((factory && x === 12 && y === 4 && w === 8) || (!factory && x === 13 && y === 7 && w === 6))
      continue
    let choice = -1,
      rank = 1e5
    for (let i = 0; i < pool.length; i++) {
      const [u, v, s, r] = pool[i]
      const ew = Math.log((w - 1) / (s - 1)),
        eh = Math.log((h - 1) / (r - 1))
      const repeated = placed.some(
        (o) => o[2] === i && Math.abs(o[0] - x - w / 2) + Math.abs(o[1] - y - h / 2) < 7
      )
      const fit =
        1.65 * (Math.abs(ew) + Math.abs(eh)) +
        1.7 * Math.abs(ew - eh) +
        uses[i] * 0.55 +
        rand() * 0.68 +
        (repeated ? 2 : 0) +
        (Math.abs(ew - eh) > 0.575 ? 4 : 0)
      if (fit < rank) {
        rank = fit
        choice = i
      }
    }
    uses[choice]++
    placed.push([x + w / 2, y + h / 2, choice])
    const [u, v, s, r] = pool[choice]
    const x0 = Math.round(px(x)),
      y0 = Math.round(py(y)),
      tw = Math.round(px(x + w)) - x0,
      th = Math.round(py(y + h)) - y0
    const a0 = Math.round(px(u)),
      b0 = Math.round(py(v)),
      sw = Math.round(px(u + s)) - a0,
      sh = Math.round(py(v + r)) - b0
    const flip = rand() < 0.5,
      pad = 10
    const sx = [-pad, 33, sw - 33, sw + pad],
      sy = [-pad, 33, sh - 33, sh + pad],
      tx = [0, 33 + pad, tw - 33 + pad, tw + 2 * pad],
      ty = [0, 33 + pad, th - 33 + pad, th + 2 * pad]
    const pw = tw + 2 * pad,
      ph = th + 2 * pad
    if (mat.width < pw || mat.height < ph) {
      mat.width = Math.max(pw, mat.width)
      mat.height = Math.max(ph, mat.height)
    }
    b.clearRect(0, 0, pw, ph)
    b.save()
    b.imageSmoothingQuality = 'high'
    if (flip) {
      b.translate(pw, 0)
      b.scale(-1, 1)
    }
    for (let j = 0; j < 3; j++)
      for (let k = 0; k < 3; k++)
        b.drawImage(
          src,
          a0 + sx[j],
          b0 + sy[k],
          sx[j + 1] - sx[j],
          sy[k + 1] - sy[k],
          tx[j],
          ty[k],
          tx[j + 1] - tx[j],
          ty[k + 1] - ty[k]
        )
    b.restore()
    b.save()
    b.globalCompositeOperation = 'destination-in'
    for (let dir = 0; dir < 2; dir++) {
      const edge = dir ? ph : pw,
        fade = pad / edge
      let grad = b.createLinearGradient(0, 0, dir ? 0 : edge, dir ? edge : 0)
      grad.addColorStop(0, '#0000')
      grad.addColorStop(fade, '#000')
      grad.addColorStop(1 - fade, '#000')
      grad.addColorStop(1, '#0000')
      b.fillStyle = grad
      b.fillRect(0, 0, pw, ph)
    }
    b.restore()
    c.drawImage(mat, 0, 0, pw, ph, x0 - pad, y0 - pad, pw, ph)
    if (factory) {
      if (choice === 2 || choice === 8) fires.push([x0 + tw * 0.53, y0 + th * 0.765, 46, 0.32])
      if ([2, 9, 11].includes(choice)) steam.push([x0 + tw * 0.52, y0 + th * 0.28])
    }
  }
  if (factory) {
    world.fires = fires
    world.steam = steam
  }
}
