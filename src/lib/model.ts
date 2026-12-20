import {validateForms} from './forms/register.js'
import {good} from './exam'
export type Group={tools?:any,forms?:Record<string,string>,id:string,name:string,names:string[]}
export type Item={text:string,choices:string[],skill:string,key:string}
export type Quiz={items?:Item[],version?:number,id:string,cid:string,name:string,key:string,tags:string[],target:number,rows:Record<string,string>,parent?:string,plan?:string}
export type Store={classes:Group[],quizzes:Quiz[]}
export const blank=():Store=>({classes:[],quizzes:[]})
export function samples():Store{
 const classes=['6 • Rizal','6 • Mabini','5 • Bonifacio'].map((name,i)=>({id:String(i),name,names:Array.from({length:[32,28,30][i]},(_,j)=>'P-'+String(j+1).padStart(2,'0'))}))
 const quizzes=['Fractions & decimals','Parts of speech','The solar system','Reading comprehension'].map((name,i)=>{
 const key='ABCDABCDAB',cid=String(i%3),rows={}
 for(let j=0;j<[24,28,18,32][i];j++)rows[j]=[...key].map((v,k)=>(j*7+k*3+i)%13<(i+2)?'-':v).join('')
 return {id:String(i),name,key,cid,rows,tags:Array(5).fill(['Fractions','Verbs','Planets','Main idea'][i]).concat(Array(5).fill(['Decimals','Nouns','Orbits','Details'][i])),target:75}
 })
 return {classes,quizzes}
}
export function tags(raw:string,n:number){
 const a=Array(n).fill('')
 for(const l of raw.split('\n').filter(x=>x.trim())){
 const [label,list,...rest]=l.split(':')
 if(!label.trim()||!list||rest.length)throw Error()
 for(const v of list.split(',')){
 if(!/^\d+(-\d+)?$/.test(v.trim()))throw Error()
 const [s,e=s]=v.trim().split('-').map(Number)
 if(s<1||e>n||s>e)throw Error()
 for(let i=s-1;i<e;i++){if(a[i])throw Error();a[i]=label.trim()}
 }}
 return a.map(x=>x||'—')
}
export function validate(d:Store){
 if(!d.classes.every(c=>validateForms(c.forms)&&typeof c.name==='string'&&Array.isArray(c.names)&&c.names.every(x=>typeof x==='string'))||!d.quizzes.every(q=>d.classes.some(c=>c.id===q.cid)&&/^[A-D]{1,100}$/.test(q.key)&&q.tags.length===q.key.length&&Object.values(q.rows).every(x=>x.length===q.key.length&&/^[A-D-]+$/.test(x))))throw Error()
 for(const g of d.classes){
 const x=g.tools
 if(x&&(!Array.isArray(x.notes)||!Array.isArray(x.readings)||!Array.isArray(x.order)||![1,2,3,4].includes(x.periods)||![2,3,4,5,6,7,8].includes(x.columns)||!x.books||typeof x.books!=='object'||x.order.some(i=>!Number.isInteger(i)||i<0||i>=g.names.length)||new Set(x.order).size!==x.order.length))throw Error()
 }
 if(new Set(d.classes.map(c=>c.id)).size!==d.classes.length||new Set(d.quizzes.map(q=>q.id)).size!==d.quizzes.length)throw Error()
 for(const q of d.quizzes){
 const c=d.classes.find(c=>c.id===q.cid)!
 if(typeof q.name!=='string'||typeof q.id!=='string'||!Number.isInteger(q.target)||q.target<1||q.target>100||!q.tags.every(t=>typeof t==='string')||Object.keys(q.rows).some(id=>!/^([1-9]\d*|0)$/.test(id)||Number(id)>=c.names.length))throw Error()
 if(q.items&&(!Array.isArray(q.items)||q.items.length&&(q.items.length!==q.key.length||q.items.some((it,i)=>!good(it)||it.key!==q.key[i]||it.skill!==q.tags[i]))))throw Error()
 }
 return d
}
export function download(name:string,body:Blob|string){
 const a=document.createElement('a');a.href=URL.createObjectURL(typeof body==='string'?new Blob([body]):body);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
