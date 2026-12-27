'use strict'

let lastPaint = 0
function frame(now) {
  const seconds = clamp((now - last) / 1000, 0, 0.16)
  last = now
  if (!document.hidden) {
    if (screenId === 'game' && !mode) {
      lag += seconds
      while (lag >= step && !mode && screenId === 'game') {
        lag -= step
        tick()
      }
      if (screenId === 'game') chainMotion()
      if (screenId === 'game' && (game !== 'start' || now - lastPaint >= 32)) {
        draw()
        lastPaint = now
      }
    } else if (screenId === 'cine') {
      filmStep(seconds)
    } else if (screenId === 'front' || screenId === 'finish') {
      pictureTime += seconds
      if (!bookMode && !simpleMotion.matches && now - lastPaint >= 33) {
        paintMovie()
        lastPaint = now
      }
    }
  }
  requestAnimationFrame(frame)
}
async function boot() {
  preloadAudio()
  showAudio()
  const decode = async ([key, url], collection) => {
    const img = new Image()
    img.src = url
    await img.decode()
    collection[key] = img
  }
  await Promise.all([
    ...Object.entries(IMG).map((p) => decode(p, art)),
    ...Object.entries(FRAMES).map((p) => decode(p, posters)),
  ])
  ready = true
  if (!document.fullscreenEnabled) {
    $('wide').hidden = true
    $('expand').hidden = true
  }
  showTitle()
  if (!canSave) storageWarning()
  requestAnimationFrame(frame)
}
boot().catch((e) => {
  $('loading').lastElementChild.textContent =
    'No se pudieron cargar los escenarios. Volvé a abrir el archivo.'
  console.error(e)
})
