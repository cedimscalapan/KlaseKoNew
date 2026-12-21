const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
const browser=await chromium.connectOverCDP('http://127.0.0.1:9452')
let key,row,rev=0,p
const click=(q,name)=>q.getByRole('button',{name,exact:true}).first().click()
const wait=q=>q.getByText('Synced · Backed up',{exact:true}).first().waitFor()
async function device(signup=false){
 const q=p=await browser.newPage()
 q.setDefaultTimeout(11000)
 q.on('pageerror',e=>console.error(e.message))
 q.on('dialog',d=>d.accept())
 await q.route('https://*.supabase.co/**',async route=>{
 const req=route.request(),u=new URL(req.url()),method=req.method()
 let data
 if(u.pathname.startsWith('/auth/v1/')){
 assert.equal(u.pathname,signup?'/auth/v1/signup':'/auth/v1/token')
 const body=req.postDataJSON()
 assert.equal(body.email,'sample@example.invalid')
 assert.equal(body.password,'SampleTest123!')
 if(signup)assert.equal(body.data.role,'teacher')
 return route.fulfill({json:{access_token:'dummy',token_type:'bearer',refresh_token:'dummy',expires_in:3600,expires_at:Date.now()/1000+3600,user:{id:'test',email:'sample@example.invalid'}},headers:{'access-control-allow-origin':'*'}})
 }
 if(u.pathname.endsWith('sync_keys')){
 if(method==='POST')key=req.postDataJSON()
 data=key
 }else if(u.pathname.endsWith('teacher_records')){
 data={payload:{classes:[{id:'original',name:'Original class',names:['P01']}],quizzes:[]}}
 }else if(u.pathname.endsWith('teacher_backups')){
 if(method==='POST'||method==='PATCH'){
 assert(!row||u.searchParams.get('revision')==='eq.'+row.revision)
 row={...req.postDataJSON(),revision:String(++rev)}
 }
 data=row
 }else return route.abort()
 const single=req.headers().accept.includes('object')
 await route.fulfill({json:single?data:data?[data]:[],headers:{'access-control-allow-origin':'*'}})
 })
 await q.goto('http://127.0.0.1:4296/')
 await click(q,signup?'Get started':'Already have an account? Sign in')
 await q.getByLabel('Email',{exact:true}).fill('sample@example.invalid')
 await q.getByLabel('Password',{exact:true}).fill('SampleTest123!')
 assert.equal(await q.locator('input').count(),2)
 await click(q,signup?'Create account':'Sign in')
 await wait(q)
 return q
}
async function add(q,name){
 p=q
 await click(q,'Add class')
 await q.getByLabel('Class name').fill(name)
 await q.locator('textarea').fill('P01\nP02')
 await click(q,'Save class')
 await q.getByText(name,{exact:true}).first().waitFor({state:'attached'})
}
try{
 const a=await device(true)
 await click(a,'Classes');await a.getByText('Original class',{exact:true}).first().waitFor();await add(a,'First device')
 await wait(a)
 assert(!JSON.stringify(row).includes('First device'))
 const b=await device()
 await click(b,'Classes')
 await b.getByText('First device',{exact:true}).first().waitFor({state:'attached'})
 console.log('PASS two clients, automatic encrypted push and pull')
 await b.context().setOffline(true)
 await add(b,'Offline change')
 await add(a,'Online change')
 await wait(a)
 await b.reload()
 await b.locator('.today').waitFor();await b.context().setOffline(false)
 await b.evaluate(()=>window.dispatchEvent(new Event('online')))
 await wait(b)
 await click(b,'Classes')
 for(const name of ['Offline change','Online change'])await b.getByText(name,{exact:true}).first().waitFor({state:'attached'})
 console.log('PASS offline restart, reconnect, merge',rev)
} catch(e){console.error(e.message,rev,(await p.locator('body').innerText()).slice(0,520));process.exitCode=1}finally{await browser.close()}
})()
