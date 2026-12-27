'use strict'

let doorway, stairs, gateLeaf
function makeMill() {
  doorway = layer(142, 134)
  stairs = layer(128, 92)
  gateLeaf = layer(33, 89)
  let c = stairs.getContext('2d')
  c.translate(64, 0)
  const earth = c.createLinearGradient(0, 0, 0, 91)
  earth.addColorStop(0, '#321b1cf9')
  earth.addColorStop(0.52, '#8a523380')
  earth.addColorStop(1, '#ac754900')
  poly(c, [-31, 0, 30, 0, 57, 91, -55, 91], earth)
  for (let j = 0; j < 6; j++) {
    const w = 31 + j * 1.45,
      y = j * 9.5
    c.globalAlpha = 1 - 0.16 * j
    poly(c, [-w, y, w, y, w + 1, y + 8, -w - 1, y + 8], j % 2 ? '#855336' : '#8c603f', '#402325', 1)
    c.fillStyle = '#fdd38699'
    c.fillRect(-w, y + 1, w * 2, 1.2)
    c.fillStyle = '#4e2b24ad'
    c.fillRect(j % 2 ? -13 : 14, y, 1, 7)
  }
  for (let i = 0; i < 360; i++) {
    const y = (i * 23.94) % 81
    c.globalAlpha = 0.6 * (1 - y / 81)
    put(
      c,
      (((i * 43.51) % 69) - 34) * (0.92 + y * 0.004),
      y,
      0.32 + (i % 5) * 0.16,
      i % 3 ? '#512c24' : '#eeb579'
    )
  }
  c = doorway.getContext('2d')
  c.translate(71, 113)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    c.fillStyle = '#211519'
    c.fillRect(30, -55, 16, 59)
    for (let j = 0; j < 6; j++) {
      const y = -54 + j * 9
      c.fillStyle = ['#814431', '#9a5939', '#76422f'][j % 3]
      c.fillRect(32, y, 13, 8)
      c.fillStyle = '#d88650'
      c.fillRect(32, y, 13, 0.8)
      c.fillStyle = '#3e2722'
      c.fillRect(30, y, 2, 9)
    }
    c.fillStyle = '#bd8050'
    c.fillRect(29, -55, 18, 3)
    c.fillStyle = '#452722'
    c.fillRect(29, -3, 18, 7)
    c.fillStyle = '#aa7648'
    c.fillRect(29, -3, 18, 1.6)
    c.fillStyle = '#341b14'
    c.fillRect(45, -38, 11, 17)
    c.fillStyle = '#ffbd5e'
    c.fillRect(47, -36, 7, 12)
    c.fillStyle = '#ffeda2'
    c.fillRect(49, -35, 3, 10)
    poly(c, [44, -38, 50, -44, 57, -38], '#573522', '#311a14', 1)
    c.restore()
  }
  for (let j = 0; j < 15; j++) {
    const a = PI + (PI * j) / 15,
      b = a + PI / 15
    const radius = j === 7 ? 48 : 44
    c.beginPath()
    c.arc(0, -54, 30, a, b)
    c.arc(0, -54, radius, b, a, true)
    c.closePath()
    c.fillStyle = ['#8b4732', '#ab643f', '#874533', '#98512e'][j % 4]
    c.fill()
    c.strokeStyle = '#472322'
    c.lineWidth = 1.2
    c.stroke()
    c.beginPath()
    c.arc(0, -54, radius - 1, a, b)
    c.strokeStyle = '#dea16a'
    c.lineWidth = 1
    c.stroke()
  }
  c = gateLeaf.getContext('2d')
  const oak = c.createLinearGradient(0, 0, 32, 0)
  oak.addColorStop(0, '#361e17')
  oak.addColorStop(0.8, '#825034')
  oak.addColorStop(1, '#533120')
  c.fillStyle = oak
  c.fillRect(0, 0, 33, 89)
  for (let i = 0; i < 5; i++) {
    let x = 6.6 * i
    c.fillStyle = '#231619'
    c.fillRect(x, 0, 1.25, 89)
    c.fillStyle = '#d39b5e99'
    c.fillRect(x + 1.4, 0, 0.9, 89)
  }
  for (let i = 0; i < 140; i++) {
    c.fillStyle = i % 3 ? '#ffce851f' : '#0a0a0a3a'
    c.fillRect((i * 15.83) % 32, (i * 3.51) % 89, 0.77, 3 + (i % 17))
  }
  for (let v of [25, 71]) {
    c.fillStyle = '#242229'
    c.fillRect(0, v, 29, 5)
    c.fillStyle = '#c69660'
    c.fillRect(0, v, 28, 0.7)
    for (let k of [3, 12, 23]) put(c, k, v + 2.3, 1, '#a89372')
  }
  c.strokeStyle = '#d49652'
  c.lineWidth = 1.7
  c.beginPath()
  c.arc(25, 51, 3.8, 0, TAU)
  c.stroke()
}
function millBase() {
  const x = doorX,
    y = py(2) + 7
  g.drawImage(stairs, x - 64, y - 1)
  g.save()
  g.translate(x, y)
  const q = clamp(gateTicks / 67, 0, 1),
    f = q * q * (3 - 2 * q)
  g.beginPath()
  g.moveTo(-32, 0)
  g.lineTo(-32, -54)
  g.arc(0, -54, 32, PI, TAU)
  g.lineTo(32, 1)
  g.closePath()
  g.clip()
  const through = g.createLinearGradient(0, -83, 0, 1)
  through.addColorStop(0, '#59240e')
  through.addColorStop(0.7, '#f7a036')
  through.addColorStop(1, '#fff5be')
  g.fillStyle = through
  g.fillRect(-33, -90, 66, 92)
  for (const dir of [-1, 1]) {
    g.save()
    g.scale(dir, 1)
    g.translate(-32, 0)
    g.scale(1 - 0.96 * f, 1)
    g.drawImage(gateLeaf, 0, -88)
    g.restore()
  }
  if (q < 0.19) {
    g.fillStyle = '#1c1316'
    g.fillRect(-1, -87, 2, 88)
    g.strokeStyle = '#f2c677'
    g.lineWidth = 2
    g.beginPath()
    g.arc(0, -32, 3.6, PI, TAU)
    g.stroke()
    g.fillStyle = '#d99a46'
    g.fillRect(-5, -32, 10, 8)
    put(g, 0, -29, 1.5, '#4c2d1d')
  }
  g.restore()
  g.drawImage(doorway, x - 71, y - 113)
}
function millLight() {
  const x = doorX,
    y = py(2) + 7,
    t = elapsed
  const open = gateOpen(),
    s = clamp(gateTicks / 65, 0, 1)
  g.save()
  g.translate(x, y)
  g.globalCompositeOperation = 'screen'
  if (open) {
    g.globalAlpha = s
    g.save()
    g.beginPath()
    g.moveTo(-28, 0)
    g.lineTo(-28, -53)
    g.arc(0, -53, 28, PI, TAU)
    g.lineTo(28, 0)
    g.clip()
    const light = g.createLinearGradient(0, -86, 0, 5)
    light.addColorStop(0, '#471f13')
    light.addColorStop(0.66, '#fb9a27')
    light.addColorStop(1, '#ffe8a7')
    g.fillStyle = light
    g.fillRect(-29, -85, 58, 87)
    g.globalCompositeOperation = 'source-over'
    for (const sign of [-1, 1]) {
      g.save()
      g.scale(sign, 1)
      poly(g, [14, -56, 27, -73, 30, -69, 30, -1, 14, -17], '#44210d62')
      poly(g, [22, -79, 26, -79, 26, -3, 22, -8], '#432210aa')
      g.lineWidth = 1.1
      g.strokeStyle = '#402111b8'
      for (let j = 0; j < (sign === -1 ? 10 : 7); j++) {
        g.beginPath()
        g.ellipse(11, -77 + 3.65 * j, 1.35, 2.4, 0, 0, TAU)
        g.stroke()
      }
      g.restore()
    }
    g.restore()
  }
  g.globalAlpha = 1
  for (const dir of [-1, 1]) {
    halo(g, dir * 50, -30, 26 + Math.sin(t * 4 + dir) * 3, '#ffcf71a7', '#ff873d3f')
    if (open) halo(g, dir * 50, -30, 58, '#ffc76894', '#ff851338')
  }
  if (!open) {
    g.restore()
    return
  }
  halo(g, 0, -38, 159, '#ffb55464', '#ffa02132')
  if (s > 0) {
    g.globalAlpha = s
    halo(g, 0, -20, 62, '#fff0b8b3', '#ffbb452f')
    halo(g, 0, 40, 96, '#ffbd4467', '#ffbc372c')
    for (let n = 0; n < 19; n++) {
      const f = (t * 0.78 + n * 0.137) % 1
      g.globalAlpha = Math.sin(f * PI) * s
      jewel(g, Math.sin(n * 337) * 38 + 5 * Math.sin(t + n), 61 - f * 129, (n % 3) + 1, '#fff0b3')
    }
  }
  g.globalCompositeOperation = 'source-over'
  g.globalAlpha = 1
  if (game === 'run' || game === 'start' || game === 'caught') {
    g.shadowColor = '#321604'
    g.shadowBlur = 6
    g.fillStyle = '#2b190dfa'
    g.strokeStyle = '#ffe3a2'
    g.lineWidth = 1.55
    g.beginPath()
    g.roundRect(-52, -137, 104, 30, 15)
    g.fill()
    g.stroke()
    g.fillStyle = '#fff5c3'
    g.font = '700 16px Segoe UI,sans-serif'
    g.textAlign = 'center'
    g.fillText('SALIDA', 0, -116)
    g.shadowBlur = 3
    for (let k = 0; k < 2; k++) {
      const a = 29 + 19 * k + Math.sin(t * 5) * 4
      poly(g, [-10, a, 0, a - 9, 10, a, 10, a + 6, 0, a - 3, -10, a + 6], '#fffad5', '#98501c', 1.3)
    }
  }
  g.restore()
}

function projectField(c, img) {
  if (!world.ax) {
    c.drawImage(img, 0, 0, W, H)
    return
  }
  const pins = (axis, end, u) => {
    const values = [[0, 0]]
    for (let i = 0; i < axis.length; i += 2) values.push([axis[i + 1], Math.round(u(axis[i]))])
    values.push([end, end])
    return values
  }
  const xs = pins(world.ax, W, px),
    ys = pins(world.ay, H, py)
  c.imageSmoothingEnabled = true
  c.imageSmoothingQuality = 'high'
  for (let i = 1; i < xs.length; i++)
    for (let j = 1; j < ys.length; j++) {
      const [sx, x] = xs[i - 1],
        [sy, y] = ys[j - 1],
        [x2, dx] = xs[i],
        [y2, dy] = ys[j]
      c.drawImage(
        img,
        (sx * img.width) / W,
        (sy * img.height) / H,
        ((x2 - sx) * img.width) / W,
        ((y2 - sy) * img.height) / H,
        x,
        y,
        dx - x,
        dy - y
      )
    }
}
function drawExit() {
  if (!index) {
    millBase()
    return
  }
  if (!gateOpen()) return
  const x = doorX,
    y = doorY,
    r = world.door[2] * (index === 2 ? 1.07 : 1),
    h = world.door[3] * 1.02
  const q = clamp(gateTicks / 59, 0, 1),
    f = q * q * (3 - 2 * q),
    center = px(world.exit) - x,
    gy = py(4) - y
  g.save()
  g.translate(x, y)
  g.globalAlpha = f
  const floor = g.createLinearGradient(0, 0, 0, gy)
  floor.addColorStop(0, '#edbd75')
  floor.addColorStop(0.58, '#a37547ed')
  floor.addColorStop(1, '#bd744100')
  poly(g, [-r + 2, 0, r - 2, 0, center + 29, gy, center - 29, gy], floor)
  for (let i = 0; i < 4; i++) {
    const u = (i + 0.6) / 5.4,
      x0 = center * u,
      w = r + (26 - r) * u
    g.globalAlpha = f * (1 - u)
    g.fillStyle = '#704127'
    g.fillRect(x0 - w, gy * u, 2 * w, 3)
    g.fillStyle = '#ffdda1'
    g.fillRect(x0 - w, gy * u - 1, 2 * w, 1.3)
  }
  g.globalAlpha = 1
  g.beginPath()
  g.moveTo(-r, 0)
  if (index === 3) {
    g.lineTo(-r, -h)
    g.lineTo(r, -h)
  } else {
    g.lineTo(-r, -h + r)
    g.arc(0, -h + r, r, PI, TAU)
  }
  g.lineTo(r, 0)
  g.closePath()
  g.clip()
  const light = g.createLinearGradient(0, -h, 0, 0)
  light.addColorStop(0, '#371e1c')
  light.addColorStop(0.59, index === 2 ? '#eda24c' : '#e17b28')
  light.addColorStop(1, '#ffe9ab')
  g.fillStyle = light
  g.fillRect(-r, -h, r * 2, h)
  for (const d of [-1, 1]) {
    const w = r * (1 - f * 0.97),
      edge = d * r
    poly(g, [edge, -h, d * r * 0.6, -h * 0.68, d * r * 0.6, -17, edge, 0], '#3216128c')
    g.drawImage(decor, x + (d < 0 ? -r : 0), y - h, r, h, d < 0 ? -r : r - w, -h, w, h)
    g.fillStyle = '#ffd486b0'
    g.fillRect(d * (r - w), -h, 1.5, h)
  }
  g.restore()
}
function extraLight() {
  const s = clamp(gateTicks / 60, 0, 1)
  if (!gateOpen()) return
  g.save()
  g.translate(doorX, doorY)
  g.globalCompositeOperation = 'screen'
  g.globalAlpha = 0.34 + 0.66 * s
  halo(g, 0, -35, 156, '#ffca657e', '#ffa3282a')
  halo(g, 0, 15, 104, '#ffcf75bc', '#ffac3b42')
  for (let n = 0; n < 22; n++) {
    const f = (elapsed * 0.75 + n * 0.135) % 1
    g.globalAlpha = Math.sin(f * PI) * s
    jewel(g, Math.cos(n * 143) * 35 + 6 * Math.sin(elapsed + n), 49 - f * 141, (n % 3) + 1, '#ffefa4')
  }
  g.globalAlpha = 1
  g.globalCompositeOperation = 'source-over'
  if (game === 'run' || game === 'start' || game === 'caught') signpost(-world.door[3] - 24)
  g.restore()
}
function signpost(top) {
  g.shadowColor = '#301406'
  g.shadowBlur = 6
  g.fillStyle = '#24180dee'
  g.strokeStyle = '#ffe3a2'
  g.lineWidth = 1.5
  g.beginPath()
  g.roundRect(-51, top - 14, 102, 30, 15)
  g.fill()
  g.stroke()
  g.fillStyle = '#fff1bf'
  g.font = '700 16px Segoe UI,sans-serif'
  g.textAlign = 'center'
  g.fillText('SALIDA', 0, top + 6)
  g.shadowBlur = 3
  for (let k = 0; k < 2; k++) {
    const a = 21 + 18 * k + Math.sin(elapsed * 5) * 4
    poly(g, [-10, a, 0, a - 9, 10, a, 10, a + 6, 0, a - 3, -10, a + 6], '#fffcdc', '#904716', 1.3)
  }
}
function atmosphere(t) {
  if (world.mirror) {
    g.translate(W, 0)
    g.scale(-1, 1)
  }
  const f = Math.sin(t * 3) + Math.sin(t * 4.4) * 0.4
  if (index === 1) {
    for (const [x, y, r] of [
      [96, 149, 105],
      [344, 152, 93],
      [1100, 40, 67],
      ...(world.fires || [
        [163, 661, 75],
        [947, 695, 86],
      ]),
    ]) {
      halo(g, x, y, r + 6 * Math.sin(4 * t + x), '#ff99373e', '#f2481c1c')
    }
    for (const [x, y] of world.steam || [
      [521, 165],
      [1090, 385],
      [1145, 540],
      [208, 556],
      [1508, 228],
    ]) {
      for (let i = 0; i < 5; i++) {
        const p = (t * 0.59 + i * 0.2 + x * 0.11) % 1
        g.globalAlpha = 0.44 * Math.sin(PI * p)
        halo(g, x + 12 * Math.sin(p * 6 + t), y - 54 * p, 13 + 29 * p, '#ebffff5c', '#cae2ff32')
      }
    }
    g.globalAlpha = 1
  } else if (index === 3) {
    for (let i = 0; i < 24; i++) {
      const v = t * 0.46 + i * 2.627
      const r = 22 + (47 * ((i * 37) % 17)) / 17
      jewel(
        g,
        px(16) + r * Math.cos(v),
        py(10) + r * 0.77 * Math.sin(v),
        1.5 + 1.3 * Math.sin(i * 7 + t * 3),
        '#afffffbc'
      )
    }
    halo(g, px(16), py(10), 95 + 4 * f, '#39fdff42', '#38d9ff1e')
    for (const [x, y] of [
      [338, 18],
      [1380, 18],
      [14, 456],
      [1642, 486],
      [290, 891],
      [1384, 899],
      [752, 97],
      [946, 97],
    ])
      halo(g, x, y, 78 + 6 * f, '#ffae4d48', '#ff97301c')
  } else {
    if (!index) halo(g, 1502, 191, 139 + f * 8, '#ff83193d', '#ff85151c')
    const cuts = index ? [py(2), py(6), py(11), py(15)] : [184, 419, 607, 842]
    for (let i = 0; i < 29; i++) {
      const y = (53.47 * i + t * (index ? 43 : 14)) % H
      if (cuts.some((p) => Math.abs(y - p) < 38)) continue
      const x = index
        ? px(26.6) + Math.cos(i * 2.71) * 37 + 13 * Math.sin(0.015 * y)
        : 214 + Math.sin(0.015 * y + 2) * 15 + 16 * Math.cos(i * 3.8)
      jewel(g, x, y, (1 + Math.sin(t * 4 + i * 15)) * 1.35, '#81d9ff9a')
    }
    if (index === 2) {
      for (let i = 0; i < 6; i++) {
        const x = ((i * 309 + 23 * t) % (W + 250)) - 125,
          y = 100 + Math.sin(i * 25.87) * 335 + H * 0.42
        g.save()
        g.translate(x, y)
        g.scale(1, 0.31)
        halo(g, 0, 0, 179, '#87bfee23', '#7dd0e90f')
        g.restore()
      }
    }
  }
  for (let i = 0; i < 25; i++) {
    let x = 36 + ((i * 371) % 1611) + Math.sin(t + i) * 11,
      y = 48 + ((i * 73) % 852) + Math.cos(t * 0.75 + i) * 11
    const scale = 0.5 + 0.5 * Math.sin(i * 7.2 + t * 1.65)
    put(g, x, y, scale * 1.25, index === 1 ? '#ffae69d8' : '#faffb8ac')
    if (scale > 0.56) halo(g, x, y, 9, '#f7ff445d', '#ffb20a0f')
  }
}
