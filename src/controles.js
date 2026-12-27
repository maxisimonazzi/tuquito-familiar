'use strict'

const held = new Set()
const keymap = {
  ArrowLeft: 2,
  ArrowRight: 0,
  ArrowUp: 3,
  ArrowDown: 1,
  KeyD: 0,
  KeyW: 3,
  KeyA: 2,
  KeyS: 1,
}
function moveFocus(root, delta, cycle = true) {
  const all = Array.from(root.querySelectorAll('button,input[type=range]')).filter(
    (b) => b.getClientRects().length && !b.disabled && getComputedStyle(b).visibility !== 'hidden'
  )
  const n = all.indexOf(document.activeElement)
  if (!all.length) return
  const next =
    n < 0 ? 0 : cycle ? (n + delta + all.length) % all.length : clamp(n + delta, 0, all.length - 1)
  all[next].focus({ preventScroll: false })
}
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || !ready) return
  if (mode === 'pause' && e.target.matches('#mixPanel input')) {
    if (e.code.startsWith('Arrow')) return
    if (e.code === 'Space') {
      e.preventDefault()
      return
    }
  }
  const code = e.code,
    action = code === 'Enter' || code === 'Space',
    tab = code === 'Tab',
    d = keymap[code]
  if (
    !tab &&
    d === undefined &&
    !['KeyP', 'KeyR', 'KeyM', 'KeyT', 'KeyH', 'KeyF', 'Escape', 'Space', 'Enter'].includes(code)
  )
    return
  if (e.repeat) {
    if (!tab) e.preventDefault()
    return
  }
  if (action && e.target.matches('button')) return
  const modal = bookMode ? $('book') : mode ? $('panel') : null
  if (tab) {
    if (modal) {
      e.preventDefault()
      moveFocus(modal, e.shiftKey ? -1 : 1)
    }
    return
  }
  e.preventDefault()
  if (code === 'KeyM') {
    mute()
    return
  }
  if (code === 'KeyT') {
    toggleMusic()
    return
  }
  if (code === 'KeyF') {
    toggleSize()
    return
  }
  enableSound()
  if (modal && d !== undefined) {
    moveFocus(modal, d === 1 || d === 0 ? 1 : -1)
    return
  }
  if (bookMode) {
    if (code === 'Escape' || action || code === 'KeyH') closeBook()
    return
  }
  if (screenId === 'front' || screenId === 'finish') {
    if (d !== undefined)
      moveFocus(screenId === 'front' ? $('heroTitle') : $('finish'), d === 1 || d === 0 ? 1 : -1)
    else if (action) {
      if (screenId === 'front') visit()
      else tryEndless()
    } else if (code === 'KeyH' && screenId === 'front') openBook('help')
    else if (code === 'Escape' && screenId === 'finish') showTitle()
    return
  }
  if (screenId === 'cine') {
    if (code === 'KeyP') toggleFilm()
    else if (code === 'Escape') leaveFilm()
    else if (code === 'ArrowLeft') setCut(selected - 1)
    else if (action || code === 'ArrowRight') advanceMovie()
    return
  }
  if (d !== undefined) {
    if (!mode) {
      held.add(e.code)
      requestDir(d)
    }
  } else if (code === 'KeyR') restart()
  else if (code === 'KeyH') help()
  else if (action && mode) proceed()
  else if (code === 'Space') blackout()
  else if (code === 'Enter' && game === 'start') requestDir(2)
  else if (code === 'Escape' || code === 'KeyP') pause()
})
for (const [id, f] of Object.entries({ go: proceed, reset: restart, pause, audio: mute, help }))
  bindButton(id, f)
function useBlackout() {
  if (!ready || mode) return
  $('off').blur()
  enableSound()
  blackout()
}
$('off').onpointerdown = (e) => {
  if (e.button !== 0) return
  e.preventDefault()
  useBlackout()
}
$('off').onclick = (e) => {
  if (!e.detail) useBlackout()
}
function point(e) {
  const r = canvas.getBoundingClientRect()
  return { x: ((e.clientX - r.left) * W) / r.width, y: ((e.clientY - r.top) * H) / r.height }
}
function pointMove(e) {
  const p = point(e)
  const dx = p.x - sx(hero),
    dy = p.y - sy(hero)
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 21) return
  const d = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 2 : 0) : dy < 0 ? 3 : 1
  requestDir(d)
  atPointer = p
}
canvas.onpointerdown = (e) => {
  if (!ready || mode || e.button !== 0) return
  enableSound()
  canvas.setPointerCapture(e.pointerId)
  if (e.pointerType === 'mouse') {
    pointMove(e)
    return
  }
  drag = { x: e.clientX, y: e.clientY, id: e.pointerId, used: false }
}
canvas.onpointermove = (e) => {
  if (!ready || mode) return
  if (e.pointerType === 'mouse') {
    if (e.buttons === 1) pointMove(e)
    return
  }
  if (!drag || drag.id !== e.pointerId) return
  const dx = e.clientX - drag.x,
    dy = e.clientY - drag.y
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 16) return
  requestDir(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 2 : 0) : dy < 0 ? 3 : 1)
  drag = { x: e.clientX, y: e.clientY, id: e.pointerId, used: true }
}
canvas.onpointerup = (e) => {
  if (drag && !drag.used && drag.id === e.pointerId) pointMove(e)
  drag = null
}
canvas.onpointercancel = () => {
  drag = null
  atPointer = null
}
const pad = $('small')
let padTouch = null
function markPad(d) {
  if (padTouch?.dir === d) return
  for (const item of pad.children) item.classList.toggle('mark', Number(item.dataset.dir) === d)
  if (d < 0) return
  if (padTouch) padTouch.dir = d
  requestDir(d)
}
function unpad() {
  padTouch = null
  markPad(-1)
}
pad.onpointerdown = (e) => {
  if (mode || screenId !== 'game' || e.button !== 0) return
  const b = e.target.closest('button')
  if (!b && getComputedStyle(pad).display !== 'grid') return
  e.preventDefault()
  enableSound()
  padTouch = { id: e.pointerId, dir: -1 }
  pad.setPointerCapture(e.pointerId)
  if (b) markPad(Number(b.dataset.dir))
}
pad.onpointermove = (e) => {
  if (!padTouch || e.pointerId !== padTouch.id || mode) return
  const r = pad.getBoundingClientRect()
  if (r.width > r.height * 1.7) {
    const b = document.elementFromPoint(e.clientX, e.clientY)?.closest('#small button')
    if (b) markPad(Number(b.dataset.dir))
    return
  }
  const u = e.clientX - r.left - r.width / 2,
    v = e.clientY - r.top - r.height / 2
  if (Math.hypot(u, v) < r.width * 0.14) return
  markPad(Math.abs(u) > Math.abs(v) ? (u < 0 ? 2 : 0) : v < 0 ? 3 : 1)
}
pad.onpointercancel =
  pad.onpointerup =
  pad.onlostpointercapture =
    (e) => {
      if (e.pointerId === padTouch?.id) unpad()
    }
for (const b of pad.children) {
  b.setAttribute('aria-label', ['Derecha', 'Abajo', 'Izquierda', 'Arriba'][Number(b.dataset.dir)])
  b.onclick = (e) => {
    if (!e.detail) {
      enableSound()
      requestDir(Number(b.dataset.dir))
    }
  }
}
window.addEventListener('keyup', (e) => held.delete(e.code))

function blurGame() {
  unpad()
  held.clear()
  if (!ready) return
  if (screenId === 'game' && !mode && game === 'run') panel('pause')
  if (screenId === 'cine' && !filmPause) toggleFilm()
}
