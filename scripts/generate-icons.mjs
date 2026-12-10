/**
 * Generates the PWA icons as real PNG files with no image libraries.
 * Run with: node scripts/generate-icons.mjs
 *
 * The artwork follows the Dayora mark: a soft lavender-to-violet gradient,
 * a white sun and a gentle horizon line.
 */
import { deflateSync } from 'node:zlib'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const outDir = resolve(here, '..', 'public', 'icons')

const CRC_TABLE = (() => {
  const table = new Uint32Array(256)
  for (let n = 0; n < 256; n += 1) {
    let c = n
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    table[n] = c >>> 0
  }
  return table
})()

function crc32(buffer) {
  let crc = 0xffffffff
  for (const byte of buffer) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8)
  return (crc ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii')
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length, 0)
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0)
  return Buffer.concat([length, typeBuf, data, crc])
}

function encodePNG(width, height, rgba) {
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 6 // colour type: RGBA
  ihdr[10] = 0
  ihdr[11] = 0
  ihdr[12] = 0

  const stride = width * 4
  const raw = Buffer.alloc((stride + 1) * height)
  for (let y = 0; y < height; y += 1) {
    raw[y * (stride + 1)] = 0
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, y * stride + stride)
  }

  return Buffer.concat([
    signature,
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

const START = [185, 162, 255]
const END = [96, 64, 201]

function mix(a, b, t) {
  return a.map((value, index) => Math.round(value + (b[index] - value) * t))
}

function blend(target, offset, color, alpha) {
  if (alpha <= 0) return
  const a = Math.min(1, alpha)
  for (let i = 0; i < 3; i += 1) {
    target[offset + i] = Math.round(target[offset + i] * (1 - a) + color[i] * a)
  }
  target[offset + 3] = Math.max(target[offset + 3], Math.round(255 * a))
}

/** Distance-based soft edge so shapes do not look jagged. */
function coverage(distance, edge, width = 1.4) {
  return Math.min(1, Math.max(0, (width - (distance - edge)) / width))
}

function drawIcon(size, { maskable = false } = {}) {
  const buffer = Buffer.alloc(size * size * 4)
  const radius = size * 0.225
  const markScale = maskable ? 0.76 : 1
  const span = size * markScale

  const sunCx = size / 2
  const sunCy = size / 2 - span * 0.1
  const sunR = span * 0.135
  const arcHalf = span * 0.017
  const arcY = (x) => {
    const t = Math.min(1, Math.abs((x - 0.5) / 0.3))
    return 0.62 - 0.07 * Math.cos((t * Math.PI) / 2)
  }

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const offset = (y * size + x) * 4
      const nx = x / size
      const ny = y / size

      // Rounded-square clip for "any" icons. Maskable icons stay full-bleed so
      // the operating system can crop them safely.
      let inside = true
      if (!maskable) {
        const cx = Math.min(Math.max(x, radius), size - radius)
        const cy = Math.min(Math.max(y, radius), size - radius)
        inside = Math.hypot(x - cx, y - cy) <= radius + 0.5
      }

      if (!inside) {
        buffer[offset + 3] = 0
        continue
      }

      const t = Math.min(1, (nx + ny) / 2)
      const [r, g, b] = mix(START, END, t)
      buffer[offset] = r
      buffer[offset + 1] = g
      buffer[offset + 2] = b
      buffer[offset + 3] = 255

      // The sun
      const sunDistance = Math.hypot(x - sunCx, y - sunCy)
      blend(buffer, offset, [255, 255, 255], 0.96 * coverage(sunDistance, sunR))

      // The horizon arc
      const arcCenterY = (arcY(nx) * (size / 2) + size / 2 - span * 0.02)
      const arcDistance = Math.abs(y - arcCenterY)
      if (nx > 0.2 && nx < 0.8) {
        blend(buffer, offset, [255, 255, 255], 0.7 * coverage(arcDistance, arcHalf))
      }

      // A quiet second line below
      const secondY = size / 2 + span * 0.115
      if (nx > 0.36 && nx < 0.64) {
        blend(buffer, offset, [255, 255, 255], 0.32 * coverage(Math.abs(y - secondY), arcHalf * 0.8))
      }
    }
  }

  return encodePNG(size, size, buffer)
}

mkdirSync(outDir, { recursive: true })

const outputs = [
  ['icon-192.png', 192, { maskable: false }],
  ['icon-512.png', 512, { maskable: false }],
  ['icon-maskable-512.png', 512, { maskable: true }],
  ['apple-touch-icon.png', 180, { maskable: true }],
]

for (const [file, size, options] of outputs) {
  writeFileSync(resolve(outDir, file), drawIcon(size, options))
  process.stdout.write(`generated public/icons/${file}\n`)
}
