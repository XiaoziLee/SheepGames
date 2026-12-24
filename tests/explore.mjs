import {chromium} from 'playwright'
import {strict as assert} from 'node:assert'
import {mkdirSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {gates,distance} from '../src/games/trail.js'

const arg=process.argv[2]
const url=arg?arg.startsWith('https://')?new URL(arg):pathToFileURL(arg):new URL('../dist/SheepGames/index.html',import.meta.url)
url.searchParams.set('stats','')
const sizes=[[320,568],[340,640],[375,667],[390,844],[430,932],[540,960],[582,610],[568,320],[667,375],[740,360],[844,390],[768,1024],[1040,710],[1440,900],[1920,1080]]
const out=new URL('../checks/roam/',import.meta.url)
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({args:['--enable-gpu','--ignore-gpu-blocklist','--use-gl=angle','--use-angle=metal']})
try{
 const p=await browser.newPage({offline:url.protocol==='file:',hasTouch:true,locale:'zh-CN',viewport:{width:1152,height:720}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'&&!m.location().url.endsWith('/favicon.ico'))errors.push(m.text().slice(0,200))})
 await p.addInitScript(()=>{
  window.pads=[]
  Object.defineProperty(navigator,'getGamepads',{value:()=>pads})
  const hooks=window.__THREE_DEVTOOLS__=new EventTarget()
  hooks.addEventListener('observe',e=>{
   if(e.detail.isScene)e.detail.onAfterRender=(renderer,scene,camera)=>{
    if(!renderer.getRenderTarget()&&scene.getObjectByName('Festival park'))window.world={renderer,scene,camera}
   }
  })
 })
 const t=new Date('2026-01-01T00:00:00Z')
 await p.clock.install({time:t})
 await p.goto(url.href,{timeout:180000})
 await p.waitForSelector('#loading',{state:'hidden',timeout:60000})
 await p.evaluate(()=>document.fonts.ready)
 await p.clock.pauseAt(new Date(+t+360000))
 p.setDefaultTimeout(9000)
 const tick=(ms=50)=>p.clock.fastForward(ms)
 const frames=async(n,ms=92)=>{for(let i=0;i<n;i++)await tick(ms)}
 const click=async sel=>{await p.click(sel);await tick()}
 const press=async code=>{await p.keyboard.press(code);await tick()}
 const state=()=>p.evaluate(()=>sceneCost)
 const stats=async()=>(await state()).trail
 const resize=async(width,height)=>{
  await p.setViewportSize({width,height});await tick()
  await p.waitForFunction(()=>Math.abs(stage.width/stage.height-innerWidth/innerHeight)<.012,null,{polling:18})
  await tick()
 }
 const ui=async()=>assert.deepEqual(await p.evaluate(()=>{
  const group=document.querySelector('dialog[open]')||document.querySelector('#roam')
  const visible=[...group.querySelectorAll('button,#trailStick')].filter(b=>b.getClientRects().length)
  const err=[]
  for(const b of visible){
   const r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2
   if(r.left<-.5||r.right>innerWidth+.5||r.top<-.5||r.bottom>innerHeight+.5||
     b.scrollWidth>b.clientWidth+2||!b.contains(document.elementFromPoint(x,y)))err.push([innerWidth,innerHeight,b.id||b.textContent,r.toJSON(),b.scrollWidth])
  }
  return err
 }),[])
 const coverage=async()=>p.evaluate(()=>{
  const {renderer,scene,camera}=world,gl=renderer.getContext()
  const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
  const actor=scene.getObjectByName(sceneCost.players[0][0])
  const frame=()=>{
   renderer.render(scene,camera)
   const data=new Uint8Array(w*h*4)
   gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,data)
   return data
  }
  const base=frame()
  actor.visible=false;const empty=frame()
  actor.visible=true;renderer.render(scene,camera)
  let count=0,center=0
  for(let i=0;i<base.length;i+=4)if(Math.abs(empty[i]-base[i])+Math.abs(empty[i+1]-base[i+1])+Math.abs(empty[i+2]-base[i+2])>34){
   count++
   if(Math.abs(i/4%w/w-.5)<.21)center++
  }
  return [count,center,+(count/w/h*100).toFixed(2)]
 })
 const checkActor=async label=>{
  const sample=await coverage()
  assert(sample[1]>1000&&sample[2]>.34,label+' '+sample)
  console.log(label,'actor pixels, central pixels, area %',sample.join(' / '))
 }
 await click('#duo');await click('[data-id="10"]');await click('#explore')
 assert.equal((await state()).mode,'roam')
 const pair=(await state()).players.map(a=>a[0])
 assert.equal(pair[0],'羚羊公主')
 await checkActor('start')
 for(const [w,h] of sizes){
  await resize(w,h);await ui()
  await click('#radar');await ui();await click('#closeRoutes')
 }
 await resize(390,844)
 const pad=await p.locator('#trailStick').boundingBox(),jump=await p.locator('#trailJump').boundingBox(),run=await p.locator('#trailRun').boundingBox()
 const touch=await p.context().newCDPSession(p)
 const point=(b,id,k=.5)=>({x:b.x+b.width*.5,y:b.y+b.height*k,id})
 const fingers=async(type,touchPoints)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints})
 const left=point(pad,1,.1),right=point(run,2)
 await fingers('touchStart',[left]);await frames(3)
 assert((await stats()).z<-1.3)
 await fingers('touchStart',[left,right]);await frames(2)
 assert((await stats()).speed>11)
 await fingers('touchStart',[left,right,point(jump,3)]);await frames(4)
 assert((await stats()).y>2)
 await checkActor('phone jump')
 await fingers('touchEnd',[]);await frames(8)
 assert.equal((await stats()).speed,0)
 assert((await stats()).grounded)
 await click('#toLineup');await resize(1056,660)
 await click('#explore');await p.keyboard.down('KeyW');await frames(3)
 await p.keyboard.down('Space');await frames(3)
 await p.keyboard.up('Space');await p.keyboard.down('Space');await frames(2)
 assert((await stats()).spin<1&&(await stats()).y>2.6)
 await p.keyboard.up('Space');await p.keyboard.up('KeyW');await frames(12)
 await p.mouse.move(411,340);await p.mouse.down();await p.mouse.move(552,370);await p.mouse.up();await tick()
 assert((await stats()).yaw>.6)
 await press('KeyQ');await frames(5)
 assert(Math.abs((await stats()).yaw)<.02)
 await press('Escape');assert(await p.isVisible('#box'))
 const stop=await stats()
 await p.keyboard.down('KeyW');await frames(2);await p.keyboard.up('KeyW')
 assert.deepEqual(await stats(),stop)
 await click('#again')
 await p.keyboard.down('KeyD');await frames(2)
 await p.evaluate(()=>dispatchEvent(new Event('blur')));await tick();assert(await p.isVisible('#box'))
 await click('#again');await frames(3)
 assert.equal((await stats()).speed,0)
 await p.keyboard.up('KeyD')
 await click('#toLineup');await click('#explore')
 console.log('PASS 15 layouts, map, three-finger run + jump, double jump, camera, pause, focus loss')
 for(const [i,g] of gates.entries()){
  await press('KeyG');assert(await p.isVisible('#routes'))
  const old=await stats()
  await click('[data-gate="'+g.kind+'"]');await frames(5)
  assert(distance(old,await stats())<.01)
  assert.equal((await stats()).goal,g.kind)
  await p.keyboard.down('Shift');await p.keyboard.down('KeyW')
  for(let step=0;step<34&&distance(g,await stats())>1.25;step++)await tick(95)
  await p.keyboard.up('KeyW');await p.keyboard.up('Shift');await frames(3)
  const here=await stats()
  assert.equal(here.gate,g.kind,JSON.stringify(here))
  assert(await p.isVisible('#enterGate'))
  if(!i){
   for(const [w,h] of sizes){await resize(w,h);await ui()}
   await resize(1056,660)
  }
  if(i%2)await click('#enterGate');else await press('KeyE')
  assert.equal((await state()).kind,g.kind)
  assert.equal((await state()).mode,'running')
  assert((await state()).duo)
  await tick(95000)
  assert.equal((await state()).mode,'result')
  assert.equal(await p.innerText('#home'),'返回原野')
  if(!i){
   await click('#again');assert.equal((await state()).mode,'running')
   await click('#pause');assert.equal(await p.innerText('#home'),'返回原野')
  }
  await click('#home')
  assert.equal((await state()).mode,'roam')
  assert.deepEqual((await state()).players.map(a=>a[0]),pair)
  assert(distance(here,await stats())<.001)
  assert.deepEqual((await stats()).played,gates.slice(0,i+1).map(v=>v.kind))
  if(!i||i===3)await checkActor('return '+g.kind)
  console.log('PASS walk, enter, finish, return',g.kind)
 }
 await click('#toLineup');await click('#solo');await click('#explore')
 const gamepad=async(buttons,axes=[0,0,0,0])=>{
  await p.evaluate(({buttons,axes})=>{window.pads=[{index:2,mapping:'standard',axes,buttons:Array.from({length:17},(_,i)=>({pressed:buttons.includes(i)}))}]},{buttons,axes})
  await tick()
 }
 await gamepad([2],[0,-1,0,0]);await frames(4)
 assert((await stats()).speed>11)
 await gamepad([0,2],[0,-1,0,0]);await frames(3)
 assert((await stats()).y>2)
 await gamepad([2],[0,-1,0,0]);await frames(26)
 assert.equal((await stats()).gate,'sprint')
 await gamepad([5]);assert.equal((await state()).mode,'running')
 await gamepad([]);await click('#pause');await click('#home')
 await gamepad([3]);assert(await p.isVisible('#routes'))
 await gamepad([1]);assert(!await p.isVisible('#routes'))
 await gamepad([], [0,0,.94,0]);await frames(3)
 assert(Math.abs((await stats()).yaw-Math.PI)>.38)
 await gamepad([9]);assert(await p.isVisible('#box'))
 await gamepad([]);await gamepad([9]);assert(!await p.isVisible('#box'))
 await click('#toLineup');assert.equal((await state()).view,'home')
 await click('#play');await click('#pause');assert.equal(await p.innerText('#home'),'返回选人')
 await click('#home')
 assert.deepEqual(errors,[])
 console.log('PASS standard pad input, single player, preserved quick start',url.protocol)
}finally{await browser.close()}
