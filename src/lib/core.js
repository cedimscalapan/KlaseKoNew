import {bits,bx,layout} from './grid.js'

function stats(q){
 const ids=Object.keys(q.rows), hits=Array(q.key.length).fill(0), groups=new Map()
 const scores=ids.map(id=>[...q.key].reduce((s,k,i)=>{if(k===q.rows[id][i]){hits[i]++;return s+1}return s},0))
 q.tags.forEach((t,i)=>{if(!groups.has(t))groups.set(t,[]);groups.get(t).push(i)})
 const pct=(id,ii)=>100*ii.filter(i=>q.rows[id][i]===q.key[i]).length/ii.length
 const n=ids.length, mean=n?scores.reduce((a,b)=>a+b,0)/n:0
 const sorted=scores.slice().sort((a,b)=>a-b)
 const ranked=ids.map((id,i)=>({id,score:scores[i]})).sort((a,b)=>b.score-a.score)
 const count=Math.round(n*.27)
 const items=hits.map((hit,i)=>{
 const difficulty=n?hit/n:null
 if(n<10||ranked[count-1].score===ranked[count].score||ranked[n-count].score===ranked[n-count-1].score)return {difficulty,index:null,action:'Review'}
 const right=group=>group.filter(({id})=>q.rows[id][i]===q.key[i]).length
 const index=(right(ranked.slice(0,count))-right(ranked.slice(-count)))/count
 return {difficulty,index,action:index<0?'Reject':index<.3||difficulty<.2||difficulty>.8?'Revise':'Retain'}
 })
 return {items,n,ids,hits,scores,mean,mps:100*mean/hits.length,median:n?(sorted[Math.floor(n/2)]+sorted[Math.floor((n-1)/2)])/2:0,sd:n?Math.sqrt(scores.reduce((a,b)=>a+(b-mean)**2,0)/n):0,
 groups:[...groups].map(([tag,ii])=>({tag,ii,rate:n?ids.reduce((s,id)=>s+pct(id,ii),0)/n:0,review:ids.filter(id=>pct(id,ii)<q.target)}))}
}
// Sheet coordinates are relative to the four corner marks.
function detect({w,h,data,n,code}){
 const dark=(x,y)=>data[Math.round(y)*w+Math.round(x)]<125
 function mark(right,bottom){
 let best=0,point=null
 const l=right?Math.floor(.66*w):0,t=bottom?Math.floor(.66*h):0
 for(let y=t;y<Math.min(h,t+.34*h);y++){
 for(let x=l;x<Math.min(w,l+.34*w);x++){
 if(!dark(x,y))continue
 const a=x;while(x<w&&dark(x,y))x++
 const d=x-a;if(d<w*.029||d>w*.085)continue
 const cx=Math.floor((x+a)/2);let lo=y,hi=y
 while(lo>0&&dark(cx,lo-1))lo--
 while(hi<h-1&&dark(cx,hi+1))hi++
 if(hi-lo<.7*d||hi-lo>1.35*d)continue
 const cy=(lo+hi)/2
 let solid=0
 for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++)solid+=+dark(cx+u*d*.21,cy+v*d*.21)
 const score=d/(1+5*(Math.abs(cx/w-(right?1:0))+Math.abs(cy/h-(bottom?1:0))))
 if(solid===25&&score>best){point=[cx,cy];best=score}
 }}
 if(!point)throw Error('markers')
 return point
 }
 const [a,b,c,d]=[mark(false,false),mark(true,false),mark(false,true),mark(true,true)]
 if(b[0]-a[0]<w*.42||c[1]-a[1]<h*.42)throw Error()
// Projective correction from the four marker centers
 const dx=b[0]-d[0],ex=c[0]-d[0],dy=b[1]-d[1],ey=c[1]-d[1],det=dx*ey-ex*dy
 const sx=a[0]-b[0]-c[0]+d[0],sy=a[1]-b[1]-c[1]+d[1]
 const g=(sx*ey-ex*sy)/det,k=(dx*sy-sx*dy)/det
 const span=b[0]-a[0],height=c[1]-a[1]
 if(!Number.isFinite(g+k)||span<420||Math.abs(g)>.22||Math.abs(k)>.22||Math.abs(a[1]-b[1])>span*.18||Math.abs(height/span-1.25)>.27)throw Error('angle')
 function sample(x,y){
 const u=x/1000,v=y/1250,z=1+g*u+k*v
 const coord=i=>Math.round((a[i]*(1-u-v)+b[i]*u*(1+g)+c[i]*v*(1+k))/z)
 return data[coord(1)*w+coord(0)]
 }
 function mean(x,y,r){
 let sum=0
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)sum+=sample(x+i*r/2,y+j*r/2)
 return sum/25
 }
 const white=mean(500,53,6),black=mean(0,0,10)
 if(white<130||white-black<95)throw Error('light')
 const values=[...bits(code)].map((_,i)=>(white-mean(bx(i),25,4))/(white-black))
 if(values.some(x=>!Number.isFinite(x)||x>.2&&x<.75))throw Error('blur')
 if(values.map(x=>x>.5?'1':'0').join('')!==bits(code))throw Error('version')
 const l=layout(n),flags=[]
 let answer=''
 for(let i=0;i<n;i++){
 const f=[0,1,2,3].map(j=>{
 const x=l.x(i,j),y=l.y(i),ref=[sample(x-21,y-21),sample(x+21,y-21),sample(x-21,y+21),sample(x+21,y+21)].sort((a,b)=>a-b)[2]
 if(!Number.isFinite(ref)||ref<120||ref-black<85)return NaN
 return (ref-mean(x,y,l.r*.46))/(ref-black)
 })
 const top=Math.max(...f)
 const flag=!Number.isFinite(top)?'light':f.filter(v=>v>.42).length>1?'multiple':top<.10?'blank':top<.65||f.filter(v=>v>.15).length!==1?'uncertain':''
 flags.push(flag);answer+=flag?'?':'ABCD'[f.indexOf(top)]
 }
 return {answer,flags}
}
export {stats,detect}
