// Smoke-test the exact entry linked from the release. Pass an extracted file or Pages URL.
import {strict as assert} from 'node:assert'
import {chromium} from 'playwright'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
const arg=process.argv[2]
const src=new URL('../dist/SheepGames/index.html',import.meta.url)
const entry=!arg?src:arg.startsWith('https://')?new URL(arg):pathToFileURL(arg)
const local=entry.protocol==='file:'
const hash=buf=>createHash('sha256').update(buf).digest('hex')
const b=await chromium.launch({args:['--enable-gpu','--ignore-gpu-blocklist','--use-gl=angle','--use-angle=metal']})
try{
 const p=await b.newPage({offline:local,locale:'zh-CN',hasTouch:true,viewport:{width:390,height:844}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>{if(/^https?:/.test(r.url())&&r.url()!==entry.href)errors.push(r.url())})
 p.on('console',e=>{if(e.type()==='error'&&!e.location().url.endsWith('/favicon.ico'))errors.push(e.text().slice(0,120))})
 const t=new Date('2026-01-01T00:00:00Z')
 await p.clock.install({time:t})
 const response=await p.goto(entry.href,{timeout:150000})
 if(!local)assert(response.ok(),response.status().toString())
 // Chromium can evict this 60 MiB document from its inspector cache before
 // the page finishes loading. Hash the browser's HTTP cache copy in place.
 const digest=local?hash(readFileSync(entry)):await p.evaluate(async()=>{
  const file=await fetch(location.href,{cache:'force-cache'})
  if(!file.ok)throw Error('HTTP '+file.status)
  const bytes=await crypto.subtle.digest('SHA-256',await file.arrayBuffer())
  return Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('')
 })
 assert.equal(digest,hash(readFileSync(src)))
 await p.waitForSelector('#loading',{state:'hidden',timeout:60000})
 await p.evaluate(()=>document.fonts.ready)
 await p.clock.pauseAt(new Date(+t+180000))
 const step=ms=>p.clock.fastForward(ms)
 const click=async selector=>{await p.tap(selector);await step(32)}
 assert.equal(await p.locator('#roster button').count(),50)
 assert(await p.locator('#roster img').evaluateAll(imgs=>imgs.every(el=>el.naturalWidth===214)))
 assert.match(await p.innerText('#human'),/山羊/)
 assert.match(await p.innerText('#cpu'),/羚羊王子/)
 const logo=await p.locator('.logo').getAttribute('src')
 assert.equal(hash(Buffer.from(logo.split(',')[1],'base64')),hash(readFileSync(new URL('../docs/brand/sheep-games.png',import.meta.url))))
 await click('#play')
 assert.equal(await p.getAttribute('#hud','data-sport'),'swim')
 // Synchronize to the displayed swim clock after its own countdown.
 await step(2700)
 const elapsed=Number.parseFloat(await p.innerText('#timer'))
 await step(Math.round(1000*(1.45-elapsed)))
 assert(await p.isVisible('#left.go'))
 await click('#left')
 assert.match(await p.innerText('#feedback'),/完美/)
 await step(648);await click('#right')
 assert.match(await p.innerText('#feedback'),/2 连/)
 assert.equal(await p.locator('.teamLine b').first().innerText(),'破浪连划')
 await click('#pause')
 const timer=await p.innerText('#timer')
 await step(900);assert.equal(await p.innerText('#timer'),timer)
 await click('#again');await step(410);assert.notEqual(await p.innerText('#timer'),timer)
 await click('#pause');await click('#home')
 await click('#duo');await click('[data-id="10"]')
 assert.equal(await p.getAttribute('#play','data-event'),'gym')
 await click('#sports');await click('#series')
 for(const k of ['sprint','bird','swim','volley','dive','lap','boxer','gym']){
  assert.equal(await p.getAttribute('#hud','data-sport'),k)
  assert(await p.isVisible('#left2'))
  await step(95000)
  assert(await p.isVisible('#box'))
  assert.match(await p.innerText('#copy'),/蓝方.*红方/)
  await click('#again')
 }
 assert.equal(await p.locator('#breakdown span').count(),8)
 await click('#leave')
 assert(await p.isVisible('#play'))
 assert.deepEqual(errors,[])
 console.log('PASS',local?'offline file':'GitHub Pages',digest,'original logo, 50 portraits, touch input, pause/resume, eight events, podium, return')
}finally{await b.close()}
