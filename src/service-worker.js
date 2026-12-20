/// <reference lib="webworker" />
import {build,files,version} from '$service-worker'
const name='tsekna-studio-'+version
self.addEventListener('install',e=>e.waitUntil(caches.open(name).then(c=>c.addAll([...new Set(['/','__OMR_ASSETS__',...build,...files.filter(f=>!f.includes('_headers'))])]))))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('tsekna-studio-')&&k!==name).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 const req=e.request
 if(req.method==='GET'&&new URL(req.url).origin===self.location.origin)e.respondWith(caches.open(name).then(c=>c.match(req.mode==='navigate'?'/':req,{ignoreSearch:true})).then(v=>v||fetch(req)))
})

self.addEventListener('message',e=>{if(e.data==='activate')e.waitUntil(self.skipWaiting())})
