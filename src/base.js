'use strict'

const icons = {
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 4v3"/>',
  loop: '<path d="M12 12C8 6 7.5 7 5.5 7a5 5 0 0 0 0 10C10 17 14 7 18.5 7a5 5 0 1 1 0 10C16.5 17 16 18 12 12Z"/>',
  album: '<path d="M12 6Q6 3 2 5v14q4-2 10 1 6-3 10-1V5q-4-2-10 1v14"/>',
  expand: '<path d="M4 10V4h6m4 0h6v6m0 4v6h-6M4 14v6h6"/>',
  shrink: '<path d="M10 4v6H4m10-6v6h6m0 4h-6v6M4 14h6v6"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 2.8q-1 .4-1 2.2m0 2.5v.15"/>',
  back: '<path d="M10 6l-6 6 6 6m-5-6h15"/>',
  menu: '<path d="M3 10l9-7 9 7M5 9v11h5v-6h4v6h5V9"/>',
  retry: '<path d="M4 4v6h6M4 10a8 8 0 1 1 1 7"/>',
  go: '<path fill="currentColor" stroke="none" d="M6.3 3.8q0-2 1.7-1l13 8.3q1.4 1.1 0 2L8 21.3q-1.7 1-1.7-1Z"/>',
  skip: '<path d="m5 5 8 7-8 7zm13 0v14"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  pause: '<path d="M8 5v14M16 5v14" stroke-width="3.4"/>',
  on: '<path d="M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q7 7 0 14"/>',
  off: '<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6"/>',
  check: '<path d="m4 13 5 5L20 6" stroke-width="2.7"/>',
  star: '<path d="M12 1Q12 11 22 12 12 13 12 23 12 13 2 12 12 11 12 1" fill="currentColor" stroke="none"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19m0-14-1.4 1.4M6.4 17.6 5 19"/>',
}
const symbol = (n) => '<svg viewBox="0 0 24 24" aria-hidden="true">' + icons[n] + '</svg>'
const $ = (id) => document.getElementById(id)
const canvas = $('field'),
  g = canvas.getContext('2d', { alpha: false }),
  W = 1672,
  H = 941,
  PI = Math.PI,
  TAU = PI * 2
const art = {},
  sq = (x) => x * x,
  dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y),
  clamp = (x, a, b) => Math.max(a, Math.min(b, x))

const cols = 33,
  rows = 17,
  total = cols * rows,
  clockRate = 4000 / 33,
  step = 1 / clockRate,
  limit = Math.round(4 * clockRate),
  nightTime = Math.round(1.5 * clockRate),
  maxCharge = 6
const sugarPoints = 10,
  bladePoints = 50
// No hay terrón en la salida, en las dos posiciones iniciales ni en los facones.
const sugarCount = (level) => level.tiles.length - level.shrines.length - 3
const cell = (x, y) => x + y * cols,
  X = (n) => n % cols,
  Y = (n) => Math.floor(n / cols)
const dx = [1, 0, -1, 0],
  dy = [0, 1, 0, -1],
  directions = [0, 1, 2, 3],
  back = (d) => (d + 2) % 4
