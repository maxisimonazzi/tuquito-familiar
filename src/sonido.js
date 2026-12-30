'use strict'

function initWind() {
  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
  const data = noise.getChannelData(0),
    random = sequence(2587)
  for (let n = 0; n < data.length; n++) data[n] = (random() * 2 - 1) * 0.83
  const source = ctx.createBufferSource(),
    gust = ctx.createOscillator(),
    change = ctx.createGain()
  source.buffer = noise
  source.loop = true
  wind = ctx.createBiquadFilter()
  wind.type = 'bandpass'
  wind.Q.value = 0.67
  windLevel = ctx.createGain()
  windLevel.gain.value = 0
  gust.frequency.value = 0.18
  change.gain.value = 62
  gust.connect(change)
  change.connect(wind.frequency)
  source.connect(wind)
  wind.connect(windLevel)
  windLevel.connect(mixNodes.effects)
  source.start()
  gust.start()
}
function ambience(live) {
  if (!windLevel) return
  const img = screenId === 'cine' ? currentShot()?.image : ''
  const wet = img === 'yungas' || img === 'bridge' || img === 'patio'
  const f = wet ? (img === 'yungas' ? 1570 : 687) : img === 'mill' || img === 'wagon' ? 189 : 321
  const v = live && screenId !== 'game' ? (wet ? (img === 'yungas' ? 0.096 : 0.04) : 0.048) : 0
  if (v) fade(wind.frequency, f, 0.42)
  fade(windLevel.gain, v, v ? 0.28 : 0.013)
}
let soundOn = !memory.silent,
  musicOn = true,
  ctx,
  bus,
  outputGuard,
  effectBank,
  scoreBuffer
let away = document.hidden,
  opening = false,
  audible = false,
  wind,
  windLevel
const musicKey = 'tuquito.musica.v1'
try {
  musicOn = localStorage.getItem(musicKey) !== 'off'
} catch {}
const mixKey = 'tuquito.volumen.v1'
const mixLevels = { music: 80, effects: 80 }
const mixNodes = {}
try {
  const stored = JSON.parse(localStorage.getItem(mixKey))
  for (const channel of Object.keys(mixLevels)) {
    const n = stored?.[channel]
    if (Number.isFinite(n)) mixLevels[channel] = Math.round(clamp(n, 0, 100))
  }
} catch {}
function mixScale(channel) {
  return (mixLevels[channel] / 80) ** 1.5
}
function connectMixer() {
  for (const channel of Object.keys(mixLevels)) {
    const node = ctx.createGain()
    node.gain.value = mixScale(channel)
    node.connect(bus)
    mixNodes[channel] = node
  }
}
function paintSlider(channel) {
  const input = $(channel + 'Volume'),
    value = mixLevels[channel]
  if (channel === 'music') $('mixPanel').classList.toggle('zeroMusic', value === 0)
  input.value = String(value)
  input.style.setProperty('--fill', value + '%')
  input.setAttribute('aria-valuetext', value + ' por ciento')
  $(channel + 'Percent').textContent = value + ' %'
}
for (const channel of Object.keys(mixLevels)) {
  const input = $(channel + 'Volume')
  const setLevel = () => {
    if (mode !== 'pause' || mixLevels[channel] === input.valueAsNumber) return
    mixLevels[channel] = input.valueAsNumber
    paintSlider(channel)
    if (mixNodes[channel]) mixNodes[channel].gain.value = mixScale(channel)
    try {
      localStorage.setItem(mixKey, JSON.stringify(mixLevels))
      $('mixWarning').hidden = true
    } catch {
      $('mixWarning').hidden = false
    }
  }
  input.addEventListener('input', setLevel)
  input.addEventListener('change', setLevel)
  paintSlider(channel)
}
$('mixUnmute').onclick = () => {
  if (mode === 'pause' && !soundOn) {
    mute()
    $('go').focus({ preventScroll: true })
  }
}
function pauseVolumes(next) {
  const visible = next === 'pause'
  $('veil').classList.toggle('mixing', visible)
  $('mixPanel').hidden = !visible
  if (visible) {
    $('mixUnmute').hidden = soundOn
    for (const channel of Object.keys(mixLevels)) paintSlider(channel)
  }
}

const voices = new Map()
let duck,
  track = null,
  theme = '',
  cursor = 0,
  level = 0
const movements = {
  title: [0, 22.18, true],
  brothers: [0, 22.18, false],
  mill: [34.69, 53.2, false],
  call: [0, 22.18, false],
  chase: [22.28, 53.2, true],
  home: [53.72, 80.2, false],
  credits: [67, 80.2, false],
}
function unpack(data) {
  const s = atob(data),
    bytes = new Uint8Array(s.length)
  for (let n = 0; n < s.length; n++) bytes[n] = s.charCodeAt(n)
  return bytes.buffer
}
async function preloadAudio() {
  try {
    const pcm = new Int16Array(unpack(effectPCM))
    const off = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(2, 1, 48000)
    effectBank = off.createBuffer(1, pcm.length, 32000)
    const channel = effectBank.getChannelData(0)
    for (let i = 0; i < pcm.length; i++) channel[i] = pcm[i] / 32768
    const b = await off.decodeAudioData(unpack(scoreMP3))
    for (let ch = 0; ch < b.numberOfChannels; ch++) {
      const data = b.getChannelData(ch)
      for (const [a, z] of [movements.title, movements.chase, movements.home]) {
        const begin = Math.round(a * b.sampleRate),
          end = Math.round(z * b.sampleRate) - 1
        for (let i = 0; i < 480; i++) {
          data[begin + i] *= i / 480
          data[end - i] *= i / 480
        }
      }
    }
    scoreBuffer = b
    syncAudio()
  } catch {
    for (const id of ['music', 'score']) if ($(id)) $(id).hidden = true
  }
}
function activeAudio() {
  return (
    !!ctx &&
    ctx.state === 'running' &&
    soundOn &&
    !away &&
    !document.hidden &&
    !mode &&
    !(screenId === 'cine' && filmPause) &&
    !(screenId === 'game' && game === 'start')
  )
}
function fade(param, value, duration) {
  const t = ctx.currentTime,
    now = param.value
  param.cancelScheduledValues(t)
  param.setValueAtTime(now, t)
  param.linearRampToValueAtTime(value, t + duration)
}
function startClip(buffer, gain, output) {
  const src = ctx.createBufferSource(),
    amp = ctx.createGain()
  src.buffer = buffer
  amp.gain.value = gain
  src.connect(amp)
  amp.connect(output)
  src.onended = () => {
    src.disconnect()
    amp.disconnect()
  }
  return { src, amp }
}
function stopClip(clip, tail = 0.009) {
  const t = ctx.currentTime
  if (ctx.state !== 'running') {
    clip.amp.gain.value = 0
    clip.src.stop(t)
    return
  }
  fade(clip.amp.gain, 0, tail)
  clip.src.stop(t + tail)
}
function stopVoice(name, tail) {
  const v = voices.get(name)
  if (!v) return
  voices.delete(name)
  stopClip(v, tail)
}
function clearSounds() {
  for (const k of voices.keys()) stopVoice(k)
  if (duck) {
    duck.gain.cancelScheduledValues(ctx.currentTime)
    duck.gain.setValueAtTime(1, ctx.currentTime)
  }
}
function offsetAt(t) {
  const [from, to, loop] = movements[theme]
  const value = cursor + Math.max(0, t - track.started)
  return loop ? from + ((value - from) % (to - from)) : Math.min(value, to)
}
function stopTrack(tail) {
  if (!track) return
  cursor = offsetAt(ctx.currentTime)
  stopClip(track, tail)
  track = null
}
function scoreCue() {
  if (screenId === 'front') return ['title', 1.16]
  if (screenId === 'cine') {
    const s = currentShot()
    if (!s) return ['', 0]
    function cue(key, vol, begin) {
      let elapsed = 0
      for (let i = selected - 1; i >= 0 && begin(filmList[i]); i--) elapsed += filmList[i].len
      const [from, to] = movements[key]
      return [key, vol, Math.min(to, from + elapsed)]
    }
    if (s.id === 'credits') return cue('credits', 0.68, (b) => b.id === 'credits')
    if (s.id === 0 && s.position < 4)
      return cue('brothers', s.position < 2 ? 1.19 : 0.91, (b) => b.id === 0)
    if (s.id === 2) return cue('mill', 0.48, (b) => b.id === 2)
    if (s.id === 3) return cue('call', 1.18, (b) => b.id === 3)
    if (s.id === 5 || s.id === 6)
      return cue('call', s.id === 6 ? 0.94 : 1.18, (b) => b.id === 5 || b.id === 6)
    if (s.id === 7 && s.position >= 4) return cue('home', 0.68, (b) => b.id === 7 && b.position >= 4)
    return ['', 0]
  }
  if (screenId !== 'game') return ['', 0]
  if (game !== 'run') return ['', 0]
  return [
    'chase',
    hiddenTicks ? 0.36 : hunt ? 0.7 : gateOpen() ? 0.93 : 0.86,
    [23.04, 29.62, 35.7, 41.34][index],
  ]
}
function syncAudio(reset = false) {
  const [key, volume, entry] = scoreCue()
  const live = activeAudio()
  if (bus && live !== audible) {
    audible = live
    fade(bus.gain, live ? 1.52 : 0, 0.009)
  }
  if (!live) clearSounds()
  ambience(live)
  if (reset || theme !== key) {
    stopTrack(live ? 0.016 : 0.009)
    theme = key
    cursor = key ? (entry ?? movements[key][0]) : 0
  }
  if (!live || !musicOn || mixLevels.music === 0 || !scoreBuffer || !theme) {
    stopTrack(live ? 0.016 : 0.009)
    return
  }
  if (track) {
    if (level !== volume) fade(track.amp.gain, volume, 0.18)
    level = volume
    return
  }
  const [from, to, loop] = movements[theme]
  if (cursor >= to) return
  const voice = startClip(scoreBuffer, 0, duck)
  const t = ctx.currentTime
  voice.started = t
  voice.src.loop = loop
  if (loop) {
    voice.src.loopStart = from
    voice.src.loopEnd = to
    voice.src.start(t, cursor)
  } else voice.src.start(t, cursor, to - cursor)
  const done = voice.src.onended
  voice.src.onended = () => {
    if (voice === track) {
      track = null
      cursor = to
    }
    done()
  }
  level = volume
  track = voice
  fade(track.amp.gain, level, theme === 'chase' ? 0.11 : 0.28)
}
function duckScore(volume, duration) {
  if (!track) return
  volume = 1 - (1 - volume) * Math.min(1, mixScale('effects'))
  const g = duck.gain,
    t = ctx.currentTime
  fade(g, Math.min(volume, g.value), 0.018)
  g.setValueAtTime(volume, t + duration)
  g.linearRampToValueAtTime(1, t + duration + 0.23)
}
function outputStage() {
  const guard = ctx.createWaveShaper(),
    curve = new Float32Array(4097)
  for (let j = 0; j < curve.length; j++) {
    const x = (j - 2048) / 2048,
      v = Math.abs(x)
    curve[j] = v < 0.69 ? x : Math.sign(x) * (0.69 + 0.22 * Math.tanh((v - 0.69) / 0.22))
  }
  guard.curve = curve
  guard.connect(ctx.destination)
  return guard
}
function enableSound() {
  if (!soundOn || document.hidden) return
  const Audio = window.AudioContext || window.webkitAudioContext
  if (!Audio) return
  try {
    if (!ctx || ctx.state === 'closed') {
      ctx = new Audio({ latencyHint: 'interactive' })
      bus = ctx.createGain()
      bus.gain.value = 0
      outputGuard = outputStage()
      bus.connect(outputGuard)
      audible = false
      connectMixer()
      duck = ctx.createGain()
      duck.connect(mixNodes.music)
      ctx.onstatechange = () => {
        if (ctx.state === 'closed') {
          track = null
          voices.clear()
          return
        }
        syncAudio()
      }
      initWind()
      syncAudio()
    }
    if (ctx.state !== 'running' && !opening) {
      opening = true
      ctx
        .resume()
        .catch(() => {})
        .finally(() => {
          opening = false
          syncAudio()
        })
    }
  } catch {
    opening = false
  }
}
const amplitude = {
  sugar: 0.38,
  bright: 0.31,
  crumb: 0.8,
  growl: 0.59,
  ready: 0.95,
  out: 0.71,
  blade: 0.7,
  whistle: 0.53,
  howl: 0.78,
  caught: 0.82,
  chain: 0.79,
  warn: 1.19,
  end: 0.69,
  start: 0.68,
  win: 0.8,
  chirp: 1.4,
  spark: 1.35,
  long: 1.35,
  snap: 0.7,
  thunder: 0.83,
  links: 0.84,
  drag: 0.83,
  wild: 0.83,
  hound: 0.89,
}
let linkStep = 0,
  nextLink = 0,
  linkAway = -1,
  linkArmed = true
function chainMotion() {
  if (game !== 'run' || !dog.walk) return
  const gap = dist(hero, dog) / 8
  const link = voices.get('chain')
  if (gap >= 8) {
    if (linkAway < 0) linkAway = runTicks
    if ((runTicks - linkAway) * step >= 0.4) linkArmed = true
    if (link) stopVoice('chain', 0.12)
    return
  }
  linkAway = -1
  if (hunt) return
  const nearness = clamp((8 - gap) / 5.5, 0, 1)
  const gain = 0.27 + 0.46 * nearness
  const pan = clamp((dog.x - hero.x) / 68, -0.52, 0.52)
  if (link) {
    const t = ctx.currentTime
    if (Math.abs(gain - link.lastGain) > 0.05) {
      link.amp.gain.setTargetAtTime(gain, t, 0.065)
      link.lastGain = gain
    }
    if (link.stereo && Math.abs(pan - link.lastPan) > 0.08) {
      link.stereo.pan.setTargetAtTime(pan, t, 0.065)
      link.lastPan = pan
    }
  }
  if (!linkArmed || gap > 6 || lifeTicks * step < 0.6) return
  linkArmed = false
  if (link || runTicks < nextLink || !activeAudio() || !mixLevels.effects) return
  nextLink = runTicks + Math.ceil(8.5 / step)
  sound('chain', gain, pan)
}
function sound(id, linkGain, pan) {
  if (screenId === 'game') {
    if (id === 'start') {
      linkAway = -1
      linkArmed = true
      if (!runTicks) {
        nextLink = 0
        linkStep = 0
      }
    }
    if (id === 'chain' && linkGain === undefined) return
    if (id === 'caught' || id === 'win' || id === 'start') clearSounds()
    if (['caught', 'win', 'start', 'blade', 'out', 'on', 'end', 'whistle'].includes(id)) syncAudio()
  }
  if (!effectBank || !activeAudio() || mixLevels.effects === 0) return
  let name = id,
    strength = 1
  if (screenId === 'cine') {
    if (currentShot()?.kind === 'farewell') strength = shotTime >= creditReply ? 0.48 : 0.85
    if (id === 'growl') name = currentShot()?.image === 'yungas' ? 'wild' : 'hound'
    if (id === 'chain') name = 'links'
  } else {
    if (id === 'chain') {
      name = ['hierro', 'arrastre', 'links', 'hierro', 'drag', 'arrastre'][linkStep++ % 6]
    }
    if (id === 'sugar') {
      if (eaten === count || ctx.currentTime - (voices.get('sugar')?.started ?? -1) < 0.054) return
      if (voices.has('warn') || voices.has('ready') || voices.has('growl') || voices.has('on'))
        strength = 0.41
      name = hiddenTicks ? 'crumb' : hunt ? 'bright' : 'sugar' + (eaten % 3)
    }
    if ((id === 'warn' && !hunt) || (id === 'growl' && (hunt || hiddenTicks))) return
    if (id === 'ready' && eaten === count) return
    if (id === 'blade' || id === 'out') {
      for (const k of ['growl', 'ready', 'warn', 'sugar', 'end', 'on', 'out', 'howl']) stopVoice(k)
    }
    if (id === 'blade') stopVoice('chain', 0.074)
    if (id === 'on') stopVoice('out')
    if (id === 'chain' || id === 'whistle') stopVoice('warn')
    if (id === 'warn' || id === 'whistle') stopVoice('sugar')
    if (id === 'growl' || id === 'blade' || id === 'warn' || id === 'whistle')
      duckScore(0.63, id === 'whistle' ? 0.83 : 0.39)
  }
  const span = clips[name]
  if (!span) return
  stopVoice(id)
  const t = ctx.currentTime
  const stereo = linkGain !== undefined && ctx.createStereoPanner ? ctx.createStereoPanner() : null
  if (stereo) {
    stereo.pan.value = pan
    stereo.connect(mixNodes.effects)
  }
  const v = startClip(
    effectBank,
    linkGain ?? strength * (amplitude[name] ?? amplitude[id] ?? 1),
    stereo || mixNodes.effects
  )
  if (linkGain !== undefined) {
    v.lastGain = linkGain
    v.lastPan = pan
    v.stereo = stereo
    v.src.playbackRate.value = [0.9, 0.93, 1, 0.87][linkStep % 4]
  }
  v.started = t
  voices.set(id, v)
  const done = v.src.onended
  v.src.onended = () => {
    if (voices.get(id) === v) voices.delete(id)
    stereo?.disconnect()
    done()
  }
  v.src.start(t, span[0] / 32000, span[1] / 32000)
}
function showAudio() {
  $('mixUnmute').hidden = soundOn
  for (const id of ['music', 'score']) {
    const b = $(id)
    if (!b) continue
    b.title = (musicOn ? 'Silenciar música' : 'Activar música') + ' (T)'
    b.setAttribute('aria-pressed', String(musicOn))
    if (id === 'score') b.lastElementChild.textContent = musicOn ? 'Silenciar música' : 'Activar música'
  }
  updateVolume()
}
function toggleMusic() {
  musicOn = !musicOn
  try {
    localStorage.setItem(musicKey, musicOn ? 'on' : 'off')
  } catch {}
  if (musicOn) enableSound()
  showAudio()
  syncAudio()
}
function mute() {
  soundOn = !soundOn
  persist((save) => {
    save.silent = !soundOn
  })
  if (screenId === 'front') updateProgress()
  if (soundOn) enableSound()
  showAudio()
  syncAudio()
}
function loseAudio() {
  away = true
  blurGame()
  syncAudio()
}
function focusAudio() {
  if (document.hidden) return
  away = false
  last = performance.now()
  syncAudio()
}
window.addEventListener('blur', loseAudio)
window.addEventListener('focus', focusAudio)
window.addEventListener('pagehide', loseAudio)
window.addEventListener('pageshow', focusAudio)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    loseAudio()
    saveBest()
  } else focusAudio()
})
