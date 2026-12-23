import {chromium} from 'playwright'
import {strict as assert} from 'node:assert'
import {fileURLToPath} from 'node:url'
import fs from 'node:fs'
const dir=fileURLToPath(new URL('../checks/festival/',import.meta.url))
fs.mkdirSync(dir,{recursive:true})
const b=await chromium.launch({args:['--enable-gpu','--ignore-gpu-blocklist','--use-gl=angle','--use-angle=metal']})
const flag=k=>process.argv.includes('--'+k)
try{
 const wide={width:1360,height:850},phone={width:390,height:844},land={width:844,height:390}
 const p=await b.newPage({viewport:wide,offline:true,locale:'zh-CN',hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message.slice(0,180));console.log(e.stack.slice(0,500))})
 p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,600));errors.push(m.text().slice(0,120))}})
 p.on('request',r=>{if(/^http/.test(r.url()))errors.push(r.url())})
 p.setDefaultTimeout(10000)
 const startDate=new Date('2026-01-01T00:00:00Z')
 if(!flag('live'))await p.clock.install({time:startDate})
 const url=new URL('../dist/SheepGames/index.html?stats',import.meta.url)
 if(flag('pads'))await p.addInitScript(()=>{
  window.pads=[0,1].map(index=>({mapping:'standard',index,axes:[0,0],buttons:Array.from({length:17},()=>({pressed:false}))}))
  Object.defineProperty(navigator,'getGamepads',{value:()=>window.pads})
 })
 await p.goto(url.href)
 await p.waitForSelector('#loading',{state:'hidden',timeout:24000})
 await p.evaluate(()=>document.fonts.ready)
 if(!flag('live'))await p.clock.pauseAt(new Date(startDate.getTime()+30000))
 const next=ms=>p.clock.fastForward(ms)
 const info=()=>p.evaluate(()=>window.sceneCost)
 const shot=async n=>{await next(21);await p.screenshot({path:dir+(flag('phone')?'phone-':flag('duo')?'duo-':'')+n+'.jpg',quality:94});console.log(n,(await info()).time.toFixed(2),(await info()).triangles)}
 const click=async s=>{await p.click(s);await next(33)}
 const open=async id=>{await click('#sports');await click('[data-game="'+id+'"]');await next(32)}
 const home=async()=>{if(!await p.isVisible('#box'))await click('#pause');await click('#home');await next(32)}
 const resize=async size=>{await p.setViewportSize(size);await p.waitForTimeout(90);await next(32);await p.waitForTimeout(40);await next(17)}
 const pick=i=>click('[data-id="'+i+'"]')
 const cat=t=>click('[data-category="'+t+'"]')
 const clip=k=>click('[data-clip="'+k+'"]')
 const at=async t=>{
   const dt=Math.round(1000*(t-(await info()).time))
   if(dt>0)await next(dt)
 }
 const pose=async(t,name)=>{await at(t);await shot(name)}
 await shot('overview')
 if(flag('phone'))await resize({width:340,height:640})
 if(flag('duo'))await click('#duo');await shot('home')
 await click('#sports');await shot('menu');await click('#exit')
 await click('#play')
 await pose(-1.3,'pool')
 await pose(.44,'start')
 await pose(1.44,'swim')
 assert.equal((await info()).beat.k,0)
 await p.tap('#left')
 if(flag('duo'))await p.tap('#left2')
 await next(25);assert.equal((await info()).pose[0][1],10)
 if(flag('duo'))assert.equal((await info()).pose[1][1],10)
 await at(2.13);await p.keyboard.press('d')
 await next(20);assert.equal((await info()).pose[0][2],2)
 await click('#pause');const t=(await info()).time
 await next(1600);assert.equal((await info()).time,t)
 await click('#again')
 await pose(2.41,'swim-2')
 await pose(4.14,'breathing')
 await pose(12.22,'split')
 await home()
 await click('[data-group="经典阵容"]');await pick(5)
 await open('dive');await pose(-1.3,'platform')
 await at(1.29);await p.tap('#center')
 if(flag('duo'))await p.keyboard.press('ArrowDown')
 await pose(2.42,'flip');await p.tap('#left')
 await at(3.67);await p.tap('#center')
 await next(28);assert.equal((await info()).score[0],30)
 await pose(3.99,'stretch')
 await pose(4.55,'entry')
 await home();await click('[data-group="山羊与羚羊"]')
 await pick(10);await shot('princess')
 await open('gym');await pose(.1,'gymnastics')
 await at(1.05);await p.tap('#left')
 await pose(2.3,'balance');await p.tap('#right')
 await next(26);assert.equal((await info()).score[0],20)
 await at(3.46);await p.tap('#center')
 await pose(4,'twist')
 await pose(9.12,'somersault')
 await pose(15.52,'ball')
 await pose(17.6,'catch')
 await next(1400);await shot('result');await home()
 await click('#drill');await cat('体操');await clip('Somersault')
 await click('#beat');await shot('practice')
 assert.deepEqual(errors,[])
 console.log('PASS swim, dive, gym, pause and practice',flag('duo')?'duo':'solo')
}finally{await b.close()}

