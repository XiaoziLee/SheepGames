import {chromium} from 'playwright'
import {strict as assert} from 'node:assert'
import {fileURLToPath} from 'node:url'
import fs from 'node:fs'
const opt=k=>process.argv.includes('--'+k)
const b=await chromium.launch({args:['--enable-gpu','--ignore-gpu-blocklist','--use-gl=angle','--use-angle=metal']})
const base=opt('before')
const folder=fileURLToPath(new URL('../checks/sculpt/'+(base?'before':'after')+'/',import.meta.url))
fs.mkdirSync(folder,{recursive:true})
try{
 const errors=[]
 const p=await b.newPage({offline:true,locale:'zh-CN',hasTouch:true,deviceScaleFactor:opt('retina')?2:1,viewport:{width:1440,height:900}})
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack.slice(0,280))})
 p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,550));errors.push('WebGL')}})
 p.on('request',r=>{if(/^http/.test(r.url()))errors.push('external')})
 const url=new URL(base?'../checks/sculpt/before/index.html?stats':'../dist/SheepGames/index.html?stats',import.meta.url)
 p.setDefaultTimeout(16000)
 const t=new Date('2026-01-01T00:00:00Z')
 await p.clock.install({time:t})
 await p.goto(url.href)
 await p.waitForSelector('#loading',{state:'hidden',timeout:45000})
 await p.evaluate(()=>document.fonts.ready)
 await p.clock.pauseAt(new Date(t.getTime()+60000))
 const step=(ms=48)=>p.clock.fastForward(ms)
 const click=async s=>{await p.locator(s).click();await step(25)}
 async function shot(name,clip){
  await step(22)
  await p.screenshot({path:folder+name+'.png',clip})
  console.log(name,await p.evaluate(()=>sceneCost.triangles))
 }
 async function resize(width,height){
  await p.setViewportSize({width,height});await p.waitForTimeout(80);await step();await p.waitForTimeout(20);await step(14)
 }
 const pick=id=>click('[data-id="'+id+'"]')
 await pick(8)
 for(let i=0;i<8;i++)await step(98)
 await shot('selection')
 if(!opt('simple')){
  await pick(10)
  for(let i=0;i<12;i++)await step(99)
  await shot('siblings')
  await click('#drill')
  await click('[data-category="日常"]'); await click('[data-clip="Idle"]')
  await resize(1320,1120)
  for (const [i,n] of [[8,'goat'],[9,'prince'],[10,'princess'],[0,'pleasant']]){
   await p.selectOption('#actor',String(i));await step()
   await shot(n,{x:318,y:54,width:684,height:817})
  }
  await click('#back')
  await pick(4);await click('#cpu');await click('[data-group="经典阵容"]');await pick(2);await click('#human')
  await resize(1440,900);await shot('classic')
  await click('[data-group="山羊与羚羊"]');await pick(8);await click('#cpu');await click('[data-group="山羊与羚羊"]');await pick(9);await click('#human')
  await click('#timeOfDay');await shot('dusk');await click('#timeOfDay')
 }
 if(!opt('faces')){
  for(const [w,h] of [[1040,710],[390,844],[340,640],[844,390],[320,568],[768,1024],[1920,1080]]){
   await resize(w,h);await shot('width-'+w)
   const missed=await p.locator('#lineup button:not([hidden]),header button:not([hidden])').evaluateAll(els=>els.filter(e=>{
     const r=e.getBoundingClientRect()
     return r.width&&(r.right>innerWidth+.5||r.bottom>innerHeight+.5||r.left<-.5||r.top<-.5)
   }).map(e=>e.textContent))
   assert.deepEqual(missed,[],w+' × '+h+' control bounds: '+missed.join(', '))
  }
 }
 assert.deepEqual(errors,[])
 console.log('PASS portraits, lighting and selection layout')
}finally{await b.close()}
