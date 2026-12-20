import type {Item} from './model'
export function good(a:Item){
 return typeof a?.text==='string'&&a.text.trim()&&typeof a.skill==='string'&&a.skill.trim()&&!/[:\r\n]/.test(a.skill)&&typeof a.key==='string'&&/^[ABCD]$/.test(a.key)&&Array.isArray(a.choices)&&[2,4].includes(a.choices.length)&&"ABCD".indexOf(a.key)<a.choices.length&&a.choices.every(x=>typeof x==='string'&&x.trim())&&new Set(a.choices.map(x=>x.trim().toLowerCase())).size===a.choices.length
}
export function rosterCodes(raw:string){
 const seen=new Set<string>(),codes:string[]=[]
 for(const [i,line] of raw.split(/\r?\n/).entries()){
 const x=line.trim().replace(/^"([^"]+)"$/,'$1').trim()
 if(!x)continue
 const id=x.normalize('NFKC').toUpperCase()
 if(!/^[\p{L}\p{N}][\p{L}\p{N} ._-]{0,63}$/u.test(id))return {codes,error:'invalid',line:i+1}
 if(seen.has(id))return {codes,error:'duplicate',line:i+1}
 seen.add(id);codes.push(x)
 }
 return {codes,error:'',line:0}
}
export function mapItems(items:Item[]){
 const by=new Map<string,number[]>()
 items.forEach((a,i)=>{const k=a.skill.trim();if(!by.has(k))by.set(k,[]);by.get(k)!.push(i+1)})
 return [...by].map(([k,v])=>k+': '+v.join(',')).join('\n')
}
