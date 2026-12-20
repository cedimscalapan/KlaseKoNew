import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const read = name => readFileSync('build/' + name, 'utf8')
const manifest = JSON.parse(read('manifest.webmanifest'))
const worker = read('service-worker.js')
assert.equal(manifest.display, 'standalone')
for (const size of [180,192,512]) {
  const file = 'icon-' + size + '.png'
  const png = readFileSync('build/' + file)
  assert.equal(png.readUInt32BE(16), size)
  assert.equal(png.readUInt32BE(20), size)
  assert(worker.includes(file), file + ' missing from offline cache')
  if (size === 180) assert(read('index.html').includes(file))
  else assert(manifest.icons.some(i => i.src === '/' + file && i.sizes === size+'x'+size))
}
assert(!worker.includes('__OMR_ASSETS__'))
console.log('Install icons and offline asset references PASS')
