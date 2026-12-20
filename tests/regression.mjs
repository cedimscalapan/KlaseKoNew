import {stats,detect} from '../src/lib/core.js'
import {bits,bx,layout,stamp} from '../src/lib/grid.js'
import {derive,seal,unseal,b64,rand} from '../src/lib/vault.js'
import assert from 'node:assert/strict'
const q={key:'ABCD',rows:{0:'ABCD',2:'A-C-'},tags:['F','F','D','D'],target:75}
const s=stats(q)
assert.deepEqual(s.ids,['0','2'])
assert.deepEqual(s.scores,[4,2])
assert.deepEqual(s.hits,[2,1,2,1])
assert.equal(s.mps,75);assert.equal(s.median,3);assert.equal(s.sd,1)
assert.deepEqual(s.groups[1].review,['2'])
assert.equal(stats({...q,rows:{}}).n,0)
const salt=b64(rand(16)),key=await derive('dummy phrase',salt)
const data={classes:[],quizzes:[q]},encrypted=await seal(data,key,salt)
assert.deepEqual((await unseal(encrypted,'dummy phrase')).data,data)
await assert.rejects(unseal(encrypted,'incorrect'))
await assert.rejects(unseal({...encrypted,iv:b64(rand(12))},'dummy phrase'))
console.log('Scoring, blank, missing row, skills, empty class, backup, wrong password, tamper PASS')
function render(n,white,theta){
 const w=1300,h=1650,data=new Uint8Array(w*h).fill(white),code=stamp({id:'T1',key:'A'.repeat(n)}),l=layout(n)
 function draw(x,y,r,val=20,round=false){
 let cx=Math.round(650+(x-500)*Math.cos(theta)-(y-625)*Math.sin(theta)),cy=Math.round(825+(x-500)*Math.sin(theta)+(y-625)*Math.cos(theta))
 for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(!round||i*i+j*j<=r*r)data[(cy+j)*w+cx+i]=val
 }
 for(const x of [0,1000])for(const y of [0,1250])draw(x,y,28)
 ;[...bits(code)].forEach((v,i)=>{if(v==='1')draw(bx(i),25,9)})
 for(let i=0;i<n;i++){
 for(let j=0;j<4;j++){draw(l.x(i,j),l.y(i),l.r,30,true);draw(l.x(i,j),l.y(i),l.r-2,white,true)}
 if(i!==0)draw(l.x(i,i%4),l.y(i),l.r-2,i===2?Math.floor(white*.68):15,true)
 if(i===1)draw(l.x(i,2),l.y(i),l.r-2,15,true)
 }
 return {data,w,h,n,code}
}
let total=0,flags=0
for(const n of [10,20,50,100])for(const light of [255,165])for(const angle of [-.08,0,.08]){
 const image=render(n,light,angle)
 const result=detect(image)
 assert.equal(result.answer,'???'+'ABCD'.repeat(25).slice(3,n))
 assert.deepEqual(result.flags.slice(0,3),['blank','multiple','uncertain'])
 assert.throws(()=>detect({...image,code:'abababab'}))
 total+=n-3;flags+=3
}
assert.throws(()=>detect(render(10,90,0)))
console.log({total,flags,sheets:24})
