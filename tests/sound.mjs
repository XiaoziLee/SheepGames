import {chromium} from 'playwright'
import {strict as assert} from 'node:assert'
import {pathToFileURL} from 'node:url'
import cuts from '../assets/audio/contact.json' with {type:'json'}
const browser=await chromium.launch({args:['--enable-gpu','--ignore-gpu-blocklist','--use-gl=angle','--use-angle=metal']})
const entry=process.argv[2]?pathToFileURL(process.argv[2]):new URL('../dist/SheepGames/index.html',import.meta.url)
entry.search='?stats'
const faults=[]
try{
 const p=await browser.newPage({viewport:{width:390,height:844},offline:true,hasTouch:true})
 p.on('pageerror',e=>faults.push(e.message))
 p.on('console',e=>{if(e.type()==='error')faults.push(e.text().slice(0,140))})
 p.on('request',r=>{if(/^https?:/.test(r.url()))faults.push(r.url())})
 await p.addInitScript(()=>{
  // Attach a passive meter to the exact final output. Do not record microphone or system sound.
  const nativeConnect=AudioNode.prototype.connect
  const nativeStart=AudioBufferSourceNode.prototype.start
  window.voices=[];window.pulses=[]
  AudioNode.prototype.connect=function(target,...rest){
   if(target===this.context.destination){
    window.audioCtx=this.context
    window.meter=this.context.createAnalyser()
    meter.fftSize=8192
    nativeConnect.call(this,meter)
   }
   return nativeConnect.call(this,target,...rest)
  }
  AudioBufferSourceNode.prototype.start=function(...args){
   voices.push({offset:args[1]??0,loop:this.loop,duration:this.buffer.duration,at:this.context.currentTime})
   return nativeStart.apply(this,args)
  }
  window.level=()=>{
   const data=new Float32Array(meter.fftSize)
   meter.getFloatTimeDomainData(data)
   return Math.sqrt(data.reduce((s,x)=>s+x*x,0)/data.length)
  }
  const pad={mapping:'standard',index:0,axes:[0,0],buttons:Array.from({length:17},()=>({pressed:false})),
    vibrationActuator:{playEffect:(kind,opts)=>{pulses.push([kind,opts]);return Promise.resolve('complete')}}}
  Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]})
 })
 const t=new Date('2026-01-01T00:00:00Z')
 await p.clock.install({time:t})
 await p.goto(entry.href,{timeout:90000})
 await p.waitForSelector('#loading',{state:'hidden',timeout:60000})
 await p.clock.pauseAt(new Date(+t+100000))
 const next=ms=>p.clock.fastForward(ms)
 const click=async selector=>{await p.tap(selector);await next(22)}
 const reading=async(ms=310)=>{await p.waitForTimeout(ms);return p.evaluate(()=>level())}
 const stats=()=>p.evaluate(()=>sceneCost)
 const fired=key=>p.evaluate(offset=>voices.filter(v=>!v.loop&&Math.abs(v.offset-offset)<.00001).length,cuts[key][0])
 await click('#audioButton')
 await p.waitForFunction(()=>window.voices.some(v=>v.loop)&&audioCtx.state==='running',null,{timeout:9000,polling:40})
 const song=await p.evaluate(()=>voices.find(v=>v.loop))
 assert(Math.abs(song.duration-48)<.04,JSON.stringify(song))
 const a=await reading()
 assert(a>.003,'background track is silent')
 const portraits=()=>p.evaluate(()=>[...document.querySelectorAll('#roster img')].map(img=>img.src))
 const cartoon=await portraits()
 await p.keyboard.press('v');await next(25)
 assert.equal(await p.getAttribute('#look','aria-pressed'),'false')
 const studio=await portraits()
 assert.equal(studio.filter((image,i)=>image!==cartoon[i]).length,50)
 await click('#look')
 assert.equal(await p.getAttribute('#look','aria-pressed'),'true')
 assert((await portraits()).every((image,i)=>image===cartoon[i]))
 for(const [width,height] of [[320,568],[375,667],[568,320],[844,390],[768,1024],[1440,900]]){
  await p.setViewportSize({width,height});await next(30)
  assert.deepEqual(await p.evaluate(()=>[...mixer.querySelectorAll('button,input')].filter(b=>{
   const r=b.getBoundingClientRect()
   return r.x<0||r.right>innerWidth||r.y<0||r.bottom>innerHeight||!b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
  }).map(b=>b.id)),[],width+'x'+height)
 }
 await p.focus('#musicLevel');await p.keyboard.press('ArrowLeft')
 assert.equal(await p.inputValue('#musicLevel'),'55')
 await click('#music')
 assert(await reading()<.0001)
 await click('#mute');await click('#music')
 assert(await reading()>.003)
 await p.keyboard.press('m');assert(await reading()<.0001)
 await p.keyboard.press('m');assert(await reading()>.003)
 await click('#music');await click('#mute')
 await click('#mixerClose');await click('#duo')
 await click('#sports');await click('[data-game="boxer"]')
 await next(2750);await reading()
 const before=await fired('punch')
 await p.keyboard.press('KeyH');await next(430)
 assert.equal(await fired('punch'),before)
 await next(45)
 const b=await reading(56)
 assert(b>.001,'missing punch audio at contact '+b)
 assert.equal(await fired('punch'),before+1)
 assert((await p.evaluate(()=>pulses)).some(([kind,v])=>kind==='dual-rumble'&&v.duration>60))
 const result=await stats()
 await next(30)
 assert.equal((await stats()).players[0][2],result.players[0][2],'contact frame did not hold')
 await next(235)
 assert.notEqual((await stats()).players[0][2],result.players[0][2])
 await click('#pause');await click('#box [data-mixer]')
 await click('#motion');await click('#rumble');await click('#mute')
 await p.keyboard.press('Space');assert.equal((await stats()).mode,'paused')
 if(!await p.isVisible('#mixer'))throw Error('lost mixer')
 if(await p.getAttribute('#mute','aria-pressed')==='true')await click('#mute')
 await click('#mixerClose');await click('#again')
 await next(1050)
 await p.keyboard.press('KeyH');await next(480)
 assert.equal(await fired('punch'),before+1)
 assert(await reading(42)<.0001)
 await click('#pause');await click('#home')
 await click('#audioButton');await click('#music');await click('#mute');await click('#mixerClose')
 assert.equal(await p.evaluate(()=>voices.filter(v=>v.loop).length),1)
 const stored=await p.evaluate(()=>JSON.parse(localStorage.getItem('sheep.mix')))
 assert.equal(stored.motion,false);assert.equal(stored.rumble,false);assert.equal(stored.music,55)
 await click('#sports');await click('[data-game="bird"]')
 await next(2950)
 const initial=await fired('strings')
 const advanceTo=async fraction=>{const s=await stats();await next(Math.round((fraction-s.phase)*1533))}
 await advanceTo(.7)
 await p.keyboard.press('KeyD')
 assert.equal(await fired('strings'),initial)
 await advanceTo(1.01)
 assert.equal(await fired('strings'),initial+1)
 assert.deepEqual(faults,[])
 console.log('PASS music loop',song.duration,'seconds, output RMS',a,'punch RMS',b,'mute, mix, 50 portraits in two styles, hit stop, gamepad, 6 layouts, no HTTP')
}finally{await browser.close()}
