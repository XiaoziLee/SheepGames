// Validate the live roster, player comparisons and triggered specials.
import {chromium} from 'playwright'
import {strict as assert} from 'node:assert'
import {fileURLToPath} from 'node:url'
import fs from 'node:fs'
import {athletes} from '../src/games/athletes.js'
const dir=fileURLToPath(new URL('../checks/profiles/',import.meta.url))
fs.mkdirSync(dir,{recursive:true})
const url=new URL('../dist/SheepGames/index.html?stats&player=0',import.meta.url)
const browser=await chromium.launch({args:['--enable-gpu','--ignore-gpu-blocklist','--use-gl=angle','--use-angle=metal']})
try{
 const page=await browser.newPage({offline:true,viewport:{width:1440,height:900},deviceScaleFactor:1,locale:'zh-CN'})
 const errors=[],report={}
 page.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
 page.on('request',req=>{if(!req.url().startsWith('file:')&&!req.url().startsWith('data:'))errors.push(req.url())})
 page.on('console',msg=>{if(['error','warning'].includes(msg.type())){console.log(msg.text().slice(0,1200));if(msg.type()==='error')errors.push(msg.text().slice(0,220))}})
 const at=new Date('2026-01-01T00:00:00Z')
 await page.clock.install({time:at})
 await page.clock.pauseAt(new Date(at.getTime()+1000))
 await page.goto(url.href)
 for(let i=0;i<240&&await page.isVisible('#loading');i++)await page.clock.fastForward(20)
 assert.equal(await page.isVisible('#loading'),false,await page.innerText('#loading'))
 await page.evaluate(()=>document.fonts.ready)

 const advance=ms=>page.clock.fastForward(ms)
 const click=async s=>{await page.click(s);await advance(33)}
 const pick=n=>click('[data-id="'+n+'"]')
 const snap=async key=>{
  await advance(20)
  assert.deepEqual(errors,[])
  const state=await page.evaluate(()=>window.sceneCost)
  report[key]=state
  console.log(key,state.mode,state.kind,state.players.map(p=>p.join(' ')).join(' / '),state.calls)
  await page.screenshot({path:dir+key+'.jpg',quality:91})
 }
 const open=async id=>{await click('#sports');await click('[data-game="'+id+'"]');await advance(32)}
 const home=async()=>{await click('#pause');await click('#home')}
 await click('#duo');await pick(5);await click('#cpu');await pick(6);await click('#human')
 const names=Object.values(athletes).map(a=>a.name)
 for(const [width,height] of [[1152,720],[582,610],[390,844],[320,568],[844,390]]){
  await page.setViewportSize({width,height});await advance(90)
  await snap('size-'+width)
  assert(await page.evaluate(()=>[...document.querySelectorAll('#lineup button')].every(b=>b.getBoundingClientRect().left>=0&&b.getBoundingClientRect().right<=innerWidth)))
  await click('#compare')
  await snap('compare-'+width)
  const values=await page.locator('#ratings b').allTextContents()
  assert.equal(values.length,10)
  assert.equal(values.reduce((sum,v)=>sum+Number(v),0),72)
  assert.deepEqual(await page.locator('#portraits strong').allTextContents(),['懒羊羊','暖羊羊'])
  assert(await page.evaluate(()=>document.getElementById('skills').scrollWidth<=document.getElementById('skills').clientWidth+1))
  await click('#closeSkills')
 }
 await page.setViewportSize({width:1152,height:720});await advance(50);await pick(0);await click('#compare')
 for(let i=0;i<names.length;i++){
  assert.equal(await page.locator('#portraits strong').first().innerText(),names[i])
  assert.equal(await page.locator('#human em').innerText(),await page.locator('#abilities h3').first().innerText())
  await click('button[aria-label="蓝方下一位"]')
 }
 await page.keyboard.press('Escape');await advance(40)
 assert(!(await page.isVisible('#skills')))
 await open('sprint');await page.keyboard.down('KeyS');await advance(3040);await page.keyboard.up('KeyS');await advance(113)
 assert.equal(await page.locator('.teamLine b').first().innerText(),'飞驰起跑')
 await snap('start');await home()
 await pick(1);await open('boxer');await advance(2700)
 const blue=()=>page.evaluate(()=>window.sceneCost.boxers[0])
 const start=await blue()
 await page.keyboard.down('KeyD');await advance(160);await page.keyboard.up('KeyD')
 assert((await blue()).x>start.x+.1)
 assert.equal((await blue()).move,'Guard')
 assert.equal(await page.locator('.teamLine b').first().innerText(),'沸羊羊')
 await page.keyboard.press('KeyH');await advance(230)
 assert.equal((await blue()).move,'Cross')
 assert.equal(await page.locator('.teamLine b').first().innerText(),'重拳连发')
 await snap('punch');await home()
 await pick(3);await open('bird');await advance(3940);await page.keyboard.press('KeyA');await advance(65)
 assert.equal(await page.locator('.teamLine b').first().innerText(),'精准锁定')
 await snap('precision');await home()
 assert.deepEqual(errors,[])
 console.log('PASS 50 athletes, 5 viewports, compare, swap, keyboard and skill badges')
}finally{await browser.close()}
