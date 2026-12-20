const fs=require('node:fs'),http=require('node:http'),path=require('node:path')
const dir=path.join(__dirname,'build')
const csp=()=>fs.readFileSync(path.join(dir,'_headers'),'utf8').split('Content-Security-Policy: ')[1].split('\n')[0].trim()
const types={'.ttf':'font/ttf','.txt':'text/plain','.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.json':'application/json','.png':'image/png'}
http.createServer((req,res)=>{
const route=req.url.split('?')[0],name=route==='/'?'index.html':route.slice(1),type=types[path.extname(name)]
if(!type||name.includes('..')||!/^[a-zA-Z0-9_./-]+$/.test(name)||!fs.existsSync(path.join(dir,name))){res.writeHead(404);return res.end()}
res.writeHead(200,{'Content-Type':type+'; charset=utf-8','Content-Security-Policy':csp(),'X-Content-Type-Options':'nosniff','Cache-Control':'no-cache'})
fs.createReadStream(path.join(dir,name)).pipe(res)
}).listen(Number(process.env.PORT)||4180,'127.0.0.1',()=>console.log('KlaseKo local server ready'))


