'use strict'

const segments = [
  [
    [
      'start',
      5.7,
      'Mi hermanita Luz y yo teníamos una seña\npara encontrarnos entre las cañas.',
      [
        [0.83, 'chirp'],
        [3.23, 'chirp'],
      ],
    ],
    [
      'start',
      4.1,
      'Dos cortitas. <i>Una larga.</i>',
      [
        [0.29, 'spark'],
        [0.83, 'spark'],
        [1.39, 'long'],
        [2.25, 'spark'],
        [2.79, 'spark'],
        [3.35, 'long'],
      ],
      'duet',
    ],
    [
      'gone',
      5.9,
      'Esa noche silbó el ingenio.\nHacía treinta años que estaba parado.',
      [
        [0.33, 'whistle'],
        [3.9, 'rumble'],
      ],
    ],
    [
      'whistle',
      5.9,
      'Luz había desaparecido. Pero desde un terrón,\nal lado de su flor, me contestó.',
      [
        [2.75, 'spark'],
        [3.29, 'spark'],
        [3.85, 'long'],
      ],
    ],
    [
      'bridge',
      5.6,
      'Primero oí la cadena. Después lo vi.\n<i>El Familiar.</i>',
      [
        [0.43, 'chain'],
        [1.24, 'drag'],
        [3.15, 'growl'],
      ],
    ],
    [
      'bridge',
      4.9,
      'Me apagué. Pasó tan cerca\nque le sentí el aliento.',
      [
        [0.43, 'out'],
        [2.1, 'breath'],
      ],
      'hush',
    ],
    [
      'relic',
      5.7,
      '«Buscá la cruz del facón», decía el abuelo.\n«En cuanto la ve, el perro pega la vuelta».',
      [
        [1.3, 'blade'],
        [3.5, 'runAway'],
      ],
    ],
  ],
  [
    [
      'wagon',
      5.8,
      'De cada terrón salió una lucecita.\nLa última abrió el portón del ingenio.',
      [
        [0.2, 'cart'],
        [1.4, 'cart'],
        [3.9, 'spark'],
      ],
    ],
  ],
  [
    [
      'legend',
      6.8,
      'Mi abuelo decía que el patrón había hecho un trato.\nUna vida para el Familiar por cada zafra.',
      [
        [0.44, 'rumble'],
        [3.96, 'drag'],
      ],
    ],
    [
      'mill',
      5.8,
      'En el ingenio encontré un farol\npor cada persona que nunca volvió.',
      [
        [0.31, 'breath'],
        [3.54, 'chain'],
      ],
    ],
    [
      'mill',
      5.3,
      'Toqué un terrón y se encendió un farol.\n¿Cuál sería el de Luz?',
      [
        [0.69, 'spark'],
        [2.1, 'long'],
      ],
      'flame',
    ],
  ],
  [
    [
      'release',
      5.8,
      'Se abrieron los faroles. Las luces, libres al fin,\nenfilaron para el cerro San Javier.',
      [
        [0.25, 'swoop'],
        [2.1, 'chirp'],
        [3.62, 'chirp'],
      ],
    ],
    [
      'release',
      3.5,
      'Las llamé. Ninguna hizo la seña.',
      [
        [0.25, 'spark'],
        [0.79, 'spark'],
        [1.35, 'long'],
      ],
      'trail',
    ],
  ],
  [
    [
      'yungas',
      5.5,
      'Arriba se largó a llover.\nPensé que el agua iba a borrar mi rastro.',
      [
        [0.71, 'thunder'],
        [3.22, 'drag'],
      ],
    ],
    [
      'yungas',
      4.5,
      'Pero el Familiar ya sabía\npor dónde iba a salir.',
      [
        [0.21, 'growl'],
        [2.82, 'chain'],
      ],
      'claws',
    ],
  ],
  [
    [
      'lookout',
      5.1,
      'Al cruzar el arco de piedra vi toda la ciudad.\nY allá abajo, en un patio…',
      [[1.1, 'chirp']],
    ],
    [
      'lookout',
      3.9,
      'Dos cortitas. <i>Una larga.</i>',
      [
        [0.48, 'spark'],
        [1.02, 'spark'],
        [1.58, 'long'],
      ],
      'call',
    ],
  ],
  [
    [
      'flight',
      4.8,
      'Ya era 9 de julio. Seguí esa luz\nhasta la Casa Histórica.',
      [
        [0.2, 'swoop'],
        [2.8, 'chirp'],
      ],
    ],
    [
      'patio',
      5.4,
      'El Familiar me esperaba en la puerta.\nDe su cadena colgaba el último farol.',
      [
        [0.6, 'drag'],
        [2.9, 'growl'],
      ],
    ],
    [
      'patio',
      4.4,
      'Todavía quedaban terrones en el patio.\nIba a necesitar cada una de esas luces.',
      [
        [0.2, 'spark'],
        [1.9, 'chain'],
      ],
      'door',
    ],
  ],
  [
    [
      'cage',
      5.6,
      'Ahí estaba Luz. Tan cerquita que\npodía ver mi cara en sus ojos.',
      [
        [0.55, 'breath'],
        [3, 'spark'],
      ],
    ],
    [
      'cage',
      4.6,
      'Apoyé la mano en el vidrio.\nElla me pidió la seña.',
      [
        [0.8, 'spark'],
        [1.34, 'spark'],
        [1.9, 'long'],
      ],
      'ask',
    ],
    ['cage', 0, '', [], 'signal'],
    [
      'cage',
      3.4,
      'Dos cortitas. <i>Una larga.</i>',
      [
        [0.22, 'spark'],
        [0.76, 'spark'],
        [1.32, 'long'],
        [2.4, 'swoop'],
      ],
      'answer',
    ],
    [
      'snap',
      5.2,
      'Esta vez me contestaron <i>todas.</i>\nY la cadena se partió.',
      [
        [0.1, 'snap'],
        [1.8, 'spark'],
        [2.48, 'chirp'],
      ],
    ],
    [
      'free',
      5.8,
      'El Familiar corrió hacia el cerro.\nPor primera vez, no lo oí arrastrar nada.',
      [
        [0.25, 'runAway'],
        [3.6, 'chirp'],
      ],
    ],
    [
      'hug',
      5.9,
      '—¿Y si no me encontrabas? —me dijo.\n—Te iba a seguir buscando.',
      [
        [1.2, 'chirp'],
        [4.1, 'chirp'],
      ],
    ],
    [
      'dawn',
      5.2,
      'Desde entonces, cuando hacemos la seña,\nesperamos un ratito más.',
      [
        [0.46, 'spark'],
        [1, 'spark'],
        [1.56, 'long'],
      ],
    ],
    [
      'dawn',
      5.1,
      'Siempre hay alguna luz <i>volviendo a casa.</i>',
      [
        [0.62, 'spark'],
        [1.16, 'spark'],
        [1.72, 'long'],
        [3.44, 'chirp'],
      ],
      'home',
    ],
  ],
]
const sceneTitles = [
  'El cañaveral',
  'El portón',
  'El ingenio',
  'La zafra',
  'Las Yungas',
  'El mirador',
  'Casa Histórica',
  'La última luz',
]
const slips = [
  '8 de julio  ·  Tucumán',
  'Fin del capítulo I',
  'Medianoche',
  'Fin del capítulo II',
  'Cerro San Javier',
  'Fin del capítulo III',
  '9 de julio',
  'Final de la historia',
]
const creditCall = 4.45,
  creditReply = 7.05
const signalCues = (start) => [
  [start, 'spark'],
  [start + 0.54, 'spark'],
  [start + 1.1, 'long'],
]
const creditRoll = [
  [
    'bridge',
    4,
    '<span class="eyebrow flour">Idea original, diseño y desarrollo</span>' +
      '<strong>Maximiliano Simonazzi</strong>',
    [],
    'author',
  ],
  [
    'release',
    5.2,
    '<em>Una historia inspirada en las leyendas del norte argentino.</em>' +
      '<span class="craft">Ilustraciones, música y sonido desarrollados íntegramente con IA.<br>' +
      'Programación realizada con asistencia de IA.</span>',
    [],
    'inspiration',
  ],
  [
    'dawn',
    9.8,
    '<strong>Gracias por jugar.</strong><em>Con cariño, desde Tucumán.</em>' +
      '<span class="eyebrow flour">Argentina · 2026</span>',
    [...signalCues(creditCall), ...signalCues(creditReply)],
    'farewell',
  ],
]
const filmGroups = { ...segments, credits: creditRoll }
let filmList = [],
  selected = 0,
  filmPause = false,
  afterMovie = null,
  shotTime = 0,
  pictureTime = 0,
  awoken = 0,
  autoSignal = false
const currentShot = () => filmList[selected]
function screenFilm(parts, finishedFn, auto = false) {
  filmList = parts.flatMap((id) =>
    filmGroups[id].map(([image, len, caption, cues, kind], i) => ({
      id,
      image,
      len,
      caption,
      cues,
      kind: kind || image,
      position: i,
    }))
  )
  afterMovie = finishedFn
  autoSignal = auto
  filmPause = false
  showScreen('cine')
  $('reel').innerHTML = filmList.map(() => '<i><b></b></i>').join('')
  setCut(0)
}
function setCut(n, automatic = false) {
  if (n >= filmList.length) {
    leaveFilm()
    return
  }
  clearSounds()
  selected = Math.max(0, n)
  shotTime = 0
  awoken = 0
  const s = currentShot(),
    sig = s.kind === 'signal'
  if (s.id === 'credits') {
    $('stage').dataset.credit = s.kind
  } else {
    delete $('stage').dataset.credit
    $('shotTag').textContent =
      (s.id % 2 === 0 ? 'Capítulo ' + roman[s.id / 2] + '  ·  ' : '') + slips[s.id]
    $('shotName').textContent = sceneTitles[s.id]
  }
  $('signal').hidden = !sig || autoSignal
  $('safemark').hidden = !(
    canSave &&
    s.id !== 'credits' &&
    s.id % 2 === 1 &&
    s.position === 0 &&
    !autoSignal &&
    selected === 0
  )
  $('words').innerHTML = s.caption
  $('previous').style.visibility = selected === 0 ? 'hidden' : 'visible'
  $('forward').style.visibility = sig ? 'hidden' : 'visible'
  $('continueLabel').textContent =
    s.id === 7 && s.position === segments[7].length - 1
      ? 'Créditos'
      : selected < filmList.length - 1
        ? 'Seguir'
        : autoSignal
          ? 'Volver'
          : 'Jugar'
  $('reel')
    .querySelectorAll('b')
    .forEach((b, i) => (b.style.transform = i < selected ? 'scaleX(1)' : 'scaleX(0)'))
  for (const b of $('cine').querySelectorAll('button')) if (b === document.activeElement) b.blur()
  paintMovie()
  syncAudio(!automatic)
}
function filmStep(dt) {
  if (filmPause || document.hidden) return
  const s = currentShot()
  pictureTime += dt
  shotTime += dt
  while (awoken < s.cues.length && s.cues[awoken][0] <= shotTime) sound(s.cues[awoken++][1])
  if (s.len ? shotTime >= s.len : autoSignal && shotTime > 1.3) {
    setCut(selected + 1, true)
    return
  }
  $('reel').children[selected].firstElementChild.style.transform =
    'scaleX(' + (s.len ? shotTime / s.len : 1) + ')'
  paintMovie()
}
function toggleFilm(silent = false) {
  filmPause = !filmPause
  const title = filmPause ? 'Continuar' : 'Pausar escena'
  $('freeze').innerHTML = symbol(filmPause ? 'go' : 'pause')
  $('freeze').title = title + ' (P)'
  $('freeze').setAttribute('aria-label', title)
  if (!silent) syncAudio()
  paintMovie()
}
function advanceMovie() {
  if (screenId !== 'cine') return
  if (filmPause) {
    toggleFilm()
    return
  }
  setCut(selected + 1)
}
function leaveFilm() {
  if (screenId !== 'cine' || !afterMovie) return
  if (filmPause) toggleFilm(true)
  const next = afterMovie
  afterMovie = null
  next()
}
function tellChapter(n) {
  if (n < 0 || n >= levels.length || n > completed()) return
  endless = false
  screenFilm([2 * n], () => loadChapter(n))
}
function afterChapter(nivel = index) {
  if (nivel === 3) {
    showEnding()
    return
  }
  const n = nivel + 1
  screenFilm([2 * n - 1, 2 * n], () => loadChapter(n))
}
function showCredits() {
  screenFilm(['credits'], showTitle)
}
function showFinish() {
  $('finalscore').textContent = 'Cuatro capítulos  ·  ' + rankTotal() + ' puntos en total'
  showScreen('finish')
  paintMovie()
  sound('on')
}
function showEnding() {
  if (!finished()) return
  screenFilm([7], () => {
    persist((save) => {
      save.epilogue = false
    })
    screenFilm(['credits'], showFinish)
  })
}
function replay() {
  if (!completed()) return
  const parts = Array.from({ length: 2 * completed() }, (_, i) => i)
  if (finished()) parts.push('credits')
  screenFilm(
    parts,
    () => {
      showTitle()
      openBook('chapters')
    },
    true
  )
}
bindButton('freeze', toggleFilm)
bindButton('forward', advanceMovie)
bindButton('previous', () => setCut(selected - 1))
bindButton('skip', leaveFilm)
bindButton('signal', advanceMovie)
$('cine').onclick = (e) => {
  if (!e.target.closest('button') && currentShot().kind !== 'signal') advanceMovie()
}
