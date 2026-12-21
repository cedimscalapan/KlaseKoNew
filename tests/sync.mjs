import assert from 'node:assert/strict'
import {mergeRecords} from '../src/lib/sync.js'
const b={classes:[{id:'c',name:'Math',names:['A','B']}],quizzes:[{cid:'c',id:'q',name:'Test',key:'A',rows:{0:'A',1:'A'}}]}
const l=structuredClone(b),r=structuredClone(b)
l.quizzes[0].rows[0]='B'
r.quizzes[0].rows[1]='D'
assert.deepEqual(mergeRecords(b,l,r).data.quizzes[0].rows,{0:'B',1:'D'})
r.quizzes[0].rows[0]='C'
assert.equal(mergeRecords(b,l,r).conflicts.length,1)
assert.deepEqual(mergeRecords(b,l,r,'remote').data,r)
assert.deepEqual(mergeRecords(b,l,r,'local').data.quizzes[0].rows,{0:'B',1:'D'})
r.classes[0].names.reverse()
assert.equal(mergeRecords(b,l,r).conflicts[0].path,'Math')
assert.deepEqual(mergeRecords(b,l,r,'local').data,l)
assert.deepEqual(mergeRecords(b,l,{classes:[],quizzes:[]},'remote').data,{classes:[],quizzes:[]})
console.log('PASS score merge, conflict, roster changes, deletion')
