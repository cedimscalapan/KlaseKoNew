import {attachQuiz,linkedBook,grade} from '../src/lib/teacher.js'
import assert from 'node:assert/strict'
const g={id:'c',names:['Test1','Test2']}
const q={id:'q',cid:g.id,key:'ABC',name:'Math',rows:{0:'ABB'}}
const copy=attachQuiz(g,q,2,1,0,0)
assert.equal(g.tools,undefined)
assert.equal(linkedBook(copy,q),'2-1')
assert.throws(()=>attachQuiz(copy,q,1,1,0,0))
assert.throws(()=>attachQuiz(g,{...q,cid:'other'},1,1,0,0))
const book=copy.tools.books['2-1']
book.weights=[100,0,0]
assert.equal(grade(book,[q],0).value,66.67)
assert.equal(grade(book,[q],1).value,null)
q.rows[1]='ABC'
assert.equal(grade(book,[q],1).value,100)
q.rows[0]='---'
assert.equal(grade(book,[q],0).value,0)
console.log('PASS grade linking, edits, missing scores, duplicate and class safeguards')
