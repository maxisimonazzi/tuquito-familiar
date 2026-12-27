'use strict'

function shade(x, y, w, h) {
  g.save()
  g.translate(x, y)
  g.scale(w, h)
  const a = g.createRadialGradient(0, 0, 0, 0, 0, 1)
  a.addColorStop(0, '#110a0de0')
  a.addColorStop(0.6, '#100c1591')
  a.addColorStop(1, '#1c101200')
  put(g, 0, 0, 1, a)
  g.restore()
}
function lampLight() {
  const x = sx(hero),
    y = sy(hero),
    blink = 1 + Math.sin(elapsed * 5) * 0.035
  g.save()
  g.globalCompositeOperation = 'lighter'
  const r = (hunt ? 234 : 124 + charge * 5 + lit * 17) * blink
  const threshold = gateOpen() ? clamp(Math.hypot(x - doorX, y - doorY) / 151, 0.22, 1) : 1
  g.globalAlpha = (1 - night) * threshold
  halo(g, x, y, r, hunt ? '#ffdb6097' : '#ffca49a4', hunt ? '#ffc34345' : '#ffa12949')
  halo(g, x, y, 60 + charge + lit * 6, '#ffcf5cad', '#ffe34233')
  if (burst > 0)
    halo(
      g,
      x,
      y,
      400 + 320 * (1 - burst),
      'rgba(255,235,147,' + 0.46 * burst + ')',
      'rgba(255,208,101,' + 0.25 * burst + ')'
    )
  if (night > 0.01) {
    g.globalAlpha = night
    halo(g, x, y - 4, 58, '#8dcdff7f', '#498ef533')
  }
  g.restore()
}
function drawTuquito() {
  const x = sx(hero),
    y = sy(hero),
    v = hero.d & 1
  const standing = hero.still || !['run', 'win'].includes(game),
    f = standing ? 0 : Math.floor(hero.walk / 4) % 4,
    row = v ? (hero.d === 1 ? 1 : 2) : 0
  const ty = standing ? Math.sin(elapsed * 5) * 1.1 : [0, 2.1, 0, 2.1][f]
  if (game !== 'win') shade(x, y + 14, v ? 20 : 27, 7)
  g.save()
  g.translate(x, y - 11 + ty)
  if (hero.d === 2) g.scale(-1, 1)
  if (game === 'win') {
    const a = clamp((141 - fanfare) / 61, 0, 1)
    g.translate(0, -47 * a)
    g.scale(1 - 0.4 * a, 1 - 0.4 * a)
    g.globalAlpha = 1 - a
  }
  if (game === 'won') {
    g.restore()
    return
  }
  if (game === 'caught') {
    const r = 1 - loss / 114
    g.globalAlpha = 1 - r * r
    g.rotate(-0.5 * r)
    g.translate(0, -Math.sin(r * PI) * 31 + 16 * r)
  }
  const fw = art.heroatlas.width / 4,
    fh = art.heroatlas.height / 3
  g.drawImage(hiddenTicks ? moonHero : art.heroatlas, f * fw, row * fh, fw, fh, -36, -35, 70, 70)
  if (row !== 1 && !hiddenTicks) {
    g.globalCompositeOperation = 'lighter'
    halo(g, row ? 0 : -15, row ? 8 : 5, 26 + lit * 3, '#fff6ae9c', '#ffb60f47')
  }
  g.restore()
}
function drawAura() {
  if (!hunt && !hiddenTicks) return
  const quiet = !!hiddenTicks,
    x = sx(hero),
    y = sy(hero)
  const fraction = quiet ? hiddenTicks / nightTime : hunt / limit
  const a = (quiet ? 33 : 41) + 1.4 * Math.sin(elapsed * 6)
  g.save()
  g.translate(x, y - 6)
  const arc = (color, w, p) => {
    g.lineWidth = w
    g.strokeStyle = color
    g.lineCap = 'round'
    g.beginPath()
    g.arc(0, 0, a, -PI / 2, -PI / 2 + TAU * p)
    g.stroke()
  }
  arc('#0a1a27aa', 4.4, 1)
  if (!quiet && hunt < 142) g.globalAlpha = 0.71 + 0.28 * Math.sin(elapsed * 21)
  g.shadowBlur = 7
  g.shadowColor = quiet ? '#84d2ff' : '#ffb324'
  arc(quiet ? '#acf1ff' : '#fff4ae', quiet ? 2.7 : 3.1, fraction)
  if (!quiet) {
    for (let i = 0; i < 3; i++) {
      const v = elapsed * 3.4 + (TAU * i) / 3
      jewel(g, Math.cos(v) * a, Math.sin(v) * a, 3.6, '#fff7b8')
    }
  }
  g.restore()
}
function eye(x, y) {
  g.save()
  g.globalCompositeOperation = 'lighter'
  halo(g, x, y, 11, '#ff3222e9', '#ff151525')
  put(g, x, y, 1.37, '#ff4621')
  g.restore()
}
const hound = layer(122, 98).getContext('2d')
function coat(src, u, v, w, h, x, y, width, height, light) {
  hound.clearRect(0, 0, width, height)
  hound.drawImage(src, u, v, w, h, 0, 0, width, height)
  if (light < 1) {
    hound.globalCompositeOperation = 'source-atop'
    hound.fillStyle = 'rgba(1,6,16,' + (1 - light) + ')'
    hound.fillRect(0, 0, width, height)
    hound.globalCompositeOperation = 'source-over'
  }
  g.drawImage(hound.canvas, 0, 0, width, height, x, y, width, height)
}
function drawFamiliar(light) {
  const x = sx(dog),
    y = sy(dog),
    t = elapsed,
    vertical = dog.d % 2
  const moving = !dog.still && game === 'run'
  const pulse = 1 + 0.095 * Math.sin(t * 5.5)
  const near = light(x, y),
    body = 0.16 + 0.84 * near,
    glow = 0.12 + 0.88 * near
  g.save()
  g.translate(x, y)
  if (dog.d === 2) g.scale(-1, 1)
  g.globalAlpha = body
  shade(vertical ? 0 : -8, vertical ? 10 : 13, vertical ? 31 : 49, vertical ? 32 : 11)
  if (hunt) {
    for (let j = 0; j < 3; j++) {
      let off = (j * 0.33 + elapsed * 3) % 1
      g.globalAlpha = 0.55 * (1 - off) * body
      const horizontal = vertical ? Math.cos(j * 19) * 13 : -32 - off * 38
      const up = vertical ? -(25 + off * 35) * dy[dog.d] : 13 + Math.sin(j * 8) * 6
      halo(g, horizontal, up, 13 + off * 7, '#e7a5618c', '#cb854127')
    }
    g.globalAlpha = 1
  } else {
    g.globalAlpha = glow
    halo(g, 0, 0, 80 * pulse, '#c83a208f', '#a11e1831')
    if (dark > 0.01) {
      g.globalCompositeOperation = 'lighter'
      g.globalAlpha = dark * (1 - night * 0.65) * glow
      halo(g, 0, 0, 69, '#f46b3382', '#fe612d3d')
      g.globalCompositeOperation = 'source-over'
      g.globalAlpha = 1
    }
  }
  g.globalAlpha = 1
  g.translate(0, moving ? 0 : 1.4 * Math.sin(t * 4))
  if (vertical) {
    const f = moving ? Math.floor(dog.walk / 5) % 4 : 1
    const src = art.dogv,
      w = src.width / 4,
      h = src.height / 2,
      north = dog.d === 3
    coat(src, f * w, north ? h : 0, w, h, -37, -51, 74, 98, body)
    if (!north) {
      const uy = [0.53, 0.52, 0.56, 0.47][f] * 98 - 51,
        ux = [0.51, 0.515, 0.514, 0.505][f] * 74 - 37
      g.globalAlpha = 0.52 + 0.48 * near
      eye(ux - 5, uy)
      eye(ux + 5, uy)
    }
  } else {
    const f = moving ? Math.floor(dog.walk / 4) % 6 : 1,
      src = art.dogsheet,
      w = src.width / 2,
      h = src.height / 3
    const left = -71 - [0, 1, 6, 3, 5, 2][f],
      top = -34 + [0, 0, -3, 1, 2, 0][f]
    coat(src, (f % 2) * w, Math.floor(f / 2) * h, w, h, left, top, 122, 54, body)
    const ex = ([637, 679, 689, 682, 674, 657][f] / 768) * 122 + left
    const ey = ([132, 130, 118, 135, 136, 135][f] / 341) * 54 + top
    g.globalAlpha = 0.52 + 0.48 * near
    eye(ex, ey)
  }
  g.restore()
}
function drawEffects() {
  for (const p of fx) {
    g.globalAlpha = 1 - p.left / p.life
    jewel(g, p.x, p.y, p.size, p.color)
  }
  g.globalAlpha = 1
  if (game === 'win') {
    g.fillStyle = 'rgba(4,13,21,' + 0.8 * clamp((78 - fanfare) / 74, 0, 1) + ')'
    g.fillRect(0, 0, W, H)
  }
  if (impact > 0) {
    g.fillStyle = 'rgba(255,49,24,' + 0.33 * impact + ')'
    g.fillRect(0, 0, W, H)
  }
}
function draw() {
  g.save()
  if (shake) {
    g.translate(
      W / 2 + Math.sin(elapsed * 103) * shake * 8,
      H / 2 + Math.sin(elapsed * 147) * shake * 7
    )
    g.scale(1 + shake * 0.03, 1 + shake * 0.03)
    g.translate(-W / 2, -H / 2)
  }
  const light = drawSky()
  lampLight()
  if (hunt) {
    drawFamiliar(light)
    drawTuquito()
  } else {
    drawTuquito()
    drawFamiliar(light)
  }
  drawAura()
  drawEffects()
  g.restore()
  updateLamp()
}
