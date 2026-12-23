import {chromium} from 'playwright'
import {strict as assert} from 'node:assert'
import {fileURLToPath} from 'node:url'
import {athletes} from '../src/games/athletes.js'
import fs from 'node:fs'
const dir=fileURLToPath(new URL('../checks/guests/',import.meta.url))
fs.mkdirSync(dir,{recursive:true})
const b=await chromium.launch({args:['--enable-gpu','--ignore-gpu-blocklist','--use-gl=angle','--use-angle=metal']})
try{
 const wide={width:1360,height:850},phone={width:390,height:844},land={width:844,height:390}
 const p=await b.newPage({viewport:wide,offline:true,locale:'zh-CN',hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message.slice(0,180));console.log(e.stack.slice(0,350))})
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,180))})
 p.on('request',r=>{if(/^http/.test(r.url()))errors.push(r.url())})
 p.setDefaultTimeout(12500)
 const url=new URL('../dist/SheepGames/index.html?stats',import.meta.url)
 const before=Date.now()
 await p.goto(url.href,{timeout:50000})
 await p.waitForSelector('#loading',{state:'hidden',timeout:50000})
 await p.waitForFunction(()=>window.sceneCost?.view==='home')
 console.log('Ready in',Date.now()-before,'ms')
 const pics=await p.locator('#roster button img').evaluateAll(els=>els.map(el=>el.src))
 assert(pics.length===Object.keys(athletes).length&&pics.every(pic=>pic.startsWith('data:image/')))
 fs.writeFileSync(dir+'portraits.json',JSON.stringify(pics))
 const info=()=>p.evaluate(()=>window.sceneCost)
 const shot=async n=>{await p.waitForTimeout(250);await p.screenshot({path:dir+n+'.jpg',quality:95});console.log(n,JSON.stringify(await info()).slice(0,230))}
 const click=async s=>{await p.click(s);await p.waitForTimeout(100)}
 const open=async id=>{await click('#sports');await click('[data-game="'+id+'"]');await p.waitForFunction(k=>window.sceneCost.mode==='running'&&window.sceneCost.kind===k,id)}
 const home=async()=>{if(!await p.isVisible('#box'))await click('#pause');await click('#home')}
 const resize=async size=>{await p.setViewportSize(size);await p.waitForTimeout(150)}
 const pick=async i=>{const btn='[data-id="'+i+'"]';if(!await p.isVisible(btn))await click('[data-group="'+Object.values(athletes)[i].group+'"]');await click(btn)}
 const cat=t=>click('[data-category="'+t+'"]')
 await shot('lobby')
 await click('#compare');await shot('abilities');await click('#closeSkills')
 await pick(10);await shot('antelopes')
 await resize(phone);await shot('phone')
 await resize(land);await shot('landscape')
 await resize(wide)
 if(process.argv.includes('--ui'))process.exitCode=0
 else{
 const ids=Object.values(athletes)
 assert.equal(await p.locator('#roster button').count(),ids.length)
 const groups=await p.locator('#teams button').allTextContents()
 let seen=0
 if(!process.argv.includes('--quick'))for(const g of groups){
  await click('[data-group="'+g+'"]')
  const cards=await p.locator('#roster button:visible').evaluateAll(bs=>bs.map(b=>({name:b.textContent,index:+b.dataset.id,width:b.clientWidth,scroll:b.scrollWidth})))
  for(const card of cards){
   assert.equal(card.name,ids[card.index].name)
   assert(card.scroll<=card.width+2,JSON.stringify(card))
   await pick(card.index)
   await p.waitForFunction(name=>window.sceneCost.players[0][0]===name,card.name)
   seen++
  }
 }
 if(!process.argv.includes('--quick'))assert.equal(seen,ids.length)
 console.log('Picked',seen)
 await click('[data-group="山羊与羚羊"]');await pick(8)
 await click('#cpu');await pick(10);await click('#human')
 await click('#drill')
 await cat('日常');await click('[data-clip="$"]');await shot('stroke')
 await p.selectOption('#actor','49');await click('[data-clip="$"]');await click('#beat');await shot('leap')
 assert.equal((await info()).players[0][1],'PondLeap')
 await p.selectOption('#actor','9');await cat('羽毛球');await click('[data-clip="Smash"]');await click('#beat');await shot('practice-smash')
 await p.selectOption('#actor','10');await cat('排球');await click('[data-clip="Dig"]');await click('#beat');await shot('practice-dig')
 await click('#back');await click('#human');await pick(8)
 for(const k of ['sprint','lap','bird','volley','boxer']){
  if(k==='bird')await pick(9)
  if(k==='volley')await pick(10)
  if(k==='boxer'){await click('[data-group="草原伙伴"]');await pick(48);await click('#cpu');await click('[data-group="狼堡一家"]');await pick(28)}
  await open(k)
  const start=await info()
  if(k==='sprint'||k==='lap'){
   await p.keyboard.down('s');await p.waitForFunction(()=>sceneCost.time>=0);await p.keyboard.up('s')
   for(let j=0;j<9;j++){await p.keyboard.press(j%2?'a':'d');await p.waitForTimeout(k==='lap'?325:148)}
   assert((await info()).score[0]>1)
  }else if(k==='boxer'){
   await p.waitForFunction(()=>sceneCost.time>=0)
   await p.keyboard.press('h')
  }else{
   await p.waitForFunction(()=>['dig','bird'].includes(sceneCost.state)&&sceneCost.phase>.66)
   await p.keyboard.press(k==='volley'?'d':'a')
   await p.waitForTimeout(600)
  }
  await shot(k)
  assert((await info()).time>start.time)
  await home()
 }
 }
 assert.deepEqual(errors,[])
 console.log('Offline OK')
}finally{await b.close()}
