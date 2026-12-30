import { readFileSync, readdirSync, mkdirSync, writeFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join, basename } from 'node:path'
import { Script } from 'node:vm'
import { createHash } from 'node:crypto'

const home = dirname(dirname(fileURLToPath(import.meta.url)))
const read = (path) => readFileSync(join(home, path))
const source = (path) => read(path).toString('utf8')
const files = (where, ext) =>
  readdirSync(join(home, where))
    .filter((name) => name.endsWith(ext))
    .sort()
const assets = 'assets/juego'
const bankPath = assets + '/banco.js'
const data = (file, type) => 'data:' + type + ';base64,' + read(file).toString('base64')
const mapFiles = {
  mapimg: 'mapas/canaveral',
  factory: 'mapas/ingenio',
  jungle: 'mapas/yungas',
  casa: 'mapas/casa',
  heroatlas: 'sprites/tuquito',
  dogsheet: 'sprites/familiar-lateral',
  dogv: 'sprites/familiar-vertical',
  bridge: 'interfaz/puente',
}
const pixelAccess = new Set(['mapimg', 'jungle', 'heroatlas'])
function readPCM(path) {
  const wav = read(path)
  if (wav.toString('ascii', 0, 4) !== 'RIFF' || wav.toString('ascii', 8, 12) !== 'WAVE')
    throw Error(path + ' debe ser WAV')
  let samples,
    formatOK = false
  for (let offset = 12; offset + 8 <= wav.length; ) {
    const id = wav.toString('ascii', offset, offset + 4)
    const n = wav.readUInt32LE(offset + 4)
    const start = offset + 8
    if (start + n > wav.length) throw Error(path + ' está incompleto')
    if (id === 'fmt ' && n >= 16) {
      formatOK =
        wav.readUInt16LE(start) === 1 &&
        wav.readUInt16LE(start + 2) === 1 &&
        wav.readUInt32LE(start + 4) === 32000 &&
        wav.readUInt16LE(start + 14) === 16
    }
    if (id === 'data') samples = wav.subarray(start, start + n)
    offset = start + n + (n & 1)
  }
  if (!formatOK || !samples?.length || samples.length % 2)
    throw Error(path + ' debe contener audio PCM de 16 bits mono a 32 kHz')
  return samples
}

function soundBank() {
  const clips = {},
    buffers = []
  let next = 0
  for (const name of files(assets + '/efectos', '.wav')) {
    const samples = readPCM(assets + '/efectos/' + name)
    clips[basename(name, '.wav')] = [next, samples.length / 2]
    buffers.push(samples)
    next += samples.length / 2
  }
  return {
    clips,
    effectPCM: Buffer.concat(buffers).toString('base64'),
    scoreMP3: read(assets + '/musica/tuquito.mp3').toString('base64'),
  }
}

function resources(embedAll, audio) {
  const IMG = {},
    FRAMES = {}
  const img = (path, inline) => {
    if (!existsSync(join(home, path))) throw Error('Falta ' + path)
    return inline ? data(path, 'image/webp') : path
  }
  for (const [key, name] of Object.entries(mapFiles))
    IMG[key] = img(assets + '/' + name + '.webp', embedAll || pixelAccess.has(key))
  for (const file of files(assets + '/escenas', '.webp'))
    FRAMES[basename(file, '.webp')] = img(assets + '/escenas/' + file, embedAll)
  return Object.entries({ IMG, FRAMES, ...audio })
    .map(([key, value]) => 'const ' + key + ' = ' + JSON.stringify(value) + ';\n')
    .join('')
}

function inlineHash(content) {
  // El navegador normaliza los saltos de línea antes de verificar el contenido.
  const hash = createHash('sha256').update(content.replace(/\r\n?/g, '\n')).digest('base64')
  return "'sha256-" + hash + "'"
}

function bundle(audio) {
  const html = source('index.html')
  const license = source('LICENSE').trim()
  const scripts = []
  const styles = []
  const result = html
    .replace(
      /<link rel="license" href="LICENSE"\s*\/?>/,
      () => '<script type="text/plain" id="license">\n' + license + '\n</script>'
    )
    .replace(
      /<link rel="icon" href="([^"]+)"\s*\/?>/,
      (_, file) => '<link rel="icon" href="' + data(file, 'image/svg+xml') + '">'
    )
    .replace(
      /<link rel="stylesheet" href="([^"]+)"\s*\/?>/g,
      (_, file) => {
        const css = '\n' + source(file)
        styles.push(css)
        return '<style>' + css + '</style>'
      }
    )
    .replace(/<script src="([^"]+)"><\/script>/g, (_, file) => {
      const js = '\n' + (file === bankPath ? resources(true, audio) : source(file))
      scripts.push(js)
      return '<script>' + js + '</script>'
    })
    .replace(/<meta\s+http-equiv="Content-Security-Policy"\s+content="[^"]+"\s*\/?>/, (meta) =>
      meta
        .replace("script-src 'self'", 'script-src ' + scripts.map(inlineHash).join(' '))
        .replace("style-src 'self'", 'style-src ' + styles.map(inlineHash).join(' '))
        .replace("img-src 'self' data:", 'img-src data:')
    )
  if (!result.includes("script-src 'sha256-") || !result.includes("style-src 'sha256-"))
    throw Error('Falta la política de recursos del HTML portátil')
  if (!license || !result.includes(license)) throw Error('Falta la licencia en el HTML portátil')
  if (!scripts.length || /<script[^>]+src=|<link[^>]+href="(?!data:)/.test(result))
    throw Error('Quedaron referencias externas en el HTML portátil')
  new Script(scripts.join('\n'), { filename: 'juego.js' })
  return result
}
const audio = soundBank()
const bank = resources(false, audio)
const check = process.argv.includes('--check')
const html = bundle(audio)
if (check) {
  if (!existsSync(join(home, bankPath)) || source(bankPath) !== bank)
    throw Error('Actualizá el banco con npm run build')
  console.log('Recursos listos y código válido')
} else {
  if (!existsSync(join(home, bankPath)) || source(bankPath) !== bank)
    writeFileSync(join(home, bankPath), bank)
  mkdirSync(join(home, 'dist'), { recursive: true })
  writeFileSync(join(home, 'dist', 'index.html'), html)
  console.log('Versión portátil lista en dist/index.html')
}
