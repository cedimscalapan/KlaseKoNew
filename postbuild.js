import {readFileSync as read,writeFileSync as write,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
export function finish(){
 const sw='build/service-worker.js',dir='_app/immutable/workers'
 const workers=readdirSync('build/'+dir).map(x=>'/'+dir+'/'+x)
 if(!workers.length)throw Error('No OMR worker')
 write(sw,read(sw,'utf8').replace('"__OMR_ASSETS__"',workers.map(x=>JSON.stringify(x)).join(',')))
 if(!read(sw,'utf8').includes(workers[0]))throw Error('Worker cache missing')
 const html=read('build/index.html','utf8').replaceAll('\r\n','\n')
 const hashes=[...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map(m=>"'sha256-"+createHash('sha256').update(m[1]).digest('base64')+"'")
 if(!hashes.length)throw Error('Missing bootstrap')
 write('build/_headers',read('static/_headers','utf8').replace("script-src 'self' 'unsafe-inline'","script-src 'self' "+hashes.join(' ')))

 const headers=read('build/_headers','utf8').trim().split(/\r?\n\//).map((block,i)=>{
 const [url,...lines]=block.split(/\r?\n/)
 return {source:i?'/'+url:'/(.*)',headers:lines.filter(Boolean).map(line=>{const k=line.indexOf(':');return {key:line.slice(0,k).trim(),value:line.slice(k+1).trim()}})}
 })
 write('build/vercel.json',JSON.stringify({headers}))
}