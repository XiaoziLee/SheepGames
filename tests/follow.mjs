import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
const arg=process.argv[2],entry=arg?arg.startsWith('https://')?new URL(arg):pathToFileURL(arg):new URL('../dist/SheepGames/index.html',import.meta.url)
entry.searchParams.set('stats','')
const dir=new URL('../checks/shells/',import.meta.url)
fs.mkdirSync(dir,{recursive:true})
const b=await chromium.launch({args:['--enable-gpu','--ignore-gpu-blocklist','--use-gl=angle','--use-angle=metal']})
try{
 const p=await b.newPage({offline:entry.protocol==='file:',locale:'zh-CN',viewport:{width:1280,height:800}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'&&!m.location().url.endsWith('/favicon.ico'))errors.push(m.text().slice(0,280))})
 await p.addInitScript(()=>{
  const hooks=window.__THREE_DEVTOOLS__=new EventTarget()
  hooks.addEventListener('observe',e=>{
   if(e.detail.isScene)e.detail.onAfterRender=(renderer,scene,camera)=>{
    if(!renderer.getRenderTarget()&&scene.getObjectByName('Meadow'))window.world={scene,camera,renderer}
   }
  })
 })
 const t=new Date('2026-01-01T00:00:00Z')
 await p.clock.install({time:t})
 await p.goto(entry.href,{timeout:180000})
 await p.waitForSelector('#loading',{state:'hidden',timeout:68000})
 await p.evaluate(()=>document.fonts.ready)
 await p.clock.pauseAt(new Date(+t+360000))
 const step=(ms=55)=>p.clock.fastForward(ms)
 const click=async s=>{await p.click(s);await step()}
 const move=async (code,n,ms=84)=>{
  await p.keyboard.down(code)
  for(let i=0;i<n;i++)await step(ms)
  await p.keyboard.up(code)
 }
 const state=()=>p.evaluate(()=>sceneCost)
 const size=async(width,height)=>{
  await p.setViewportSize({width,height});await step()
  await p.waitForFunction(()=>Math.abs(stage.width/stage.height-innerWidth/innerHeight)<.012,null,{polling:20})
  await step()
 }
 const photo=async name=>{
  if(process.env.SHEEP_PHOTOS==='1')await p.screenshot({path:decodeURIComponent(new URL(name+'.jpg',dir).pathname),quality:92})
 }
 const pick=async n=>{await click('[data-group="赛会嘉宾"]');await click('[data-id="'+n+'"]')}
 const pixels=async(i,part='')=>p.evaluate(([i,part])=>{
  const {renderer,scene,camera}=world
  const actor=scene.getObjectByName(sceneCost.players[i][0])
  const objects=[]
  if(part)actor.traverse(o=>{if(o.isSkinnedMesh&&o.material.name.includes(part)&&o.visible)objects.push(o)})
  else objects.push(actor)
  const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
  const frame=()=>{
   renderer.render(scene,camera)
   const a=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,a)
   return a
  }
  const base=frame()
  for(const o of objects)o.visible=false
  const off=frame()
  for(const o of objects)o.visible=true
  renderer.render(scene,camera)
  let count=0
  for(let n=0;n<off.length;n+=4)if(Math.abs(base[n]-off[n])+Math.abs(base[n+1]-off[n+1])+Math.abs(base[n+2]-off[n+2])>36)count++
  return count
 },[i,part])
 const view=()=>p.evaluate(()=>{
  const {camera,scene}=world
  const actor=scene.getObjectByName(sceneCost.players[0][0]),a=actor.position
  const eye=camera.position.clone()
  const at=v=>v.project(camera).toArray().slice(0,2).map(n=>+n.toFixed(3))
  const root=at(a.clone()),head=at(actor.getObjectByName('Head').getWorldPosition(a.clone()))
  const top=document.querySelector('#deck').getBoundingClientRect().top/innerHeight
  const split=!document.querySelector('#split').hidden
  return {root,head,eye:eye.toArray(),a:a.toArray(),split,depth:eye.distanceTo(a),space:+(top-(1-root[1])/2).toFixed(3)}
 })
 await pick(38);await click('#cpu');await pick(39);await click('#human')
 for(let i=0;i<10;i++)await step(94)
 assert.deepEqual((await state()).players.map(x=>x[0]),['潇洒哥','黑大帅'])
 const front=await Promise.all([[0,'颊红'],[0,'蛋壳 · 眉睫'],[0,'口腔'],[1,'高礼帽'],[1,'灰眉'],[1,'镜面'],[1,'黑曜石'],[1,'镀银'],[1,'牙齿'],[1,'紫檀披风']].map(async ([i,k])=>[k,await pixels(i,k)]))
 console.log('shell details',front)
 for(const [k,n] of front)assert(n>20,k+' '+n)
 await photo('shells')
 await click('#explore');await move('KeyD',12)
 const side=(await state()).trail
 assert(side.x>7&&Math.abs(side.z)<.08&&side.yaw>1.51,JSON.stringify(side))
 await photo('park')
 await click('#toLineup');await pick(39);await click('#explore')
 await move('KeyW',5);await p.keyboard.down('Space');await step(90);await step(85)
 assert((await state()).trail.y>1)
 assert(await pixels(0,'紫檀披风')>1800,'cape')
 await p.keyboard.up('Space');await click('#toLineup')
 await pick(38);await click('#sports');await click('[data-game="boxer"]')
 await step(2500)
 const start=await view()
 assert(start.eye[0]<start.a[0]-2.8)
 assert(start.eye[2]>start.a[2]+2.5)
 await move('KeyS',6,76)
 const retreat=await view()
 assert(retreat.a[0]<start.a[0]-1)
 assert(retreat.eye[0]<start.eye[0]-.66)
 await move('KeyW',5,74);await move('KeyD',5,77)
 const turn=await view()
 assert(turn.a[2]>1&&Math.abs(turn.eye[2]-retreat.eye[2])>.52,JSON.stringify(turn))
 await p.keyboard.down('KeyA');await p.keyboard.press('Shift');await step()
 await p.keyboard.up('KeyA')
 assert((await state()).boxers[0].dash>0)
 await p.keyboard.press('KeyF');await step(185)
 for(const [w,h] of [[1280,800],[390,844],[568,320]]){
  await size(w,h)
  const seen=[await pixels(0),await pixels(1)]
  assert(seen[0]>3500&&seen[1]>1900,'boxers '+seen)
  console.log(w,'boxing',seen)
 }
 await click('#pause');await click('#home')
 const report=[]
 for(const [kind,ms] of Object.entries({sprint:5200,lap:5100,swim:6610,bird:2120,volley:3210,dive:5230,gym:5630,boxer:2750})){
  await size(1280,800);await click('#sports');await click('[data-game="'+kind+'"]')
  const initial=await view()
  await step(ms)
  for(const [w,h] of [[1280,800],[390,844],[568,320]]){
   await size(w,h)
   const q=await view()
   report.push({kind,w,...q})
   assert(!q.split&&q.depth<12&&q.depth>2,kind+JSON.stringify(q))
   for(const xy of [q.root,q.head])assert(xy.every(x=>Math.abs(x)<.95),kind+' '+xy)
   if(['sprint','lap','swim','dive'].includes(kind))assert(Math.hypot(...q.eye.map((n,i)=>n-initial.eye[i]))>1,kind)
   if(w===1280){
    if(['sprint','swim','bird','volley'].includes(kind))assert(q.eye[0]<q.a[0]-3)
    if(['gym','dive'].includes(kind))assert(q.eye[2]<q.a[2]-1)
    assert(await pixels(0)>5000,kind)
   }
  }
  await click('#pause');await click('#home')
 }
 fs.writeFileSync(new URL('follow.json',dir),JSON.stringify(report,null,2))
 console.log('foot clearance',report.map(({kind,w,space})=>kind+w+' '+space).join(' / '))
 assert(report.every(q=>q.space>.005),'the match controls cover the player')
 assert.deepEqual(errors,[])
 console.log('PASS two shell models, boxing pursuit, camera-relative controls, eight solo lenses on three screens')
}finally{await b.close()}
