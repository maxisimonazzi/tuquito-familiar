'use strict'

const countdown = (ticks) => (Math.ceil(ticks * step * 10) / 10).toFixed(1).replace('.', ',') + ' s'
function updateLamp() {
  const quiet = hiddenTicks > 0,
    loaded = charge === maxCharge
  let msg = 'Juntá los ' + count + ' terrones',
    color = ' on'
  if (game === 'caught') {
    msg = '¡Te alcanzó el Familiar!'
    color = ' danger'
  } else if (game === 'lost') {
    msg = 'Fin de la partida · ' + points + ' puntos'
    color = ' danger'
  } else if (game === 'won' || game === 'win')
    msg = index === 3 && !endless ? '¡Cruzaste la puerta!' : world.victory
  else if (gateOpen())
    msg = hero.n === mill || hero.n === lane ? '↑ Cruzá la puerta' : 'Salida abierta · ' + world.where
  else if (game === 'start')
    msg = fullView
      ? 'La noche vuelve al moverte'
      : runTicks === 0
        ? matchMedia('(pointer:coarse)').matches
          ? 'Deslizá para correr'
          : 'Tocá una flecha para arrancar'
        : 'Otra vida · Elegí una dirección'
  else if (hunt) msg = 'Facón · Invulnerable por ' + countdown(hunt)
  else if (quiet) {
    msg = 'A oscuras · ' + countdown(hiddenTicks)
    color = ' dusk'
  } else if (notice > 0 && charge < maxCharge) {
    msg =
      charge === 5
        ? 'Falta un terrón para el apagón'
        : 'Faltan ' + (maxCharge - charge) + ' terrones para el apagón'
  } else if (triggerNear()) {
    msg = loaded ? '¡Apagate y doblá!' : '¡Te viene siguiendo!'
    color = ' danger'
  } else if (eaten >= count - 12)
    msg = count - eaten === 1 ? '¡Falta un terrón!' : 'Faltan ' + (count - eaten) + ' terrones'
  else if (loaded && uses === 0) msg = 'Apagón listo · Usalo antes de doblar'
  const label = $('lamp')
  if (label.textContent !== msg || label.className !== 'lamp' + color) {
    label.textContent = msg
    label.className = 'lamp' + color
  }
  const capacity = quiet
    ? 'Apagón ' + countdown(hiddenTicks)
    : loaded
      ? 'Apagón listo'
      : 'Apagón ' + charge + '/6'
  if ($('capacity').textContent !== capacity) {
    $('capacity').textContent = capacity
    $('off').setAttribute('aria-label', capacity + ' · Espacio para apagar la luz')
  }
  const cls = quiet ? 'active' : loaded && !hunt ? 'loaded' : ''
  if ($('off').className !== cls) $('off').className = cls
  const timer = $('timer')
  if (timer.hidden === Boolean(hunt || quiet)) timer.hidden = !(hunt || quiet)
  if (hunt || quiet) {
    const theme = quiet ? 'cold' : ''
    if (timer.className !== theme) timer.className = theme
    timer.style.transform = 'scaleX(' + (quiet ? hiddenTicks / nightTime : hunt / limit) + ')'
  }
}

const prefKey = 'tuquito.historia.v1'
const roman = ['I', 'II', 'III', 'IV']
let screenId = 'loading',
  bookMode = '',
  messageTimeout,
  rememberFocus,
  canSave = true
const completed = () => {
  const n = memory.wins.findIndex((x) => !x)
  return n < 0 ? levels.length : n
}
const finished = () => completed() === levels.length
const rankTotal = () => memory.wins.reduce((sum, n) => sum + n, 0)
function readSave() {
  let record
  try {
    record = JSON.parse(localStorage.getItem(prefKey))
  } catch (e) {
    if (e.name !== 'SyntaxError') canSave = false
  }
  const positive = (n) => (Number.isSafeInteger(n) && n > 0 ? n : 0)
  const wins = levels.map((l, i) => Math.min(positive(record?.wins?.[i]), l.tiles.length * 10 + 90))
  let gap = false
  for (const [i, v] of wins.entries()) {
    if (!v) gap = true
    if (gap) wins[i] = 0
  }
  const pending = positive(record?.pending)
  return {
    wins,
    pending: pending <= 3 && wins[pending - 1] && !wins[pending] ? pending : 0,
    silent: record?.silent === true,
    epilogue: wins[3] > 0 && record?.epilogue === true,
  }
}
const memory = readSave()
soundOn = !memory.silent
function toast(str, time = 3700) {
  clearTimeout(messageTimeout)
  $('toast').textContent = str
  $('toast').hidden = false
  messageTimeout = setTimeout(() => ($('toast').hidden = true), time)
}
function storageWarning() {
  canSave = false
  toast(
    'Tu navegador bloqueó el guardado. Conservás el avance mientras esta pestaña siga abierta.',
    5800
  )
}
function persist() {
  try {
    const old = readSave()
    for (const [i, v] of old.wins.entries()) memory.wins[i] = Math.max(v, memory.wins[i])
    localStorage.setItem(prefKey, JSON.stringify(memory))
    canSave = true
  } catch {
    storageWarning()
  }
}
function clearChapter() {
  if (endless || index > completed() || eaten !== count || hero.n !== gate) return
  if (index === completed() && index < 3) memory.pending = index + 1
  memory.wins[index] = Math.max(memory.wins[index], points)
  if (index === 3) memory.epilogue = true
  persist()
}
function showScreen(id) {
  screenId = id
  unpad()
  held.clear()
  atPointer = null
  drag = null
  lag = 0
  last = performance.now()
  if (document.activeElement?.tagName === 'BUTTON') document.activeElement.blur()
  $('overlay').hidden = true
  bookMode = ''
  $('loading').hidden = true
  $('toast').hidden = true
  $('stage').hidden = id === 'game'
  $('boardUI').hidden = id !== 'game'
  $('switches').hidden = id === 'cine'
  $('stage').dataset.scene = id
  delete $('stage').dataset.credit
  document.body.classList.toggle('playing', id === 'game')
  for (const name of ['front', 'cine', 'finish']) $(name).hidden = id !== name
  if (id !== 'cine') shotTime = 0
  if (id !== 'game') {
    mode = ''
    $('veil').hidden = true
  }
  pictureTime = 0
  clearSounds()
  showAudio()
  if (id !== 'cine') syncAudio(true)
}
function showTitle() {
  saveBest()
  endless = false
  showScreen('front')
  const k = completed()
  $('campaignName').textContent = memory.epilogue
    ? 'Ver el final'
    : finished()
      ? 'Volver a jugar'
      : k
        ? 'Continuar · Cap. ' + roman[k]
        : 'Jugar historia'
  $('lock').innerHTML = symbol(finished() ? 'loop' : 'lock')
  $('infinite').classList.toggle('locked', !finished())
  $('infinite').setAttribute(
    'aria-label',
    finished() ? 'La noche eterna' : 'La noche eterna. Se desbloquea al completar la historia.'
  )
  $('infinite').title = finished()
    ? 'Cuatro escenarios, un laberinto nuevo en cada ronda'
    : 'Terminá los cuatro capítulos para jugar sin fin'
  $('progress').textContent = !canSave
    ? 'Guardado disponible solo en esta pestaña'
    : finished()
      ? 'Historia completa  ·  ' +
        rankTotal() +
        ' puntos' +
        (bestScore ? '  ·  Récord sin fin ' + bestScore : '')
      : k
        ? 'Próximo capítulo  ·  ' + levels[k].name
        : ''
  paintMovie()
}
function updateVolume() {
  for (const id of ['volume', 'filmSound', 'audio']) {
    $(id).innerHTML = symbol(soundOn ? 'on' : 'off')
    $(id).setAttribute('aria-pressed', String(soundOn))
    $(id).title = soundOn ? 'Silenciar (M)' : 'Activar sonido (M)'
  }
}

function toggleSize() {
  try {
    const task = document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen()
    task?.catch(() => toast('Usá F11 para poner el navegador en pantalla completa.'))
  } catch {
    toast('Este navegador no admite pantalla completa.')
  }
}
document.addEventListener('fullscreenchange', () => {
  for (const id of ['wide', 'expand']) {
    $(id).innerHTML = symbol(document.fullscreenElement ? 'shrink' : 'expand')
    $(id).title = document.fullscreenElement
      ? 'Salir de pantalla completa (F)'
      : 'Pantalla completa (F)'
  }
})
const touchPlay = matchMedia('(pointer:coarse)')
const guideText =
  '<p><strong>Juntá todos los terrones</strong> y cruzá la salida iluminada. Si el Familiar te alcanza, perdés una vida, pero conservás lo que juntaste.</p>' +
  (touchPlay.matches
    ? '<p><strong>Para moverte</strong>, deslizá el dedo en el mapa o en las flechas. Marcá el giro antes del cruce.</p><p><strong>Tocá la luna.</strong>'
    : '<p><strong>Flechas o WASD.</strong> Marcá el giro antes del cruce. También podés arrastrar el mouse.</p><p><strong>Espacio · Apagón.</strong>') +
  ' Con seis terrones podés apagarte durante 1,5 segundos. Doblá enseguida. El perro sigue tu último rastro y todavía puede tocarte.</p><p><strong>Facón con cruz.</strong> Ahuyenta al Familiar y te protege durante cuatro segundos. Hay tres en cada mapa.</p>'
function chapterList() {
  const k = completed()
  let html = '<div class="chapterlist">'
  for (let i = 0; i < levels.length; i++) {
    const locked = i > k,
      done = i < k
    const image = ['bridge', 'mill', 'yungas', 'patio'][i]
    const points = memory.wins[i]
    html +=
      '<article class="chapter' +
      (locked ? ' blocked' : '') +
      '" data-active="' +
      (k === i) +
      '"><img src="' +
      FRAMES[image] +
      '" alt=""><small>Capítulo ' +
      roman[i] +
      '</small><h3>' +
      levels[i].name +
      '</h3>'
    html += locked
      ? '<p class="blocked-note">' + symbol('lock') + ' Cerrado</p>'
      : '<p>' +
        (done ? 'Mejor puntaje · ' + points : 'Disponible') +
        '</p><button data-index="' +
        i +
        '">' +
        symbol('go') +
        (done ? 'Repetir' : 'Jugar') +
        '</button>'
    html += '</article>'
  }
  html += '</div><div class="linksRow">'
  if (k)
    html +=
      '<button id="recap">' +
      symbol('album') +
      (finished() ? 'Ver el relato completo' : 'Hasta acá, la historia') +
      '</button>'
  if (finished()) html += '<button id="ending">' + symbol('star') + 'Ver el final</button>'
  html += '</div>'
  return (
    html +
    '<p class="noteBook">' +
    (canSave
      ? 'El avance y el mejor puntaje de cada capítulo se guardan en este navegador al cruzar la salida.'
      : 'El navegador bloqueó el guardado. No cierres esta pestaña si querés conservar el avance.') +
    '</p>'
  )
}
function openBook(kind) {
  $('toast').hidden = true
  rememberFocus = document.activeElement
  bookMode = kind
  const help = kind === 'help'
  $('bookTitle').textContent = help ? 'Cómo jugar' : 'Capítulos'
  $('bookBody').innerHTML = help
    ? '<div class="manual"><img id="guideArt" alt="" src="' +
      FRAMES.bridge +
      '"><div>' +
      guideText +
      '</div></div><p class="noteBook">Tres vidas por capítulo. ' +
      (touchPlay.matches
        ? 'Desde la pausa podés volver a ver la escena. Tocá Saltar para ir directo al mapa.'
        : 'Con P pausás el juego y con M silenciás todo. Con T activás o silenciás solo la música. Podés saltar las escenas con Esc.') +
      '</p>'
    : chapterList()
  $('front').inert = true
  $('switches').inert = true
  $('overlay').hidden = false
  $('book').scrollTop = 0
  $('closeBook').focus({ preventScroll: true })
}
function closeBook() {
  $('front').inert = false
  $('switches').inert = false
  $('overlay').hidden = true
  bookMode = ''
  if (rememberFocus?.tagName === 'BUTTON') rememberFocus.focus({ preventScroll: true })
}
$('bookBody').addEventListener('click', (event) => {
  const b = event.target.closest('button')
  if (!b) return
  closeBook()
  enableSound()
  if (b.id === 'recap') replay()
  else if (b.id === 'ending') showEnding()
  else if (b.dataset.index !== undefined) tellChapter(+b.dataset.index)
})
$('overlay').onclick = (e) => {
  if (e.target === $('overlay')) closeBook()
}
function visit() {
  if (memory.epilogue) showEnding()
  else if (memory.pending === completed() && memory.pending > 0) afterChapter(memory.pending - 1)
  else tellChapter(finished() ? 0 : completed())
}
function tryEndless() {
  if (finished()) beginRun()
  else
    toast(
      'Completá los cuatro capítulos para desbloquear La noche eterna. Llevás ' +
        completed() +
        ' de 4.',
      3900
    )
}
function bindButton(id, fn) {
  $(id).onclick = (event) => {
    event.stopPropagation()
    if (!ready) return
    event.currentTarget.blur()
    if (fn !== toggleSize && fn !== mute && fn !== toggleMusic) enableSound()
    fn()
  }
}
for (const [id, f] of Object.entries({
  campaign: visit,
  infinite: tryEndless,
  chapters: () => openBook('chapters'),
  instructions: () => openBook('help'),
  credits: () => showCredits(),
  music: toggleMusic,
  score: toggleMusic,
  volume: mute,
  filmSound: mute,
  expand: toggleSize,
  wide: toggleSize,
  closeBook,
  mainMenu: showTitle,
  playAgain: tryEndless,
  returnHome: showTitle,
}))
  bindButton(id, f)
