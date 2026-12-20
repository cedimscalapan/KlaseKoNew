export function layout(n){
 const cols=Math.ceil(n/25),rows=Math.ceil(n/cols),w=1000/cols
 return {cols,rows,r:cols>=3?17:21,x:(i,j)=>Math.floor(i/rows)*w+w*(.30+.19*j),y:i=>130+(i%rows)*Math.min(91,1080/Math.max(1,rows-1))}
}
export function stamp(q){
 let h=2166136261
 for(const c of JSON.stringify([q.id,q.version||1,q.key,q.items||[]]))h=Math.imul(h^c.charCodeAt(0),16777619)
 return (h>>>0).toString(16).padStart(8,'0')
}
export const bits=code=>'101'+[...code].map(c=>parseInt(c,16).toString(2).padStart(4,'0')).join('')+'001'
export const bx=i=>56+24*i
