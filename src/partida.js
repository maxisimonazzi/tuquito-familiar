'use strict'

function closePanel() {
  mode = ''
  syncAudio()
  $('veil').hidden = true
  $('go').blur()
  lag = 0
  last = performance.now()
}
function moment(ticks) {
  const n = Math.floor(ticks * step)
  return Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0')
}
let priorRounds
function facts() {
  if (endless && game === 'lost') {
    const totals = [
      ['Tiempo total', moment(priorRounds.time + runTicks)],
      ['Terrones', priorRounds.sugar + eaten],
      ['Facones', priorRounds.blades + scares],
      ['Apagones', priorRounds.blackouts + uses],
      ['Persecución', moment(priorRounds.danger + danger)],
      ['Rondas ganadas', round - 1],
    ]
    return (
      '<div class="results">' +
      totals.map(([a, b]) => '<span>' + a + '<strong>' + b + '</strong></span>').join('') +
      '</div>'
    )
  }
  const p = runTicks ? Math.round((covered / runTicks) * 100) : 0
  return (
    '<div class="results">' +
    [
      ['Tiempo', moment(runTicks)],
      ['Facones', scares + ' / 3'],
      ['Apagones', uses],
      ['Protección', p + ' %'],
      ['Persecución', moment(danger)],
      ['Vidas restantes', lives],
    ]
      .map(([a, b]) => '<span>' + a + '<strong>' + b + '</strong></span>')
      .join('') +
    '</div>'
  )
}

function updatePreview() {
  $('locale').textContent = world.name
  $('journey').classList.toggle('eternal', endless)
  $('gameName').innerHTML = endless ? 'La noche <i>eterna</i>' : 'Tuquito <i>y el</i> Familiar'
  $('place').textContent = endless ? 'Tuquito y el Familiar' : 'Historia · ' + world.sub
  $('phase').style.color = world.tone
  $('roundNo').textContent = endless
    ? 'Ronda ' + String(round).padStart(2, '0')
    : 'Capítulo ' + roman[index]
  $('storygoal').textContent =
    game === 'start' && !runTicks
      ? 'Juntá los ' +
        count +
        ' terrones y cruzá ' +
        ['el portón', 'la puerta', 'el arco', 'la puerta azul'][index]
      : 'Salida · ' + world.where
  $('pace').hidden = false
  $('pace').textContent = [
    'Sigue tu rastro',
    'Te corta el paso',
    'Anticipa tus giros',
    'Caza sin tregua',
  ][world.mind]
}
function prepareBoard() {
  held.clear()
  elapsed = 0
  configure()
  prepare()
  reset()
  updatePreview()
  canvas.setAttribute(
    'aria-label',
    world.name + '. Juntá ' + count + ' terrones y cruzá ' + world.goal + ', ' + world.where + '.'
  )
  draw()
  last = performance.now()
}
function loadChapter(n) {
  if (!Number.isInteger(n) || n > completed() || n < 0 || n >= levels.length) return
  if (n > 0 && memory.pending === n) {
    memory.pending = 0
    persist()
  }
  endless = false
  fullView = false
  index = n
  round = 1
  showScreen('game')
  prepareBoard()
}
function loadRound(n) {
  if (!endless || !finished()) return
  if (n === 1) priorRounds = { time: 0, sugar: 0, blades: 0, blackouts: 0, danger: 0 }
  else {
    priorRounds.time += runTicks
    priorRounds.sugar += eaten
    priorRounds.blades += scares
    priorRounds.blackouts += uses
    priorRounds.danger += danger
  }
  round = n
  prepareBoard()
}
function beginRun(seed) {
  if (!finished()) return
  saveBest()
  oldBest = bestScore
  endless = true
  fullView = false
  runSeed = seed === undefined ? (Math.random() * 4294967296) >>> 0 : seed >>> 0
  showScreen('game')
  loadRound(1)
}
function restart() {
  if (!ready || game === 'win' || game === 'won' || mode === 'lost') return
  if (!mode || mode === 'pause') panel('reset')
}
function panel(next) {
  if (!ready || screenId !== 'game') return
  saveBest()
  unpad()
  mode = next
  syncAudio()
  atPointer = null
  drag = null
  held.clear()
  $('veil').hidden = false
  const pic = next === 'help' || next === 'lost' || next === 'won'
  $('picture').hidden = !pic
  if (pic)
    $('picture').src =
      FRAMES[
        next === 'help'
          ? 'bridge'
          : next === 'lost'
            ? 'cover'
            : ['wagon', 'release', 'lookout', 'patio'][index]
      ]
  $('overline').textContent = endless
    ? 'La noche eterna · Ronda ' + round
    : 'Capítulo ' + roman[index] + ' · ' + world.name
  const dlg = $('explain')
  let title = '',
    proceed = 'Seguir jugando',
    second = ''
  if (next === 'won') {
    title = '¡Ronda ' + round + ' superada!'
    dlg.innerHTML =
      '<p><b>+' +
      (points - lastTotal) +
      ' puntos</b> · ' +
      points +
      ' acumulados</p>' +
      facts() +
      '<p class="fine">Ahora viene ' +
      ['el cañaveral', 'el ingenio', 'el sendero de las Yungas', 'la Casa Histórica'][(index + 1) % 4] +
      '. Seguís con ' +
      (lives === 1 ? 'una vida' : lives + ' vidas') +
      '.</p>'
    proceed = 'Jugar la ronda ' + (round + 1)
  } else if (next === 'lost' && endless) {
    title = 'Terminó la noche'
    dlg.innerHTML =
      '<p><b>' +
      points +
      ' puntos</b> · ' +
      (points > oldBest ? '¡Nuevo récord!' : 'Récord de ' + bestScore) +
      '</p>' +
      facts() +
      '<p class="fine">Podés probar otros mapas o repetir el mismo recorrido desde el principio.</p>'
    proceed = 'Nueva partida'
    second = 'Repetir recorrido'
  } else if (next === 'lost') {
    title = 'Te alcanzó el Familiar'
    dlg.innerHTML =
      '<p>Juntaste <b>' +
      eaten +
      ' de ' +
      count +
      ' terrones.</b> ' +
      [
        'Guardá algún facón para la vuelta.',
        'Probá apagar la luz justo antes de doblar.',
        'Aprovechá los caminos vacíos para ganar velocidad.',
        'Cambiá de rumbo en los cruces para que no se te adelante.',
      ][index] +
      '</p>' +
      facts()
    proceed = 'Reintentar capítulo'
  } else if (next === 'reset') {
    title = endless ? '¿Empezar de nuevo?' : '¿Reiniciar el capítulo?'
    dlg.innerHTML = endless
      ? '<p>Volvés a la primera ronda con otro recorrido y tres vidas. Conservás tu récord.</p>'
      : '<p>Volvés al inicio de este capítulo con tres vidas. Conservás los capítulos y puntajes que ya guardaste.</p>'
    proceed = 'Volver al juego'
    second = endless ? 'Nueva partida' : 'Reiniciar'
  } else if (next === 'help') {
    title = 'Cómo jugar'
    dlg.innerHTML =
      guideText +
      '<p class="fine">' +
      (endless
        ? 'Cada ronda cambia el escenario y el laberinto. Tenés tres vidas para toda la noche.'
        : 'Tres vidas por capítulo. El progreso se guarda al cruzar la salida.') +
      (touchPlay.matches
        ? ' Usá el botón de pausa para volver a la portada.'
        : ' Usá P para pausar y R para reiniciar.') +
      '</p>'
    proceed = game === 'start' ? 'Volver al mapa' : 'Seguir jugando'
  } else {
    title = 'En pausa'
    dlg.innerHTML =
      '<p><b>' +
      eaten +
      ' de ' +
      count +
      ' terrones</b> · ' +
      points +
      ' puntos</p>' +
      facts() +
      '<p class="fine">' +
      (gateOpen()
        ? 'Ya podés salir, ' + world.where + '.'
        : endless
          ? 'Si volvés a la portada, termina esta partida.'
          : 'La salida está ' +
            world.where +
            '. Si salís a la portada, retomás al principio del capítulo.') +
      '</p>'
    proceed = game === 'start' ? 'Volver al mapa' : 'Seguir jugando'
  }
  $('heading').textContent = title
  pauseVolumes(next)
  $('reWatch').hidden = endless || next !== 'pause'
  $('score').hidden = next !== 'pause' && next !== 'help'
  $('panel').scrollTop = 0
  $('go').textContent = proceed
  $('next').hidden = !second
  $('next').textContent = second
  $('go').focus({ preventScroll: true })
}
bindButton('reWatch', () => {
  if (!endless && mode === 'pause') {
    const resumeAt = cursor
    screenFilm([index * 2], () => {
      mode = 'pause'
      showScreen('game')
      cursor = resumeAt
      panel('pause')
    })
  }
})
bindButton('next', () => {
  if (mode === 'lost' && endless) beginRun(runSeed)
  else if (mode === 'reset') {
    if (endless) beginRun()
    else loadChapter(index)
  }
})
function proceed() {
  if (mode === 'won' && endless) loadRound(round + 1)
  else if (mode === 'lost') {
    if (endless) beginRun()
    else loadChapter(index)
  } else closePanel()
}
window.addEventListener('pagehide', saveBest)
function pause() {
  if (game === 'win' || mode === 'won' || mode === 'lost') return
  if (mode) closePanel()
  else if (game === 'run' || game === 'start') panel('pause')
}
function help() {
  if (game === 'win' || mode === 'lost' || mode === 'won') return
  if (mode === 'help') closePanel()
  else panel('help')
}
