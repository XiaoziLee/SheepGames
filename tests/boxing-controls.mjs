import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'

const browser=await chromium.launch({args:['--enable-gpu','--ignore-gpu-blocklist','--use-gl=angle','--use-angle=metal']})
try{
 const arg=process.argv[2]
 const entry=arg?arg.startsWith('https://')?new URL(arg):pathToFileURL(arg):new URL('../dist/SheepGames/index.html',import.meta.url)
 entry.searchParams.set('stats','')
 const p=await browser.newPage({viewport:{width:1152,height:720},offline:entry.protocol==='file:',locale:'zh-CN',hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(15000)
 const t=new Date('2026-01-01T00:00:00Z')
 await p.clock.install({time:t})
 await p.addInitScript(()=>{
  // Stall only painting. The test clock and the keyboard keep advancing.
  const next=requestAnimationFrame
  window.requestAnimationFrame=cb=>next(function draw(t){
   if(window.deferPaint)next(draw)
   else cb(t)
  })
  window.pads=[]
  Object.defineProperty(navigator,'getGamepads',{value:()=>pads})
 })
 await p.goto(entry.href,{timeout:150000})
 await p.waitForSelector('#loading',{state:'hidden',timeout:60000})
 await p.evaluate(()=>document.fonts.ready)
 await p.clock.pauseAt(new Date(+t+180000))
 const next=ms=>p.clock.fastForward(ms)
 const click=async sel=>{await p.click(sel);await next(33)}
 const state=()=>p.evaluate(()=>window.sceneCost)
 const fighters=async()=>(await state()).boxers
 const start=async()=>{await click('#sports');await click('[data-game="boxer"]');await next(2640)}
 const restart=async()=>{await click('#pause');await click('#home');await start()}
 const keys=async(i)=>p.locator('#controls'+i+' kbd').allTextContents()
 // Reproduce a frame which spans a whole retreat. In the second run the
 // event loop delivers both transitions together after the physical release.
 const choose=async(group,id)=>{
  await click('#human');await click('[data-group="'+group+'"]');await click('[data-id="'+id+'"]')
 }
 await choose('赛会嘉宾',49)
 for(const queued of [false,true]){
  await start()
  const s=await state()
  assert(!s.duo&&s.players[0][0]==='青蛙公主'&&s.time>0)
  const origin=s.boxers[0],down=await p.evaluate(()=>{window.deferPaint=true;return performance.now()})
  if(!queued)await p.keyboard.down('KeyS')
  await next(340)
  if(queued){
   await next(95)
   await p.evaluate(down=>{
    for(const [type,ms] of [['keydown',0],['keyup',340]]){
     const e=new KeyboardEvent(type,{code:'KeyS',bubbles:true})
     Object.defineProperty(e,'timeStamp',{value:down+ms})
     window.dispatchEvent(e)
    }
   },down)
  }else await p.keyboard.up('KeyS')
  const release=await state()
  assert.equal(release.drawnBoxers[0].x,origin.x)
  assert(Math.abs(release.boxerTime-s.time-.34)<.001)
  const moved=origin.x-release.boxers[0].x
  assert(moved>1.46&&moved<1.53&&release.boxers[0].stride>2,JSON.stringify({queued,moved}))
  await p.evaluate(()=>{window.deferPaint=false});await next(34)
  const painted=await state()
  assert.deepEqual(painted.boxers,painted.drawnBoxers)
  assert(Math.abs(painted.boxers[0].x-release.boxers[0].x)<.09)
  await click('#pause');await click('#home')
 }
 console.log('PASS solo retreat, 340 ms hold, delayed frame and queued down/up events')
 await choose('山羊与羚羊',8)
 await click('#duo');await start()
 assert.equal((await keys(0)).join(''),'FGH')
 assert.equal((await keys(1)).join(''),'JKL')
 const original=await fighters()
 await p.keyboard.press('KeyH');await p.keyboard.down('ArrowRight');await next(560)
 await p.keyboard.up('ArrowRight');await next(192)
 assert.deepEqual((await state()).score,[12,12])
 assert((await fighters())[1].x>original[1].x+1.2)
 await p.keyboard.down('KeyD');await p.keyboard.down('ArrowLeft');await next(447)
 await p.keyboard.up('KeyD');await p.keyboard.up('ArrowLeft');await next(142)
 await p.keyboard.press('KeyF');await next(245)
 assert.deepEqual((await state()).score,[12,11])
 await p.keyboard.down('KeyW');await p.keyboard.down('ArrowDown');await next(425)
 const [a,b]=await fighters()
 assert(a.z<-.4&&b.z>.4&&a.stride>1&&b.stride>1,JSON.stringify([a,b]))
 await p.keyboard.press('Space');await next(300)
 await p.keyboard.up('KeyW');await p.keyboard.up('ArrowDown')
 assert.match(await p.innerText('#copy'),/WASD/)
 await p.keyboard.press('Space');await next(90)
 const before=await fighters()
 await next(330);assert.deepEqual(await fighters(),before)
 await restart()
 await p.keyboard.press('KeyH');await next(214)
 await p.keyboard.press('ArrowUp');await next(85)
 await p.keyboard.press('ArrowUp');await next(195)
 assert.deepEqual((await state()).score,[12,12])
 assert((await fighters())[1].z<-1&&(await fighters())[1].dash>0)
 await restart()
 await p.keyboard.press('KeyH');await next(316)
 const loading=(await state()).acting[0]
 assert(loading.tension>.8&&loading.mouth==='Effort',JSON.stringify(loading))
 await next(207)
 const strike=await state()
 assert.deepEqual(strike.score,[12,9])
 assert(strike.acting.every(a=>a.mix===0))
 assert(strike.acting[1].eye==='Blink'&&strike.acting[1].mouth==='Breath'&&strike.acting[1].squeeze>0,JSON.stringify(strike.acting))
 await next(355)
 assert(Math.abs((await state()).acting[1].squeeze)<.001)
 await restart()
 const session=await p.context().newCDPSession(p)
 const point=async(sel,id,x=.5,y=.5)=>{
  const r=await p.locator(sel).boundingBox()
  return {id,x:r.x+r.width*x,y:r.y+r.height*y}
 }
 const touch=(type,...touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
 for(const [width,height] of [[320,568],[390,844],[568,320],[844,390]]){
  await p.setViewportSize({width,height});await next(60)
  for(const i of [0,1]){
   const r=await p.locator('#stick'+i).boundingBox()
   assert(r.width>=46&&r.y+r.height<height&&r.x>=0&&r.x+r.width<=width)
  }
  const blue=await point('#stick0',1,.16),red=await point('#stick1',2,.84)
  const [l,r]=await fighters()
  await touch('touchStart',blue,red);await next(170)
  await touch('touchStart',blue,red,await point('#center',3));await next(125)
  const [c,d]=await fighters()
  assert(c.blocking&&c.x<l.x-.36&&d.x>r.x+.36,JSON.stringify({width,height,blue,red,l,r,c,d}))
  await touch('touchCancel');await next(285)
  assert(!(await fighters())[0].blocking)
  const up=await point('#stick0',4,.5,.14)
  for(let k=0;k<2;k++){
   await touch('touchStart',up);await next(20);await touch('touchEnd');await next(66)
  }
  await next(135)
  assert((await fighters())[0].dash>0&&(await fighters())[0].z<-1)
  await restart()
 }
 await p.evaluate(()=>pads.push({mapping:'standard',index:0,axes:[-1,0],buttons:Array.from({length:17},()=>({pressed:false}))}))
 await next(32);await next(355)
 const [left]=await fighters()
 assert.equal((await keys(0)).join(''),'左下右')
 assert(left.x<original[0].x-.72&&left.move==='Guard')
 await p.evaluate(()=>{pads[0].axes=[0,0];pads[0].buttons[12].pressed=true})
 await next(32);await next(322)
 const up=(await fighters())[0]
 assert(up.z<-.6&&!up.blocking)
 for(const y of [0,1,0,1,0]){
  await p.evaluate(y=>{pads[0].buttons[12].pressed=false;pads[0].axes=[0,y]},y);await next(36)
 }
 await next(180)
 // Test the quick step itself, independent of how far the preceding
 // analogue hold carried the fighter from the centre of the ring.
 const down=(await fighters())[0]
 assert(down.dash>0&&down.z-up.z>1,JSON.stringify({up,down}))
 await p.evaluate(()=>{pads[0].buttons[2].pressed=true});await next(32);await next(50)
 assert.equal((await fighters())[0].move,'Jab')
 await p.evaluate(()=>pads.pop());await next(36)
 assert(await p.isVisible('#box'))
 await click('#home');await click('#sports');await click('[data-game="bird"]');await next(85)
 assert.equal((await keys(0)).join(''),'ASD')
 assert(!(await p.isVisible('#stick0')))
 assert.deepEqual(errors,[])
 console.log('PASS double-tap footwork on keyboard, touch and gamepad, hit and miss, independent teams, pause, 3 simultaneous touches across 4 sizes, disconnect and return to court')
}finally{await browser.close()}
