import {splitExam} from './klase.js'
import {stamp} from './grid.js'
export function token(q,g,i){
 // Pin to quiz, version, class and learner without putting an LRN or name in the QR.
 return 'TK1:'+stamp(q)+':'+stamp({id:g.id,key:g.names[i],version:i+1})
}
export function recognize(q,g,payload){
 if(!payload)return -1
 const match=g.names.flatMap((_,i)=>token(q,g,i)===payload?[i]:[])
 if(match.length!==1)throw Error('identity')
 return match[0]
}
export function parseExam(input){
 const text=input.replace(/\r/g,'').replace(/[ \t]+/g,' ').trim()
 const parts=text.split(/(?:^|\n)\s*(?:answer key|susi sa pagwawasto)\s*:?\s*/i)
 const answers={}
 for(const m of (parts[1]||'').matchAll(/(\d+)\s*[.):-]?\s*([a-d])\b/gi))answers[+m[1]]=m[2].toUpperCase()
 const compact=(parts[1]||'').replace(/[\s,]/g,'').toUpperCase()
 const found=[...parts[0].matchAll(/(?:^|\n)\s*(\d+)[.)]\s+([\s\S]*?)(?=\n\s*\d+[.)]\s+|$)/g)]
 if(!found.length||found.length>100)throw Error('format')
 return found.map((m,i)=>{
 const chunks=m[2].split(/(?:^|\s)([A-D])[.)]\s+/g)
 if(+m[1]!==i+1||chunks.length!==9||[1,3,5,7].map(n=>chunks[n]).join('')!=='ABCD')throw Error('format')
 return {text:chunks[0].trim(),choices:[2,4,6,8].map(n=>chunks[n].trim()),skill:'',key:answers[i+1]||(/^[A-D]+$/.test(compact)?compact[i]:'')||''}
 })
}
export const blankBook=()=>({weights:[20,50,30],scale:"raw",split:false,entries:[]})
export function grade(book,quizzes,i){
 let missing=false,value=0
 const parts=book.weights.map((weight,k)=>{
 if(k===2&&book.split){
 const exam=splitExam(book,quizzes,i,grade)
 if(weight&&exam.pending)missing=true
 if(!exam.pending)value+=exam.pct*weight/100
 return exam
 }
 let max=0,raw=0,pending=false
 for(const e of book.entries.filter(x=>x.group===k)){
 const q=e.quiz?quizzes.find(x=>x.id===e.quiz):null
 const score=e.quiz?(q?.rows[i]?[...q.key].filter((x,j)=>x===q.rows[i][j]).length:null):e.scores[i]
 if(score==null||score===''){pending=true;continue}
 raw+=Number(score);max+=q?q.key.length:e.max
 }
 if(weight>0&&(!max||pending))missing=true
 if(max)value+=raw*weight/max
 return {max,raw,pending,pct:!max||pending?null:raw*100/max}
 })
 return {parts,value:missing?null:Math.round(value*100)/100}
}
export function validBook(book){
 return book.weights.length===3&&book.weights.every(x=>Number.isFinite(x)&&x>=0)&&Math.abs(book.weights.reduce((a,b)=>a+b,0)-100)<.00001&&book.entries.every(e=>e.title.trim()&&e.max>0&&Number.isFinite(e.max)&&Object.values(e.scores).every(x=>x==null||x===''||Number.isFinite(x)&&x>=0&&x<=e.max))
}
export function reading(words,errors,seconds){
 if(![words,errors,seconds].every(Number.isInteger)||words<1||errors<0||errors>words||seconds<1)return null
 return {wcpm:Math.round((words-errors)*60/seconds),accuracy:+((words-errors)*100/words).toFixed(1)}
}
export function shuffled(size){
 const a=Array.from({length:size},(_,i)=>i)
 for(let i=size-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
export const localDay=()=>{const d=new Date();return new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)}
export function tasks(groups){return groups.flatMap(g=>(g.tools?.notes||[]).filter(n=>n.kind==='calendar'&&!n.done).map(n=>({...n,className:g.name,classId:g.id}))).sort((a,b)=>a.date.localeCompare(b.date))}


export function linkedBook(group,quiz){
 return Object.keys(group.tools?.books??{}).find(k=>group.tools.books[k].entries.some(e=>e.quiz===quiz.id))
}
export function attachQuiz(group,quiz,subject,period,category,slot){
 if(quiz.cid!==group.id||linkedBook(group,quiz)||!Number.isInteger(subject)||subject<1||subject>20||
    !Number.isInteger(period)||period<1||period>(group.tools?.periods??3)||
    ![0,1,2].includes(category)||![0,1,2].includes(slot))throw Error('Invalid gradebook link')
 const copy=structuredClone(group)
 copy.tools??={notes:[],books:{},periods:3,readings:[],columns:4,order:[]}
 const book=copy.tools.books[subject+'-'+period]??=blankBook()
 book.entries.push({title:quiz.name,group:category,slot,max:quiz.key.length,quiz:quiz.id,scores:{}})
 if(!validBook(book))throw Error('Review weights')
 return copy
}
