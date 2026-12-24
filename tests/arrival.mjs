import {readFile} from 'node:fs/promises'
import {createServer} from 'node:http'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'

// Hold back the audio and athletes until the live panorama is moving.
const html=await readFile(new URL('../dist/SheepGames/index.html',import.meta.url))
const split=html.indexOf('<script id="audioBank"')
assert(split>0&&split<html.length/10)
const browser=await chromium.launch({args:['--enable-gpu','--ignore-gpu-blocklist','--use-gl=angle','--use-angle=metal']})
let release
const server=createServer((req,res)=>{
 if(req.url!=='/'){res.writeHead(204);res.end();return}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Length':html.length})
 res.write(html.subarray(0,split))
 release=()=>res.end(html.subarray(split))
})
try{
 await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve))
 const page=await browser.newPage({viewport:{width:1440,height:900},locale:'zh-CN'})
 const faults=[]
 page.on('pageerror',e=>faults.push(e.message))
 // Observe the actual render camera, including frames drawn before the
 // parser has received the athletes. A moving CSS cover cannot pass.
 await page.addInitScript(()=>{
  const events=window.__THREE_DEVTOOLS__=new EventTarget()
  window.shots=[]
  events.addEventListener('observe',event=>{
   const object=event.detail
   if(!object.isScene)return
   object.onAfterRender=(renderer,scene,camera)=>{
    if(!renderer.getRenderTarget()||!scene.getObjectByName('Stadium')?.visible)return
    const {x,z}=camera.position
    const phase=document.body.hasAttribute('data-arriving')?'arrival':document.body.dataset.view
    window.shots.push({angle:Math.atan2(x,z),phase,offset:camera.view.offsetY,
     aspect:camera.aspect,progress:document.querySelector('#loadProgress').value})
   }
  })
 })
 await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'commit'})
 const cover=page.locator('#loading img')
 await cover.waitFor({state:'visible'})
 await page.waitForFunction(()=>shots.length>=5&&document.querySelector('#loading[data-live]'))
 await page.waitForFunction(()=>getComputedStyle(document.querySelector('#loading img')).opacity==='0')
 for(const [width,height] of [[1440,900],[390,844],[768,1024],[844,390]]){
  await page.setViewportSize({width,height})
  await page.waitForFunction(tall=>{
   const img=document.querySelector('#loading img')
   return img.complete&&img.naturalWidth>0&&img.naturalHeight>0&&(img.naturalHeight>img.naturalWidth)===tall
  },height>=width)
  assert.deepEqual(await cover.boundingBox(),{x:0,y:0,width,height})
  await page.waitForFunction(a=>Math.abs(shots.at(-1).aspect-a)<.0001,width/height)
  assert.deepEqual(await page.locator('#stage').boundingBox(),{x:0,y:0,width,height})
  assert(await page.locator('#loadProgress:indeterminate').isVisible())
  assert(await page.locator('header .logo').isVisible())
  assert(await page.locator('#lineup').isHidden())
  assert.equal(await page.locator('#models').count(),0)
 }
 await page.evaluate(()=>{
  const bar=document.querySelector('#loadProgress')
  window.arrivals=[]
  new MutationObserver(()=>window.arrivals.push(bar.value)).observe(bar,{attributes:true,attributeFilter:['value']})
 })
 release()
 await page.locator('#loading').waitFor({state:'hidden',timeout:70000})
 assert(await page.locator('body[data-view=home] #lineup').isVisible())
 const counts=await page.evaluate(()=>window.arrivals)
 assert(counts.some(n=>n>0&&n<50))
 assert.equal(counts.at(-1),50)
 await page.waitForFunction(()=>shots.filter(s=>s.phase==='home').length>=6)
 const frames=await page.evaluate(()=>shots)
 const delta=(a,b)=>Math.atan2(Math.sin(b.angle-a.angle),Math.cos(b.angle-a.angle))
 for(const [i,frame] of frames.entries()){
  if(!i)continue
  const d=delta(frames[i-1],frame)
  assert(d>=-1e-6&&d<.01,'orbital jump '+d)
 }
 for(const phase of ['boot','arrival','home']){
  const section=frames.filter(s=>s.phase===phase)
  assert(section.length>=3,phase)
  assert(delta(section[0],section.at(-1))>.001,phase+' camera stopped')
  if(phase==='arrival'){
   assert(section.every(s=>s.progress===50))
   assert(section.at(-1).offset>section[0].offset+30)
   assert(section.every((s,i)=>!i||s.offset>=section[i-1].offset-.01))
  }
 }
 assert(frames.some(s=>s.phase==='boot'&&s.progress>0&&s.progress<50))
 // Switching the system preference at runtime should stop the background.
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.setViewportSize({width:960,height:600})
 await page.waitForFunction(()=>shots.at(-1).aspect===1.6)
 const paused=await page.evaluate(()=>shots.at(-1))
 await page.waitForTimeout(350)
 assert.equal(await page.evaluate(()=>shots.at(-1).angle),paused.angle)
 await page.emulateMedia({reducedMotion:'no-preference'})
 await page.waitForFunction(a=>shots.at(-1).angle!==a,paused.angle)
 assert.deepEqual(faults,[])
 console.log('PASS live orbit before payload, four layouts, 50 arrivals, continuous handoff, reduced motion',split,'of',html.length,'bytes')
}finally{
 await browser.close()
 server.close()
}
