
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
function b64(arr){let s='';for(let i=0;i<arr.length;i+=8192)s+=String.fromCharCode(...arr.subarray(i,i+8192));return btoa(s)}
const rand=n=>crypto.getRandomValues(new Uint8Array(n))
async function derive(p,salt){
 const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(p),'PBKDF2',false,['deriveKey'])
 return crypto.subtle.deriveKey({name:'PBKDF2',salt:bytes(salt),hash:'SHA-256',iterations:600000},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
async function seal(data,key,salt){
 const iv=rand(12),raw=new TextEncoder().encode(JSON.stringify(data))
 return {v:2,salt,iv:b64(iv),body:b64(new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,raw)))}
}
async function unseal(pack,p){
 if(pack.v!==2)throw Error()
 const key=await derive(p,pack.salt)
 const data=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(pack.iv)},key,bytes(pack.body))))
 if(!Array.isArray(data.classes)||!Array.isArray(data.quizzes))throw Error()
 return {key,data}
}
function openDB(){return new Promise((resolve,reject)=>{
 const req=indexedDB.open('TseknaPilot',1)
 req.onupgradeneeded=()=>req.result.createObjectStore('vault')
 req.onsuccess=()=>resolve(req.result)
 req.onerror=()=>reject(req.error)
})}
function transact(db,old,next){return new Promise((resolve,reject)=>{
 const tx=db.transaction('vault',next===undefined?'readonly':'readwrite'), store=tx.objectStore('vault'), req=store.get(1)
 req.onsuccess=()=>{if(next!==undefined){
 if(req.result?.iv!==old?.iv)return tx.abort()
 if(next===null)store.delete(1);else store.put(next,1)
 }}
 tx.oncomplete=()=>resolve(req.result)
 tx.onabort=()=>reject(Error('Hindi na-save. Tingnan ang storage o i-reload kung may ibang tab.'))
})}

export {openDB,transact,b64,rand,derive,seal,unseal}
