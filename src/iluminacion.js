'use strict'

const layer = (w, h) => {
  const a = document.createElement('canvas')
  a.width = w
  a.height = h
  return a
}
let decor, crystals, cube, knife, moonHero
const put = (c, x, y, r, fill) => {
  c.fillStyle = fill
  c.beginPath()
  c.arc(x, y, r, 0, TAU)
  c.fill()
}
function halo(c, x, y, r, center, mid, end = '#00000000') {
  const v = c.createRadialGradient(x, y, 0, x, y, r)
  v.addColorStop(0, center)
  v.addColorStop(0.47, mid)
  v.addColorStop(1, end)
  c.fillStyle = v
  c.fillRect(x - r, y - r, r * 2, r * 2)
}
function poly(c, verts, col, stroke, w) {
  c.beginPath()
  c.moveTo(verts[0], verts[1])
  for (let i = 2; i < verts.length; i += 2) c.lineTo(verts[i], verts[i + 1])
  c.closePath()
  if (col) {
    c.fillStyle = col
    c.fill()
  }
  if (stroke) {
    c.strokeStyle = stroke
    c.lineWidth = w
    c.stroke()
  }
}
function jewel(c, x, y, r, fill) {
  c.save()
  c.translate(x, y)
  c.scale(r, r)
  poly(
    c,
    [0, -1.5, 0.19, -0.25, 0.94, 0, 0.19, 0.22, 0, 1.5, -0.16, 0.22, -0.94, 0, -0.17, -0.22],
    fill
  )
  c.restore()
}
function sugarIcon() {
  const a = layer(68, 68),
    c = a.getContext('2d')
  c.translate(34, 34)
  c.scale(2, 2)
  c.fillStyle = '#33181294'
  c.beginPath()
  c.ellipse(0, 7, 8, 3, 0, 0, TAU)
  c.fill()
  c.shadowColor = '#31120f'
  c.shadowBlur = 3
  c.shadowOffsetY = 2
  c.lineJoin = 'round'
  poly(c, [-7.5, -4, 0, -8, 7.5, -4, 7.5, 4.5, 0, 8, -7.5, 4.5], '#ffeabe', '#fff0cb', 0.75)
  c.shadowColor = 'transparent'
  poly(c, [-7.5, -4, 0, 0, 0, 8, -7.5, 4.5], '#f8d7a5')
  poly(c, [0, 0, 7.5, -4, 7.5, 4.5, 0, 8], '#c3946a')
  poly(c, [-7.5, -4, 0, -8, 7.5, -4, 0, 0.24], '#fffffa')
  for (let j = 0; j < 18; j++) {
    const x = ((j * 4.25) % 12) - 6,
      y = ((j * 3.73) % 7) - 2 - Math.abs(x) * 0.12
    put(c, x, y, 0.34 + (j % 3) * 0.085, j % 3 ? '#fffbedce' : '#fff1b9')
  }
  jewel(c, -5, -4, 1.8, '#fff')
  return a
}
function daggerIcon() {
  const a = layer(160, 190),
    c = a.getContext('2d')
  c.translate(80, 95)
  c.scale(2.6, 2.6)
  c.lineJoin = 'round'
  c.lineCap = 'round'
  c.shadowColor = '#082032'
  c.shadowBlur = 7
  c.shadowOffsetY = 4
  poly(c, [-5, -6, -5, 11, 0, 22, 5, 11, 5, -6], '#fff', '#10222e', 2.7)
  c.shadowColor = 'transparent'
  poly(c, [-4.8, -5, -4.8, 11, 0, 21, 0, -5], '#f8ffff')
  poly(c, [0, -5, 4.8, -5, 4.8, 11, 0, 21], '#79b5c7')
  poly(c, [0.2, -5, 0.2, 17, 2, 10, 2, -5], '#49829c')
  poly(c, [-6, -5, -3, -1, 3, -1, 6, -5], '#925636')
  for (const [stroke, w] of [
    ['#4a281a', 5.8],
    ['#dd8b38', 3.9],
    ['#ffe492', 2],
  ]) {
    c.beginPath()
    c.moveTo(0, -21)
    c.lineTo(0, -6)
    c.moveTo(-6, -16)
    c.lineTo(6, -16)
    c.moveTo(-11, -4)
    c.lineTo(-8, -6)
    c.lineTo(8, -6)
    c.lineTo(11, -4)
    c.lineWidth = w
    c.strokeStyle = stroke
    c.stroke()
  }
  put(c, 0, -21, 2.3, '#fff1ad')
  poly(c, [-4, -6, 0, -10, 4, -6, 0, -2], '#ffe7a2', '#84431c', 1)
  put(c, 0, -6, 2, '#35c4c6')
  put(c, -0.5, -6.6, 0.82, '#fff')
  for (const [v, u] of [
    [-2.9, 4.2],
    [0, 1.2],
  ]) {
    c.fillStyle = '#6d4a2a'
    c.fillRect(v - 0.5, u, v ? 6.8 : 1.4, v ? 1.3 : 9.1)
  }
  return a
}
function shadeSprite(src) {
  const a = layer(src.width, src.height),
    c = a.getContext('2d')
  c.drawImage(src, 0, 0)
  const frame = c.getImageData(0, 0, a.width, a.height),
    data = frame.data
  for (let j = 0; j < data.length; j += 4) {
    const r = data[j],
      v = data[j + 1],
      b = data[j + 2]
    const y = (Math.floor(j / (4 * a.width)) % (a.height / 3)) / (a.height / 3)
    const l = 0.27 * r + 0.55 * v + 0.18 * b
    const dim = y > 0.49 && y < 0.81 && r > 142 && v > b * 1.17 ? 0.24 : 0.86
    data[j] = l * 0.74 * dim
    data[j + 1] = l * 0.99 * dim
    data[j + 2] = l * 1.23 * dim + 16
  }
  c.putImageData(frame, 0, 0)
  return a
}
function prepare() {
  if (!cube) {
    cube = sugarIcon()
    knife = daggerIcon()
    moonHero = shadeSprite(art.heroatlas)
    makeMill()
  }
  decor = layer(W, H)
  let c = decor.getContext('2d')
  if (world.land) carveField(c, art[world.art], world)
  else projectField(c, art[world.art])
  c.fillStyle = ['#020f2c31', '#06163116', '#031c3227', '#100d333e'][index]
  c.fillRect(0, 0, W, H)
  const e = c.createRadialGradient(W / 2, H / 2, 220, W / 2, H / 2, 1030)
  e.addColorStop(0, '#07132300')
  e.addColorStop(0.71, '#08132a03')
  e.addColorStop(1, '#010c23aa')
  c.fillStyle = e
  c.fillRect(0, 0, W, H)
  crystals = layer(W, H)
  $('picture').src = IMG.bridge
  $('audio').setAttribute('aria-pressed', String(soundOn))
}
function fillSugar() {
  const b = crystals.getContext('2d')
  b.clearRect(0, 0, W, H)
  for (const n of layout)
    if (food[n] === 1) b.drawImage(cube, Math.round(px(X(n))) - 16, Math.round(py(Y(n))) - 17, 32, 32)
}
function removeSugar(n) {
  if (crystals)
    crystals.getContext('2d').clearRect(Math.round(px(X(n))) - 17, Math.round(py(Y(n))) - 19, 35, 36)
}

function lightField() {
  if (fullView && game === 'start') return () => 1
  const x = sx(hero),
    y = sy(hero)
  const flare = hunt ? clamp(Math.min((limit - hunt) / 45, hunt / 96), 0, 1) : 0
  const reach = (229 + charge * 11 + 105 * flare) * (1 - night) + night * 112
  const edge = [0.859, 0.869, 0.86, 0.855][index] - 0.087 * sq(1 - dark) + 0.034 * night
  const core = night * 0.23
  const easing = (t) => t * t * (3 - 2 * t)
  const mask = g.createRadialGradient(x, y, reach * 0.28, x, y, reach)
  for (let i = 0; i <= 12; i++) {
    const dim = easing(i / 12)
    mask.addColorStop(i / 12, 'rgba(1,6,16,' + (core + (edge - core) * dim) + ')')
  }
  g.fillStyle = mask
  g.fillRect(0, 0, W, H)
  return (u, v) => 1 - easing(clamp((Math.hypot(x - u, y - v) / reach - 0.28) / 0.72, 0, 1))
}
const glints = new WeakMap()
function distantLights(light) {
  if (!glints.has(decor)) {
    const points = [
      [
        [1525, 130, 51, 0.49],
        [214, 305, 72, 0.08],
        [212, 751, 68, 0.08],
      ],
      [
        [90, 148, 53, 0.45],
        [315, 148, 53, 0.45],
        [201, 102, 41, 0.38],
        [1118, 32, 49, 0.36],
        ...(world.fires || [
          [1525, 244, 39, 0.3],
          [97, 666, 41, 0.31],
          [924, 650, 46, 0.3],
        ]),
      ],
      [
        [687, 148, 42, 0.43],
        [819, 148, 42, 0.43],
        [1302, 61, 84, 0.11],
        [1304, 538, 64, 0.07],
      ],
      [
        [780, 95, 51, 0.49],
        [937, 95, 51, 0.49],
        [355, 25, 36, 0.31],
        [1316, 29, 36, 0.31],
        [39, 184, 36, 0.27],
        [1622, 186, 36, 0.27],
        [34, 512, 35, 0.27],
        [1637, 518, 35, 0.27],
        [325, 889, 39, 0.31],
        [1385, 893, 39, 0.31],
        [836, 568, 98, 0.11],
      ],
    ][index]
    glints.set(
      decor,
      points.map(([x, y, r, k]) => {
        if (world.mirror) x = W - x
        const spot = layer(2 * r, 2 * r),
          c = spot.getContext('2d')
        c.drawImage(decor, r - x, r - y)
        c.globalCompositeOperation = 'destination-in'
        halo(c, r, r, r, '#ffffff', '#ffffff68')
        return { x, y, r, k, spot }
      })
    )
  }
  g.save()
  g.globalCompositeOperation = 'lighter'
  for (const { x, y, r, k, spot } of glints.get(decor)) {
    g.globalAlpha =
      k * (1 - light(x, y)) * (1 - night * 0.42) * (0.96 + 0.04 * Math.sin(elapsed * 3.2 + x))
    g.drawImage(spot, x - r, y - r)
  }
  g.restore()
}
function drawSky() {
  g.drawImage(decor, 0, 0)
  drawExit()
  const t = elapsed
  g.save()
  g.globalCompositeOperation = 'lighter'
  atmosphere(t)
  g.restore()
  g.drawImage(crystals, 0, 0)
  const light = lightField()
  distantLights(light)
  if (count - eaten <= 12 && game === 'run' && !hiddenTicks) {
    g.save()
    g.globalCompositeOperation = 'lighter'
    for (const n of layout)
      if (food[n] === 1) {
        let x = px(X(n)),
          y = py(Y(n))
        g.globalAlpha = Math.max(0.09 + 0.17 * (1 - (count - eaten) / 12), light(x, y))
        halo(g, x, y, 32 + Math.sin(t * 7) * 5, '#fff195a6', '#ffbb481f')
        g.drawImage(cube, x - 16, y - 17, 32, 32)
        jewel(g, x + 6, y - 6, 3 + 2 * Math.sin(t * 7), '#fff7da')
      }
    g.restore()
  }
  for (const n of shrines)
    if (food[n] === 2) {
      const x = px(X(n)),
        y = py(Y(n)),
        pulse = Math.sin(t * 4.2 + n)
      g.save()
      g.translate(x, y)
      g.globalAlpha = 0.17 + 0.83 * light(x, y)
      g.fillStyle = '#15162682'
      g.beginPath()
      g.ellipse(0, 16, 13, 4, 0, 0, TAU)
      g.fill()
      g.globalCompositeOperation = 'lighter'
      halo(g, 0, 0, 56 + pulse * 6, '#fdda80c2', '#ffaf307d')
      g.globalCompositeOperation = 'source-over'
      g.translate(0, -6 + pulse * 2.85)
      g.rotate(0.22)
      g.drawImage(knife, -31, -36.5, 62, 73)
      jewel(g, -5, -15, 2.8 + pulse * 1.9, '#fff9d1')
      jewel(g, 10, 9, 2.7 - pulse * 1.5, '#edffff')
      g.restore()
    }
  if (index) extraLight()
  else millLight()
  return light
}
