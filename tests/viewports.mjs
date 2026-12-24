// Check the live file, including the painted text and touch targets inside each panel.
import { chromium } from 'playwright'
import { strict as assert } from 'node:assert'
import { mkdirSync, writeFileSync } from 'node:fs'
const out=new URL('../checks/qa/',import.meta.url)
const classic=process.argv.includes('--classic'),compact=process.argv.includes('--compact')
mkdirSync(out,{recursive:true})
const sizes=[[320,568],[340,640],[375,667],[390,844],[430,932],[540,960],[582,610],[568,320],[667,375],[740,360],[844,390],[768,1024],[1040,710],[1440,900],[1920,1080]]
const sports={sprint:3370,lap:3500,bird:3900,volley:3950,boxer:2900,swim:4400,dive:5540,gym:5260}
const browser=await chromium.launch({args:['--enable-gpu','--ignore-gpu-blocklist','--use-gl=angle','--use-angle=metal']})
const issues=[],report=[]
try{
 const p=await browser.newPage({offline:true,hasTouch:true,locale:'zh-CN',viewport:{width:1440,height:900}})
 await p.addInitScript(({classic,compact})=>{
  if(classic)localStorage.setItem('sheep.theme','classic')
  if(compact)localStorage.setItem('sheep.hud','compact')
 },{classic,compact})
 p.on('pageerror',e=>issues.push(e.message))
 p.on('console',m=>{if(m.type()==='error')issues.push(m.text().slice(0,200))})
 p.on('request',r=>{if(/^http/.test(r.url()))issues.push('external request')})
 const t=new Date('2026-01-01T00:00:00Z')
 await p.clock.install({time:t})
 const url=process.env.SHEEP_ENTRY?new URL(process.env.SHEEP_ENTRY):new URL('../dist/SheepGames/index.html',import.meta.url)
 url.searchParams.set('stats','')
 await p.goto(url.href,{timeout:60000})
 await p.waitForSelector('#loading',{state:'hidden',timeout:55000})
 assert.equal(await p.getAttribute('body','data-theme'),classic?'classic':'meadow')
 assert.equal(await p.getAttribute('body','data-hud'),compact?'compact':'full')
 await p.evaluate(()=>document.fonts.ready)
 await p.clock.pauseAt(new Date(+t+90000))
 const tick=(n=32)=>p.clock.fastForward(n)
 const click=async s=>{await p.locator(s).click();await tick()}
 const size=async(w,h)=>{
  await p.setViewportSize({width:w,height:h})
  await p.waitForFunction(([w,h])=>innerWidth===w&&innerHeight===h,[w,h])
  await tick()
  await p.waitForFunction(()=>Math.abs(stage.width/stage.height-innerWidth/innerHeight)<.012,undefined,{polling:20})
  await tick()
 }
 async function check(name) {
  const r=await p.evaluate(name=>{
   const rect=e=>e.getBoundingClientRect(),get=s=>document.querySelector(s)
   const shown=e=>e.getClientRects().length
   const errors=[]
   const dialog=get('dialog[open]')
   const sel=dialog?'dialog[open]':document.body.dataset.view==='live'?'#hud':'body'
   const container=get(sel)
   const add=(tag,n)=>errors.push(tag+' ('+Math.round(n)+'px)')
   const controls=[...container.querySelectorAll('button,select,input,.stick')].filter(shown)
   for(const b of controls){
    const r=rect(b),desc=b.id||b.textContent.trim().slice(0,8)||b.dataset.game
    if(b.closest('#teams')&&b.getAttribute('aria-pressed')==='false')continue
    const v=Math.max(0,-r.x,r.right-innerWidth,dialog?0:-r.y,dialog?0:r.bottom-innerHeight)
    if(v>.8)add('offscreen '+desc,v)
    if(!dialog&&!b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))add('covered '+desc,r.width)
    if(b.scrollWidth>b.clientWidth+2)add('overflow '+desc,b.scrollWidth-b.clientWidth)
   }
   const overlaps=(a,b)=>{
    const l=get(a),r=get(b)
    if(!l||!r||!shown(l)||!shown(r))return
    const A=rect(l),B=rect(r)
    const overlap=Math.min(A.right,B.right)-Math.max(A.left,B.left)
    const dy=Math.min(A.bottom,B.bottom)-Math.max(A.top,B.top)
    if(overlap>1&&dy>1)add(a+' / '+b,Math.min(overlap,dy))
   }
   if(!dialog){
    for(const [a,b] of [['header','#lineup'],['header','#practice'],['.logo','#modes'],['.logo','.extras'],['#modes','.extras'],['#readout','.teamLine b'],['#readout','.teamLine:nth-child(3) b'],['#scorebar','#counter'],['#pause','.teamLine:nth-child(3) b'],['#controllers','#counter']])overlaps(a,b)
    for(const b of document.querySelectorAll('#roster span,.padHint,#controllers button span,.teamLine b')){
     if(!shown(b))continue
     const r=rect(b),box=rect(b.closest('button,.keys,.teamLine'))
     const n=Math.max(b.scrollWidth-b.clientWidth,box.left-r.left,r.right-box.right)
     if(n>2)add('text '+b.textContent,n)
    }
   }else if(dialog.scrollWidth>dialog.clientWidth+1)add('dialog '+dialog.id,dialog.scrollWidth-dialog.clientWidth)
   return {name,w:innerWidth,h:innerHeight,targets:controls.length,errors,kind:sceneCost.kind,mode:sceneCost.mode,players:sceneCost.players.map(a=>a[0]),space:Math.round(rect(get('#lineup')).top-rect(get('header')).bottom)}
  },name)
  report.push(r)
  if(r.errors.length)issues.push([r.w,r.name,r.errors])
  return r
 }
 const areas=[]
 await click('#duo')
 assert.deepEqual(await p.locator('.logo').evaluate(e=>[e.naturalWidth,e.naturalHeight]),[819,247])
 for(const [w,h] of sizes){
  await size(w,h)
  areas.push([w,(await check('home')).space])
  await click('#compare');await check('compare');await click('#closeSkills')
  await click('#sports');await check('menu');await click('#exit')
  await click('#drill');await check('practice');await click('#back')
 }
 console.log('selection room',JSON.stringify(areas))
 await size(1440,900)
 for(const [index,[key,ms]] of Object.entries(sports).entries()){
  const id=8+index%3
  await click('[data-id="'+id+'"]')
  await click('#sports');await click('[data-game="'+key+'"]')
  await tick(ms)
  for(const [w,h] of sizes){
   await size(w,h)
   const data=await check(key)
   assert.equal(data.mode,'running');assert.equal(data.kind,key)
   assert.equal(data.players[0],['山羊','羚羊王子','羚羊公主'][id-8])
   assert.notEqual(...data.players)
  }
  await click('#pause');await check('pause');await click('#home')
  console.log(key,sizes.length,'viewports')
 }
 await click('[data-group="经典阵容"]')
 for(const [w,h] of sizes){await size(w,h);await check('eight-cards')}
 await click('[data-group="劲旅"]')
 await click('[data-id="16"]')
 await click('#cpu');await click('[data-group="劲旅"]');await click('[data-id="19"]')
 for(const [w,h] of sizes){await size(w,h);await check('long-names')}
 await click('#sports');await click('[data-game="boxer"]');await tick(2850)
 for(const [w,h] of sizes){await size(w,h);await check('long-score')}
 writeFileSync(new URL('layout'+(classic?'-classic':'')+(compact?'-compact':'')+'.json',out),JSON.stringify({report,issues},null,1))
 console.log('Audited',report.length,'scenes,',report.reduce((n,v)=>n+v.targets,0),'interactive elements')
 if(issues.length)console.log('issues',JSON.stringify(issues.slice(0,24)))
 assert.equal(issues.length,0,'see checks/qa/layout.json')
 console.log('PASS all eight sports at',sizes.length,'sizes, touch targets and text')
}finally{await browser.close()}
