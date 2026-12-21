
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
function b64(arr){let s='';for(let i=0;i<arr.length;i+=8192)s+=String.fromCharCode(...arr.subarray(i,i+8192));return btoa(s)}
const rand=n=>crypto.getRandomValues(new Uint8Array(n))
async function derive(p,salt){
 const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(p),'PBKDF2',false,['deriveKey'])
 return crypto.subtle.deriveKey({name:'PBKDF2',salt:bytes(salt),hash:'SHA-256',iterations:600000},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
async function seal(data,key,salt){
 const iv=rand(12),raw=new TextEncoder().encode(JSON.stringify(recovery.has(key)?{...data,_recovery:recovery.get(key)}:data))
 return {...(recovery.has(key)?{device:true}:{}),v:2,salt,iv:b64(iv),body:b64(new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,raw)))}
}
async function unseal(pack,p){
 if(pack.v!==2)throw Error()
 const key=typeof p==="string"?await derive(p,pack.salt):p
 const data=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(pack.iv)},key,bytes(pack.body))))
 if(!Array.isArray(data.classes)||!Array.isArray(data.quizzes))throw Error()
 if(pack.device){
 if(typeof data._recovery!=='string'||bytes(data._recovery).length!==32)throw Error()
 recovery.set(key,data._recovery);delete data._recovery
 }
 return {key,data}
}
function openDB(name='TseknaPilot'){return new Promise((resolve,reject)=>{
 const req=indexedDB.open(name,1)
 req.onupgradeneeded=()=>req.result.createObjectStore('vault')
 req.onsuccess=()=>resolve(req.result)
 req.onerror=()=>reject(req.error)
})}
const recovery=new WeakMap()
export async function newKey(salt,secret=b64(rand(32))){
 const key=await derive(secret,salt)
 recovery.set(key,secret)
 return key
}
export const recoveryFile=key=>recovery.get(key)
export function storedKey(db,salt){return new Promise((resolve,reject)=>{
 const req=db.transaction('vault').objectStore('vault').get('key:'+salt)
 req.onsuccess=()=>resolve(req.result)
 req.onerror=()=>reject(req.error)
})}
export function archivedCopy(db){return new Promise((resolve,reject)=>{
 const req=db.transaction('vault').objectStore('vault').get('original-encrypted-copy')
 req.onsuccess=()=>resolve(req.result)
 req.onerror=()=>reject(req.error)
})}
function transact(db,old,next,deviceKey=null){return new Promise((resolve,reject)=>{
 const tx=db.transaction('vault',next===undefined?'readonly':'readwrite'), store=tx.objectStore('vault'), req=store.get(1)
 req.onsuccess=()=>{if(next!==undefined){
 if(req.result?.iv!==old?.iv)return tx.abort()
 if(next===null){store.delete(1);store.delete('sync');store.delete('key:'+old.salt)}
 else {
 if(req.result&&!req.result.device&&next.device)store.add(req.result,'original-encrypted-copy')
 if(deviceKey)store.put(deviceKey,'key:'+next.salt);store.put(next,1)}
 }}
 tx.oncomplete=()=>resolve(req.result)
 tx.onabort=()=>reject(Error('Hindi na-save. Tingnan ang storage o i-reload kung may ibang tab.'))
})}

export {openDB,transact,b64,rand,derive,seal,unseal}
export function syncState(db,next){
 return new Promise((resolve,reject)=>{
 const tx=db.transaction('vault',next?'readwrite':'readonly'),store=tx.objectStore('vault')
 const req=store.get('sync')
 req.onsuccess=()=>{
 if(!next)return
 if(req.result&&(req.result.owner!==next.owner||req.result.revision!==next.expected))return tx.abort()
 store.put(next,'sync')
 }
 tx.oncomplete=()=>resolve(req.result)
 tx.onabort=()=>reject(Error('Sync state changed'))
 })
}

