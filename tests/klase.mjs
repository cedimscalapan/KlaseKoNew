import assert from 'node:assert/strict'
import {grade} from '../src/lib/teacher.js'
import {convert,letter,presets} from '../src/lib/klase.js'
import {stats} from '../src/lib/core.js'
assert.equal(presets.length,14)
for(const p of presets)assert.equal(p.weights.reduce((a,b)=>a+b),100)
for(const [x,y] of [[0,60],[69.99,74],[70,75],[99.5,100],[100,100]])assert.equal(convert(x,'table2026'),y)
assert.equal(convert(60,'do8'),75)
assert.equal(letter(75),'C')
const b={weights:[0,0,100],split:true,entries:[10,0,5].map((score,slot)=>({group:2,slot,max:10,scores:{0:score}}))}
assert.equal(grade(b,[],0).value,50)
assert.equal(grade(b,[],1).value,null)
assert.equal(stats({key:'A',tags:['M'],rows:{0:'A'}}).items[0].index,null)
console.log('KlaseKo grading and incomplete records PASS')
