import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'

const arg=process.argv[2]
const entry=arg?arg.startsWith('https://')?new URL(arg):pathToFileURL(arg):new URL('../dist/SheepGames/index.html',import.meta.url)
entry.searchParams.set('stats','')
const browser=await chromium.launch({args:['--enable-gpu','--ignore-gpu-blocklist','--use-gl=angle','--use-angle=metal']})
try{
 const p=await browser.newPage({offline:entry.protocol==='file:',locale:'zh-CN',hasTouch:true,viewport:{width:1440,height:900}})
 const faults=[]
 p.on('pageerror',e=>faults.push(e.message))
 p.on('console',m=>{if(m.type()==='error'&&!m.location().url.endsWith('/favicon.ico'))faults.push(m.text().slice(0,200))})
 await p.addInitScript(()=>{
  const events=window.__THREE_DEVTOOLS__=new EventTarget()
  events.addEventListener('observe',e=>{
   const o=e.detail
   if(o.isScene)o.onAfterRender=(renderer,scene,camera)=>{
    if(!renderer.getRenderTarget()&&scene.getObjectByName('Meadow'))window.world={scene,camera,renderer}
    if(scene.getObjectByName('Valley'))window.background={scene,camera,tex:renderer.getRenderTarget()}
   }
  })
 })
 const t=new Date('2026-01-01T00:00:00Z')
 await p.clock.install({time:t})
 await p.goto(entry.href,{timeout:190000})
 await p.waitForSelector('#loading',{state:'hidden',timeout:70000})
 await p.evaluate(()=>document.fonts.ready)
 await p.clock.pauseAt(new Date(+t+300000))
 const tick=(n=66)=>p.clock.fastForward(n)
 const click=async s=>{await p.click(s);await tick()}
 const pair=()=>p.evaluate(()=>sceneCost.players.map(a=>a[0]))
 const state=()=>p.evaluate(()=>[document.body.dataset.theme,document.body.dataset.hud,sceneCost.mode])
 const portraits=()=>p.evaluate(()=>Array.from(document.querySelectorAll('#roster img'),img=>img.src))
 const original=await pair()
 assert.deepEqual(await state(),['meadow','full','preview'])
 // Compare complete rendered frames with only one layer removed. A mesh that
 // exists but is hidden behind the ground or a panel cannot pass this test.
 const scenery=()=>p.evaluate(()=>{
  const {scene,camera,renderer}=world,bg=background,gl=renderer.getContext()
  const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
  const frame=()=>{
   renderer.setRenderTarget(bg.tex);renderer.render(bg.scene,bg.camera)
   renderer.setRenderTarget(null);renderer.render(scene,camera)
   const data=new Uint8Array(w*h*4)
   gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,data)
   return data
  }
  const base=frame()
  const check=list=>{
   for(const o of list)o.visible=false
   const next=frame()
   for(const o of list)o.visible=true
   let count=0
   for(let i=0;i<w*h*4;i+=4){
    if(Math.abs(next[i]-base[i])+Math.abs(next[i+1]-base[i+1])+Math.abs(next[i+2]-base[i+2])>28)count++
   }
   return count
  }
  const stadium=bg.scene.getObjectByName('Stadium')
  const peak=check([(stadium||bg.scene).getObjectByName('Ridgelines')])
  const blades=check([scene.getObjectByName('Windblown grass')])
  const view=stadium?{stadium:check([stadium])}:{mills:check(bg.scene.getObjectByName('Valley').children.filter(o=>o.isGroup&&o.scale.x!==1))}
  frame()
  return {peak,blades,...view}
 })
 const home=await scenery()
 await click('#drill')
 const practice=await scenery()
 await click('#back')
 console.log('Visible pixels',{home,practice})
 assert(home.stadium>40000&&practice.mills>100)
 for(const n of [...Object.values(home),...Object.values(practice)])assert(n>100,String(n))
 const first=await portraits()
 await click('#timeOfDay');await click('#audioButton');await click('#classic')
 assert.deepEqual(await state(),['classic','full','preview'])
 assert.equal(await p.getAttribute('#timeOfDay','aria-pressed'),'true')
 assert.equal(await p.evaluate(()=>world.scene.getObjectByName('Meadow').visible),false)
 assert.equal((await portraits()).filter((src,i)=>first[i]!==src).length,50)
 await click('#lightHud');await click('#wild');await click('#mixerClose')
 assert.deepEqual(await portraits(),first)
 assert.deepEqual(await pair(),original)
 await click('#timeOfDay');await click('#browse')
 await click('[data-cam="2"]')
 assert.equal(await p.evaluate(()=>world.scene.getObjectByName('Ridgelines').visible),true)
 await click('#back');await click('#duo');await click('#sports');await click('[data-game="boxer"]')
 await tick(2870)
 const image='.teamLine img'
 assert(!(await p.locator(image).first().isVisible()))
 assert(await p.isVisible('#stick0')&&await p.isVisible('#stick1'))
 await p.keyboard.press('KeyI');await tick()
 assert(await p.locator(image).first().isVisible())
 assert.deepEqual(await state(),['meadow','full','running'])
 await p.keyboard.press('KeyH');await tick(540)
 await click('#pause')
 const paused=()=>p.evaluate(()=>[sceneCost.time,...sceneCost.score])
 const frozen=await paused()
 assert.deepEqual(frozen.slice(1),[12,9])
 await click('#box [data-mixer]');await click('#classic');await click('#lightHud')
 await p.keyboard.press('KeyI');await tick(800)
 assert.deepEqual(await state(),['classic','compact','paused'])
 assert.deepEqual(await paused(),frozen)
 assert.equal(await p.evaluate(()=>localStorage.getItem('sheep.theme')),'classic')
 assert.equal(await p.evaluate(()=>localStorage.getItem('sheep.hud')),'compact')
 await click('#mixerClose');await click('#again');await tick(450)
 assert((await paused())[0]>frozen[0])
 await click('#pause');await click('#home')
 assert.deepEqual(await pair(),original)
 assert.deepEqual(faults,[])
 console.log('PASS scenery, 50 portrait switches, light, quick HUD toggle, saved settings, paused score, resume')
}finally{await browser.close()}
