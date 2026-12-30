'use strict'

const prefKey = 'tuquito.historia.v1'
const recordKey = 'tuquito.eterna.record'

function chapterScores(wins) {
  const scores = levels.map(() => 0)
  if (!Array.isArray(wins)) return scores
  // Solo se completan capítulos consecutivos, con todos los terrones y de cero a tres facones.
  for (const [i, level] of levels.entries()) {
    const score = wins[i]
    if (!Number.isSafeInteger(score)) break
    const blades = (score - sugarCount(level) * sugarPoints) / bladePoints
    if (!Number.isInteger(blades) || blades < 0 || blades > level.shrines.length) break
    scores[i] = score
  }
  return scores
}

function normalizeSave(record) {
  const wins = chapterScores(record?.wins)
  const next = wins.indexOf(0)
  return {
    wins,
    pending: next > 0 && record?.pending === next ? next : 0,
    silent: record?.silent === true,
    epilogue: next === -1 && record?.epilogue === true,
  }
}

function readSave() {
  let raw
  try {
    raw = localStorage.getItem(prefKey)
  } catch {
    return null
  }
  let record
  try {
    record = JSON.parse(raw)
  } catch {}
  return normalizeSave(record)
}

const initialSave = readSave()
let canSave = initialSave !== null
const memory = initialSave ?? normalizeSave()
const completed = (save = memory) => {
  const n = save.wins.indexOf(0)
  return n < 0 ? levels.length : n
}
const finished = () => completed() === levels.length
const rankTotal = () => memory.wins.reduce((sum, n) => sum + n, 0)

function mergeProgress(latest) {
  const ahead = completed(latest) - completed()
  if (ahead > 0 || (ahead === 0 && canSave)) {
    memory.pending = latest.pending
    memory.epilogue = latest.epilogue
  }
  if (canSave) memory.silent = latest.silent
  for (const [i, v] of latest.wins.entries()) memory.wins[i] = Math.max(v, memory.wins[i])
}

function persist(change) {
  // Otra pestaña puede haber avanzado, visto el final o cambiado el sonido.
  const latest = readSave()
  if (latest) mergeProgress(latest)
  change(memory)
  if (!latest) {
    canSave = false
    return storageWarning()
  }
  try {
    localStorage.setItem(prefKey, JSON.stringify(memory))
    canSave = true
  } catch {
    canSave = false
    storageWarning()
  }
}

function saveChapter(chapter, score) {
  if (chapter > completed()) return
  persist((save) => {
    if (chapter === completed(save) && chapter < levels.length - 1) save.pending = chapter + 1
    save.wins[chapter] = Math.max(save.wins[chapter], score)
    if (chapter === levels.length - 1) save.epilogue = true
  })
}

function readBest() {
  try {
    const value = Number(localStorage.getItem(recordKey))
    if (Number.isSafeInteger(value) && value >= 0) return value
  } catch {
    return null
  }
  return 0
}
let bestScore = readBest() ?? 0,
  storedScore = bestScore

function saveBest() {
  if (bestScore <= storedScore) return
  const latest = readBest()
  if (latest === null) return storageWarning()
  try {
    bestScore = Math.max(latest, bestScore)
    localStorage.setItem(recordKey, String(bestScore))
    storedScore = bestScore
  } catch {
    storageWarning()
  }
}
