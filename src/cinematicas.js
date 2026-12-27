'use strict'

const camera = $('film').getContext('2d', { alpha: false }),
  posters = {}
const simpleMotion = matchMedia('(prefers-reduced-motion: reduce)')
const cameraMoves = {
  cover: [1.001, 1.011, 0.6, 0.45],
  start: [1, 1.061, 0.5, 0.43],
  duet: [1.15, 1.207, 0.5, 0.47],
  gone: [1.1, 1, 0.52, 0.4],
  whistle: [1, 1.127, 0.48, 0.72],
  bridge: [1.23, 1, 0.675, 0.25],
  hush: [1.38, 1.51, 0.215, 0.64],
  relic: [1.008, 1.155, 0.45, 0.41],
  wagon: [1, 1.102, 0.71, 0.44],
  legend: [1.01, 1.12, 0.55, 0.47],
  mill: [1.095, 1, 0.39, 0.51],
  flame: [1.32, 1.48, 0.92, 0.49],
  release: [1.14, 1, 0.29, 0.37],
  trail: [1.16, 1.23, 0.69, 0.24],
  yungas: [1.02, 1.067, 0.41, 0.47],
  claws: [1.39, 1.55, 0.775, 0.235],
  lookout: [1.1, 1, 0.19, 0.56],
  call: [1.16, 1.36, 0.6, 0.57],
  flight: [1.01, 1.145, 0.75, 0.57],
  patio: [1, 1.09, 0.63, 0.54],
  door: [1.38, 1.5, 0.58, 0.55],
  cage: [1, 1.12, 0.565, 0.53],
  ask: [1.35, 1.45, 0.5, 0.53],
  signal: [1.065, 1.065, 0.45, 0.55],
  answer: [1.065, 1.18, 0.46, 0.55],
  snap: [1.155, 1, 0.43, 0.55],
  free: [1.23, 1.01, 0.77, 0.46],
  hug: [1, 1.142, 0.5, 0.35],
  dawn: [1.17, 1, 0.73, 0.46],
  home: [1, 1, 0.71, 0.5],
  author: [1, 1.068, 0.43, 0.42],
  inspiration: [1.065, 1, 0.48, 0.35],
}
const unit = (x) => clamp(x, 0, 1)
const littleLights = (() => {
  const random = sequence(92342)
  return Array.from({ length: 235 }, (_, i) => ({
    u: random(),
    v: random(),
    a: random() * TAU,
    z: random(),
    size: random() * 1.8 + 0.7,
  }))
})()
const dip = (t, d) => (t < 0 || t > d ? 0 : Math.min(1, t * 18, (d - t) * 9))
const flashes = (t) => dip(t, 0.31) + dip(t - 0.54, 0.31) + dip(t - 1.1, 0.79)
function bright(x, y, size, light, blue = false) {
  const c = camera
  if (light <= 0.005) return
  c.globalAlpha = unit(light) * (simpleMotion.matches ? 0.34 : 1)
  if (blue) halo(c, x, y, size, '#a5e9ffff', '#43a7f741')
  else halo(c, x, y, size, '#fffbcabf', '#ff991850')
  c.globalAlpha = 1
}
function haze(x, y, w, h, t, alpha, hot = false) {
  const c = camera
  c.save()
  for (let i = 0; i < 9; i++) {
    const p = littleLights[i],
      v = (t * (0.12 + p.z * 0.06) + p.u) % 1,
      r = w * (0.2 + v) * (0.7 + p.v * 0.3)
    const x0 = x + w * 0.6 * v + Math.sin(t * 0.42 + p.a) * r * 0.47,
      y0 = y - h * v
    c.globalAlpha = alpha * Math.sin(v * PI)
    halo(c, x0, y0, r, hot ? '#ffb0596e' : '#b9dafa55', hot ? '#e79d4350' : '#e5efff27')
  }
  c.restore()
}
function sparklet(x, y, z, a) {
  const c = camera
  c.globalAlpha = unit(a)
  if (z > 1.22) halo(c, x, y, z * 6, '#fff3b3da', '#ffa10064')
  put(c, x, y, z, '#ffe6a0')
  if (z > 2.28) jewel(c, x, y, z * 1.7, '#ffe9a1')
  c.globalAlpha = 1
}
function embers(t, size, n = 47) {
  const c = camera
  for (let i = 0; i < n; i++) {
    const p = littleLights[i],
      phase = p.a + t * (0.31 + p.z * 0.67),
      a = 0.55 + 0.45 * Math.sin(phase * 2)
    const x = p.u * W + Math.cos(phase * 0.5) * (11 + p.size * 9)
    const y = (1 - ((p.v + t * (0.021 + p.z * 0.011)) % 1)) * H + 9 * Math.sin(phase)
    sparklet(x, y, p.size * size, (0.04 + 0.69 * a) * Math.min(1, y / 108, (H - y) / 126))
  }
}
function petals(t, factor = 1) {
  const c = camera
  c.save()
  c.globalCompositeOperation = 'source-over'
  for (let i = 0; i < 14; i++) {
    const p = littleLights[i + 25],
      z = 0.35 + p.z * 0.95,
      fall = (p.u + t * (0.065 + 0.061 * z)) % 1
    const wave = p.a + 8 * fall,
      wind = fall * 315 + Math.sin(wave * 1.7) * 41
    const x = ((p.v * (W + 500) + wind + W + 450) % (W + 450)) - 205,
      y = fall * (H + 100) - 48 + Math.sin(wave * 2) * 12
    c.save()
    c.translate(x, y)
    c.rotate(wave + Math.sin(wave * 2) * 0.56)
    c.scale(z * factor, z * factor * Math.cos(wave * 1.9))
    c.globalAlpha = 0.82 * Math.sin(PI * fall)
    c.beginPath()
    c.moveTo(-8, 1)
    c.bezierCurveTo(-7, -7, 4, -7, 9, -1)
    c.quadraticCurveTo(3, 6, -8, 1)
    c.fillStyle = p.z > 0.5 ? '#ff9bb6' : '#ee6aa3'
    c.fill()
    c.fillStyle = '#97195084'
    c.fill(new Path2D('M-8 1 Q0 2 9 -1 Q3 6 -8 1'))
    c.restore()
  }
  c.restore()
}
function rain(t) {
  const c = camera
  c.save()
  for (const p of littleLights) {
    const ratio = (p.v + t * (0.83 + p.z * 1.06)) % 1,
      len = 8 + 26 * p.z
    const x = p.u * (W + 420) - 390 * ratio,
      y = ratio * (H + 95) - 45
    c.lineWidth = 0.56 + p.z * 1.1
    c.globalAlpha = 0.09 + p.z * 0.19
    c.strokeStyle = '#bbe2ff'
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x + len * 0.32, y - len)
    c.stroke()
    if (ratio > 0.895 && p.u > 0.1) {
      const k = (ratio - 0.895) / 0.105,
        base = H * 0.91 + p.size * 13
      c.globalAlpha = (1 - k) * 0.38
      c.beginPath()
      c.ellipse(p.u * W, base, 2 + 19 * k, 0.8 + k * 2, 0, 0, TAU)
      c.stroke()
    }
  }
  c.restore()
}
function arcLights(x, y, x2, y2, t, n, h, radius, travel = 5) {
  for (let i = 0; i < n; i++) {
    const p = littleLights[i],
      u = (t / travel + p.u) % 1,
      z = (0.5 + p.z * 0.9) * (1 - u * 0.59)
    const a = p.a + u * TAU * 1.4
    const xx = x + (x2 - x) * u + Math.sin(a * 1.15) * 16 * z
    const yy = y + (y2 - y) * u - h * Math.sin(u * PI) + Math.sin(a + u * 4) * radius * z
    sparklet(xx, yy, z * p.size, Math.sin(u * PI) * (0.85 + 0.15 * Math.cos(a * 2)))
  }
}
function breakingChain(t) {
  const c = camera
  bright(693, 462, 672, dip(t + 0.12, 1.02))
  for (const p of littleLights) {
    const k = t - p.z * 0.78
    if (k < 0 || k > 2.3) continue
    const v = 82 + p.u * 435
    const x = 700 + Math.cos(p.a) * v * k,
      y = 431 + (Math.sin(p.a) * v - 159) * k + 124 * k * k
    sparklet(x, y, p.size * (1 + 0.65 * p.z), unit((2.3 - k) * 1.27))
  }
}
function waterGlitter(t, x, y, w, h) {
  const c = camera
  for (let i = 0; i < 53; i++) {
    const p = littleLights[i]
    c.globalAlpha = Math.pow(0.5 + 0.5 * Math.sin(t * (2.2 + p.z * 1.1) + p.a), 4) * 0.56
    c.fillStyle = '#c4e5fc'
    c.fillRect(x + w * p.u + Math.cos(t + p.a) * 5, y + p.v * h, 3 + p.z * 13, 0.4 + p.size * 0.52)
  }
  c.globalAlpha = 1
}
function ambienceArt(image, kind, clock, t) {
  const c = camera,
    s = Math.sin
  c.save()
  c.globalCompositeOperation = 'lighter'
  switch (image) {
    case 'cover':
      bright(1115, 628, 181, 0.32 + s(t * 2.3) * 0.14)
      bright(998, 210, 34, 0.24 + 0.2 * s(t * 1.58))
      bright(1092, 209, 34, 0.24 + 0.2 * s(t * 1.58))
      embers(t, 0.97, 49)
      petals(t, 0.88)
      break
    case 'start':
      bright(
        491,
        552,
        212,
        kind === 'duet' ? 0.03 + 0.95 * flashes(clock - 0.29) : 0.1 + 0.07 * s(t * 2.6)
      )
      bright(
        1136,
        582,
        204,
        kind === 'duet' ? 0.03 + 0.95 * flashes(clock - 2.25) : 0.15 + 0.09 * s(t * 2.6 + 1)
      )
      embers(t, 0.91, 34)
      petals(t, 0.88)
      break
    case 'gone':
      arcLights(664, 443, 1285, 345, t, 73, 35, 21)
      haze(1400, 184, 68, 175, t, 0.28)
      bright(1037, 353, 68, 0.28 + 0.14 * s(t * 3))
      break
    case 'whistle':
      bright(854, 679, 231, 0.17 + 0.77 * flashes(clock - 2.75))
      bright(858, 678, 89, 0.04 + 0.77 * flashes(clock - 2.75))
      haze(1352, 166, 69, 159, t, 0.25)
      embers(t, 0.66, 22)
      break
    case 'bridge':
      bright(949, 141, 21, 0.45 + 0.25 * s(t * 3))
      bright(1110, 203, 19, 0.32 + 0.22 * s(t * 3))
      waterGlitter(t, 689, 763, 670, 136)
      embers(t, 0.64, 18)
      haze(1094, 453, 86, 92, t, 0.12)
      break
    case 'relic':
      bright(717, 387, 86, 0.12 + 0.53 * dip(clock - 1.28, 0.88))
      waterGlitter(t, 1035, 385, 379, 95)
      if (clock > 1.23 && clock < 2.38) {
        c.globalAlpha = Math.sin((PI * (clock - 1.23)) / 1.15)
        jewel(c, 717, 387, 11, '#fffad4')
        c.globalAlpha = 1
      }
      embers(t, 0.72, 22)
      break
    case 'wagon':
      haze(1123, 655, 205, 397, t, 0.33, true)
      haze(1270, 606, 150, 396, t + 3, 0.28, true)
      arcLights(939, 654, 1270, 561, t, 46, 14, 33, 3.8)
      embers(t, 0.85)
      break
    case 'legend':
      bright(814, 141, 560, 0.19 + 0.045 * s(t * 7) + 0.04 * s(t * 9.2))
      bright(932, 370, 64, 0.22 + 0.12 * s(t * 2.3))
      embers(t, 0.64, 22)
      break
    case 'mill':
      haze(642, 597, 105, 328, t, 0.41)
      haze(923, 580, 99, 268, t, 0.4)
      bright(
        1453,
        491,
        161,
        0.12 + (kind === 'flame' ? 0.48 * unit(clock - 0.64) : 0) + 0.035 * s(t * 3)
      )
      if (kind === 'flame')
        for (const [i, x] of [1190, 1117, 1042, 968, 861, 787, 706].entries())
          bright(x, 468, 58, 0.38 * unit(clock - 1.04 - i * 0.38))
      embers(t, 0.67, 44)
      break
    case 'release':
      bright(272, 504, 159, kind === 'trail' ? flashes(clock - 0.25) : 0.23)
      arcLights(657, 559, 1278, 308, t, 169, 88, 73, 5.2)
      arcLights(991, 398, 1628, 182, t + 1.5, 114, 7, 58, 5.2)
      break
    case 'yungas':
      rain(t)
      haze(865, 859, 271, 395, t, 0.24)
      if (kind === 'yungas' && !simpleMotion.matches) {
        c.globalAlpha = 0.2 * dip(clock - 0.43, 0.41)
        c.fillStyle = '#a1cefa'
        c.fillRect(0, 0, W, H)
        c.globalAlpha = 1
      }
      break
    case 'lookout':
      bright(1026, 504, 108, kind === 'call' ? flashes(clock - 0.48) : 0.19 + 0.1 * s(t * 2))
      bright(1026, 504, 36, kind === 'call' ? flashes(clock - 0.48) : 0.3)
      embers(t, 0.77, 24)
      break
    case 'flight':
      arcLights(-42, 93, 369, 355, t, 102, 12, 28, 2.2)
      bright(390, 350, 153, 0.23 + 0.14 * s(t * 3.4))
      bright(1368, 654, 82, 0.23 + 0.1 * s(t * 4.2))
      break
    case 'patio':
      bright(889, 501, 22, 0.22 + 0.14 * s(t * 3))
      bright(942, 509, 22, 0.24 + 0.14 * s(t * 3))
      petals(t)
      waterGlitter(t, 452, 680, 861, 149)
      break
    case 'cage':
      bright(1120, 652, 218, 0.09 + (kind === 'ask' ? flashes(clock - 0.8) * 0.86 : 0.05 * s(t * 2.55)))
      bright(
        418,
        666,
        200,
        0.08 + (kind === 'answer' ? flashes(clock - 0.22) * 0.91 : 0.055 * s(t * 2))
      )
      if (kind === 'answer') {
        bright(882, 517, 787, Math.pow(unit((clock - 1.9) / 1.55), 2))
        arcLights(0, 564, 847, 520, t, 129, 235, 102, 3)
      }
      embers(t, 0.77, 34)
      break
    case 'snap':
      breakingChain(clock)
      arcLights(1031, 685, 302, -85, t, 179, 271, 137, 4)
      break
    case 'free':
      haze(850, 518, 238, 204, t, 0.22)
      embers(t, 0.81, 38)
      petals(t)
      break
    case 'hug':
      bright(300, 89, 528, 0.21 + 0.05 * s(t))
      petals(t, 1.4)
      embers(t, 0.75)
      break
    case 'dawn':
      bright(1430, 243, 302, 0.21 + 0.043 * s(t))
      bright(1374, 573, 123, kind === 'dawn' ? flashes(clock - 0.46) * 0.77 : 0.16)
      bright(1093, 587, 124, kind === 'dawn' ? flashes(clock - 0.46) * 0.74 : 0.11)
      bright(681, 506, 89, kind === 'home' ? flashes(clock - 0.62) * 0.83 : 0.16)
      embers(t, 0.91, 38)
      petals(t)
  }
  c.restore()
}
function signalLight(x, y, size, pulse, opacity) {
  const c = camera
  const glow = simpleMotion.matches ? pulse * 0.45 : pulse
  c.save()
  c.globalCompositeOperation = 'lighter'
  c.globalAlpha = opacity
  halo(c, x, y, size * (7 + 6 * glow), '#ffc35070', '#ff992713')
  halo(c, x, y, size * (2.4 + 2 * glow), '#fff5ad', '#ffb52b70')
  put(c, x, y, size * (0.5 + 0.45 * glow), '#fff9cc')
  if (glow) {
    c.globalAlpha = opacity * glow
    jewel(c, x, y, size * 2.8, '#ffe697')
  }
  c.restore()
}
function paintCredits(shot) {
  const c = camera,
    last = shot.kind === 'farewell',
    t = filmPause && (!last || shotTime < 3) ? shot.len / 4 : shotTime
  const dim = last ? unit((t - 3) / 1.35) : unit((t - shot.len + 0.5) / 0.5)
  const shade = Math.max(dim, unit(1 - t / 0.55))
  c.save()
  c.globalAlpha = shade
  c.fillStyle = '#030a11'
  c.fillRect(0, 0, W, H)
  c.restore()
  const textEnd = last ? 3.6 : shot.len
  $('words').style.opacity = Math.min(unit((t - 0.14) / 0.5), unit((textEnd - t) / 0.52))
  if (!last) return
  $('stage').style.setProperty('--credit-ui', filmPause ? 1 : 1 - dim)
  if (!dim) return
  const pair = flashes(t - creditCall),
    answer = flashes(t - creditReply),
    fade = unit((shot.len - t) / 0.68)
  signalLight(1093, 587, 12, pair, dim * fade)
  signalLight(1374, 573, 12, pair, dim * fade)
  if (answer) signalLight(678, 498, 8, answer, answer * fade)
}
function paintMovie() {
  const c = camera,
    cut = screenId === 'cine',
    still = screenId === 'finish'
  const shot = cut ? currentShot() : null
  const image = shot?.image || (still ? 'dawn' : 'cover'),
    kind = shot?.kind || (still ? 'last' : 'cover')
  if (!posters[image]) return
  const [z1, z2, fx, fy] = cameraMoves[kind] || [1, 1, 0.5, 0.5]
  const t = simpleMotion.matches ? 0 : pictureTime
  const q = shot?.len ? unit(shotTime / shot.len) : 0.5 + 0.5 * Math.sin(t * 0.28)
  const z = simpleMotion.matches ? 1 : z1 + (z2 - z1) * (0.5 - 0.5 * Math.cos(q * PI))
  c.save()
  c.translate((1 - z) * fx * W, (1 - z) * fy * H)
  c.scale(z, z)
  c.drawImage(posters[image], 0, 0, W, H)
  ambienceArt(image, kind, shotTime, t)
  c.restore()
  if (shot?.id === 'credits') {
    paintCredits(shot)
    return
  }
  if (cut) {
    const start = selected === 0 || filmList[selected - 1].image !== image
    const end = selected === filmList.length - 1 || filmList[selected + 1].image !== image
    const fade = Math.max(
      start ? unit(1 - shotTime / 0.4) : 0,
      end ? unit(1 - (shot.len - shotTime) / 0.44) : 0
    )
    if (fade > 0 && !simpleMotion.matches && !filmPause) {
      c.fillStyle = kind === 'snap' || kind === 'answer' ? '#ffdf9c' : '#050d14'
      c.globalAlpha = kind === 'snap' || kind === 'answer' ? fade * 0.64 : fade * 0.93
      c.fillRect(0, 0, W, H)
      c.globalAlpha = 1
    }
    const alpha = Math.min(
      unit((shotTime - 0.05) / 0.24),
      shot.len ? unit((shot.len - shotTime) / 0.25) : 1
    )
    $('words').style.opacity = simpleMotion.matches || filmPause ? 1 : alpha
    if (!$('safemark').hidden) $('safemark').style.opacity = unit((3.3 - shotTime) / 0.6)
  }
}
