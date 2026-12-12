import { deflateSync } from 'node:zlib'
import { writeFileSync } from 'node:fs'

function crc32(buf) {
  let c = ~0
  for (const byte of buf) {
    c ^= byte
    for (let i = 0; i < 8; i++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1))
  }
  return ~c >>> 0
}

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type), data])
  const out = Buffer.alloc(8 + body.length + 4)
  out.writeUInt32BE(data.length, 0)
  body.copy(out, 4)
  out.writeUInt32BE(crc32(body), 8 + body.length)
  return out
}

function png(size) {
  const raw = Buffer.alloc((size * 4 + 1) * size)
  const teal = [47, 122, 114]
  const cream = [243, 235, 221]
  const radius = size * 0.22
  const cx = size / 2
  const cy = size / 2
  const ring = size * 0.27
  const stroke = size * 0.055
  const dot = size * 0.045
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0
    for (let x = 0; x < size; x++) {
      const dx = Math.abs(x + 0.5 - cx)
      const dy = Math.abs(y + 0.5 - cy)
      const box = Math.max(dx, dy)
      const corner = Math.hypot(Math.max(0, dx - (cx - radius)), Math.max(0, dy - (cy - radius)))
      const inside = box <= cx - radius || corner <= radius
      const dist = Math.hypot(x + 0.5 - cx, y + 0.5 - cy)
      const onRing = Math.abs(dist - ring) <= stroke / 2
      const onDot = dist <= dot
      const color = !inside ? [0, 0, 0, 0] : onRing || onDot ? [...cream, 255] : [...teal, 255]
      const i = y * (size * 4 + 1) + 1 + x * 4
      raw[i] = color[0]
      raw[i + 1] = color[1]
      raw[i + 2] = color[2]
      raw[i + 3] = color[3]
    }
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8
  ihdr[9] = 6
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

writeFileSync(new URL('../public/icon-192.png', import.meta.url), png(192))
writeFileSync(new URL('../public/icon-512.png', import.meta.url), png(512))
