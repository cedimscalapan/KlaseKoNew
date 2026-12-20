import assert from 'node:assert/strict'
import fs from 'node:fs'
import JSZip from 'jszip'
import {workbook} from '../src/lib/excel.js'
const read=p=>fs.readFileSync(p,'utf8')
const archive=await JSZip.loadAsync(await workbook([['Code','Score'],['A01',5]]).arrayBuffer())
assert.match(await archive.file('xl/workbook.xml').async('string'),/sheet name="KlaseKo"/)
const m=JSON.parse(read('build/manifest.webmanifest'))
assert.equal(m.theme_color,'#063f42')
assert.equal(m.background_color,'#faf8f3')
assert(m.icons.some(i=>i.purpose==='maskable'&&i.sizes==='512x512'))
for(const f of ['klaseko.svg','kk-print.svg','kk-reverse.svg','kk-symbol.svg','icon.svg','PlusJakartaSans.ttf']){
 assert.deepEqual(fs.readFileSync('build/'+f),fs.readFileSync('static/'+f))
 assert(read('build/service-worker.js').includes(f),f)
}
assert(!read('src/lib/Sheet.svelte').includes('Tsekna'))
assert(read('src/routes/+page.svelte').includes('.klaseko,.tsekna'))
console.log('PASS KlaseKo workbook, brand assets, offline cache, manifest and legacy restore filter')
