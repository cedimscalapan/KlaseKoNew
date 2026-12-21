const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const object=x=>x&&typeof x==='object'&&!Array.isArray(x)
export function mergeRecords(base,local,remote,choice=''){
 const conflicts=[]
 function merge(b,l,r,path){
  if(equal(l,r)||equal(b,r))return l
  if(equal(b,l))return r
  if(object(l)&&object(r)&&(object(b)||b===undefined)){
   const out=[]
   for(const k of new Set([...Object.keys(l),...Object.keys(r)])){
    const value=merge(b?.[k],l[k],r[k],path+' / '+k)
    if(value!==undefined)out.push([k,value])
   }
   return Object.fromEntries(out)
  }
  conflicts.push({path,local:l,remote:r})
  return choice==='remote'?r:l
 }
 const data={classes:[],quizzes:[]}
 // Scores reference roster positions. Resolve roster/score races as a class unit.
 const block=new Set()
 const group=(x,id)=>({roster:x.classes.find(c=>c.id===id),quizzes:x.quizzes.filter(q=>q.cid===id)})
 for(const b of base.classes){
  const [B,L,R]=[base,local,remote].map(x=>group(x,b.id))
  if(equal(L,R)||equal(B,L)||equal(B,R))continue
  if(!equal(B.roster.names,L.roster?.names)||!equal(B.roster.names,R.roster?.names)){
   block.add(b.id)
   conflicts.push({path:b.name,local:L,remote:R})
   const chosen=choice==='remote'?R:L
   if(chosen.roster)data.classes.push(chosen.roster)
   data.quizzes.push(...chosen.quizzes)
  }
 }
 for(const field of ['classes','quizzes']){
  const [B,L,R]=[base,local,remote].map(x=>new Map(x[field].map(a=>[a.id,a])))
  for(const id of new Set([...L.keys(),...R.keys()])){
   const b=B.get(id),l=L.get(id),r=R.get(id)
   if(block.has(field==='classes'?id:(l||r).cid))continue
   const path=(l||r).name
   let result
   if(field==='quizzes'&&b&&l&&r&&(!equal(b.key,l.key)&&!equal(b.rows,r.rows)||!equal(b.key,r.key)&&!equal(b.rows,l.rows))&&!equal(l,r)){
    conflicts.push({path,local:l,remote:r})
    result=choice==='remote'?r:l
   }else result=merge(b,l,r,path)
   if(result)data[field].push(result)
  }
 }
 return {data,conflicts}
}
