// Replay every event at desktop, small window and both phone orientations.
import {chromium} from 'playwright'
import {strict as assert} from 'node:assert'
import {fileURLToPath} from 'node:url'
import fs from 'node:fs'
const dir=fileURLToPath(new URL('../checks/比例/',import.meta.url))
fs.mkdirSync(dir,{recursive:true})
const url=new URL('../发行/羊羊运动会/index.html?stats&player=0',import.meta.url)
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
 const panels=[]
 const sizes=[[1440,900],[582,610],[844,390],[390,844]]
 const views=async key=>{
  panels.push(key)
  for(const [width,height] of sizes){
   await page.setViewportSize({width,height});await advance(18)
   await snap(key+'-'+width)
   if(key==='分屏')assert.equal(await page.isVisible('#split'),true)
  }
  await page.setViewportSize({width:1440,height:900});await advance(20)
 }
 await click('#duo');await pick(4);await click('#cpu');await pick(6);await click('#human')
 await open('boxer');await advance(2790);await views('拳击');await page.keyboard.press('KeyA');await advance(110);await views('直拳');await home()
 for(const [id,key] of [['sprint','短跑'],['lap','环跑'],['bird','羽毛球'],['volley','排球']]){
  await open(id);await advance(id==='volley'?3960:id==='bird'?3910:3740)
  if(id==='volley'){
   await page.keyboard.press('KeyA');await advance(2610)
   await page.keyboard.press('KeyD');await advance(356)
  }
  await views(key);await home()
 }
 await click('#solo');await open('lap');await advance(19400)
 await views('分屏');await home()
 assert.equal(await page.isVisible('#split'),false)
 const previews=panels.map(key=>'<section>'+sizes.map(([w,h])=>'<a href="'+key+'-'+w+'.jpg"><img alt="'+key+' '+w+' × '+h+'" height="188" src="'+key+'-'+w+'.jpg"></a>').join('')+'</section>')
 fs.writeFileSync(dir+'全项.html','<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>羊羊运动会 · 画幅检查</title><style>body{background:#0b192e;margin:6px;width:max-content}section{display:flex;gap:5px;margin:0 0 5px}img{display:block}</style>'+previews.join(''))
 const board=await browser.newPage({offline:true,viewport:{width:1004,height:1166},deviceScaleFactor:1})
 await board.goto(new URL('../checks/比例/全项.html',import.meta.url).href)
 await board.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())))
 await board.locator('body').screenshot({path:dir+'全项.jpg',quality:94})
 fs.writeFileSync(dir+'画幅.json',JSON.stringify(report,null,1))
 console.log('PASS',panels.length*sizes.length)
}finally{await browser.close()}
