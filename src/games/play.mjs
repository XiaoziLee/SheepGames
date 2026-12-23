import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
const album=process.argv.includes('--album')
const port=album?5189:5188
const src=new URL(album?'../../角色/运动会登场图册/index.html':'../../dist/SheepGames/index.html',import.meta.url)
const server=createServer(async(req,res)=>{
 if(!['127.0.0.1:'+port,'localhost:'+port].includes(req.headers.host)||!['GET','HEAD'].includes(req.method)){
  res.writeHead(403);res.end();return
 }
 const path=req.url.split('?')[0]
 if(path==='/favicon.ico'){res.writeHead(204);res.end();return}
 if(!['/','/index.html'].includes(path)){res.writeHead(404);res.end();return}
 const html=await readFile(src).catch(()=>null)
 if(!html){res.writeHead(503);res.end();return}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Length':html.length,
  'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'})
 res.end(req.method==='GET'?html:undefined)
})
server.listen(port,'127.0.0.1',()=>console.log((album?'登场图册':'羊羊运动会')+' http://127.0.0.1:'+port+'/'))
