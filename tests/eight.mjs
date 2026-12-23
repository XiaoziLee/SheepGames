import {Festival} from '../src/games/festival.js'
import {chromium} from 'playwright'
import {strict as assert} from 'node:assert'
import {fileURLToPath} from 'node:url'
import fs from 'node:fs'
const dir=fileURLToPath(new URL('../checks/matches/',import.meta.url))
fs.mkdirSync(dir,{recursive:true})
const b=await chromium.launch({args:['--enable-gpu','--ignore-gpu-blocklist','--use-gl=angle','--use-angle=metal']})
const flag=k=>process.argv.includes('--'+k)
try{
 const wide={width:1152,height:720},phone={width:390,height:844},land={width:844,height:390}
 const p=await b.newPage({viewport:wide,offline:true,locale:'zh-CN',hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message.slice(0,180));console.log(e.stack.slice(0,500))})
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,180))})
 p.on('request',r=>{if(/^http/.test(r.url()))errors.push(r.url())})
 p.setDefaultTimeout(10000)
 const startDate=new Date('2026-01-01T00:00:00Z')
 if(!flag('live'))await p.clock.install({time:startDate})
 const url=new URL('../dist/SheepGames/index.html?stats',import.meta.url)
 if(!flag('tie'))url.searchParams.set('player',0)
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
 const shot=async n=>{await next(21);await p.screenshot({path:dir+n+'.jpg',quality:94});console.log(n,JSON.stringify(await info()))}
 const click=async s=>{await p.click(s);await next(33)}
 const open=async id=>{await click('#sports');await click('[data-game="'+id+'"]');await next(32)}
 const home=async()=>{if(!await p.isVisible('#box'))await click('#pause');await click('#home');await next(32)}
 const resize=async size=>{await p.setViewportSize(size);await p.waitForTimeout(90);await next(32);await p.waitForTimeout(40);await next(17)}
 const pick=i=>click('[data-id="'+i+'"]')
 const cat=t=>click('[data-category="'+t+'"]')
 const clip=k=>click('[data-clip="'+k+'"]')
 if(flag('pads')){
  const hold=async(i,b,down)=>{await p.evaluate(([i,b,d])=>{window.pads[i].buttons[b].pressed=d},[i,b,down]);await next(43)}
  const hit=async(i,b)=>{await hold(i,b,true);await hold(i,b,false)}
  await next(45)
  assert.match(await p.innerText('#padStatus'),/× 2/)
  await hit(0,5);assert.equal((await info()).players[0][0],'沸羊羊')
  await hit(0,9);assert(await p.isVisible('#choose'))
  const visit=async(btn,key)=>{
   await hit(0,btn)
   assert.equal(await p.locator('#choose .padFocus').getAttribute('data-game'),key)
  }
  // Start at the left of the first row and traverse all eight options.
  await visit(13,'swim');await visit(15,'dive');await visit(13,'sprint')
  await visit(14,'gym');await visit(13,'lap');await visit(15,'bird')
  await visit(13,'boxer');await visit(14,'volley')
  await visit(12,'lap');await visit(12,'gym');await visit(12,'swim')
  await hit(0,12);assert(await p.isVisible('#series.padFocus'))
  await resize(phone)
  for(const k of ['swim','dive','gym','sprint','lap','bird','volley','boxer'])await visit(13,k)
  await visit(12,'volley');await visit(12,'bird');await visit(12,'lap');await visit(12,'sprint')
  await hit(0,0);await resize(wide)
  assert.equal((await info()).kind,'sprint')
  assert.equal((await info()).mode,'running')
  await hold(0,0,true);await next(Math.round(-1000*(await info()).time)+55);await hold(0,0,false)
  assert.match(await p.innerText('#feedback'),/完美起跑/)
  await hit(0,9);assert(await p.isVisible('#box'))
  await hit(0,1);assert.equal((await info()).view,'home')
  await click('#duo');await hit(1,5);assert.equal((await info()).players[1][0],'机械羊')
  await shot('pad-selection')
  await click('#play');await next(3070)
  for(let j=0;j<14;j++){
   await hold(0,j%2?14:15,true)
   if(j%3===0)await hit(1,j%2?2:1)
   await hold(0,j%2?14:15,false);await next(52)
  }
  await shot('pad-duo')
  assert((await info()).score[0]>(await info()).score[1])
  await p.evaluate(()=>{window.first=window.pads[0];window.pads[0]=null});await next(75);assert(await p.isVisible('#box'))
  await hit(1,9);assert.equal((await info()).mode,'running')
  await hold(1,2,true);assert(await p.isVisible('#left2.held'));await hold(1,2,false)
  await p.evaluate(()=>{window.pads[0]=window.first;window.pads.reverse()});await next(75)
  await hold(1,2,true);assert(await p.isVisible('#left.held'));await hold(1,2,false)
  await p.evaluate(()=>{window.pads.reverse();window.pads.pop()});await next(75);assert(await p.isVisible('#box'))
  await home()
  await open('boxer');await next(2900)
  await hit(0,2);await next(220);assert.deepEqual((await info()).score,[12,11])
  await home()
  console.log('PASS simulated Gamepad API navigation, two players, press, hold, release and disconnect')
 }else if(flag('tie')){
  await click('#duo');await click('#sports');await click('#series')
  for(const k of ['sprint','bird','swim','volley','dive','lap','boxer','gym']){
   assert.equal((await info()).kind,k)
   if(k==='bird'){await next(3850);await p.keyboard.press('KeyA')}
   await next(95000);assert(await p.isVisible('#box'));console.log(k,await p.innerText('#label'));await click('#again')
  }
  await next(1500);await shot('duo-tie');assert.equal(await p.innerText('#champion'),'双方平手！')
  await click('#leave');assert.equal((await info()).view,'home')
 }else if(flag('duo')){
  await resize({width:582,height:610})
  await click('#duo');await pick(4);await click('#cpu');await pick(6);await shot('duo-selection')
  await open('bird');await next(3720);await shot('duo-badminton')
  await p.keyboard.press('KeyA');await next(430);await next(930);await shot('duo-jump-smash')
  assert((await info()).high&&(await info()).side===1)
  await p.keyboard.press('ArrowDown');await next(475);await shot('duo-smash')
  await home()
  await resize(wide)
  await open('volley');await next(3960);await p.keyboard.press('KeyA')
  await next(1110);await shot('set')
  await next(1460);await shot('spike');assert.equal((await info()).state,'spike')
  await p.keyboard.press('KeyA');await p.keyboard.press('ArrowLeft')
  await next(504);await shot('block')
  await next(630);await shot('block-point')
  assert.deepEqual((await info()).score,[0,1]);await home()
  await open('boxer');await next(2860)
  await p.keyboard.press('KeyL');await next(316);await p.keyboard.press('KeyG');await next(218);await shot('dodge')
  await p.keyboard.press('KeyH');await next(272);await shot('counter')
  assert.deepEqual((await info()).score,[12,8]);await home()
  await resize(land);await open('lap');await next(5520);await shot('duo-lap');await home()
  await resize({width:320,height:568});await shot('duo-small')
  await open('sprint');await next(600);await shot('duo-start')
  await home();await click('#solo');await resize(wide)
  await open('bird');await next(3900)
  await p.mouse.move(300,390);await p.mouse.down();await p.mouse.move(470,390);await p.mouse.up()
  await next(50);assert.match(await p.innerText('#feedback'),/轻吊/)
  console.log('PASS court gestures, block and counter')
 }else if(flag('live')){
  const report=await p.evaluate(async()=>{
   const list=[],frame=()=>new Promise(resolve=>requestAnimationFrame(resolve))
   async function measure(name){
    let start=await frame(),prev=start,ds=[]
    while(prev-start<2200){
     const now=await frame();ds.push(now-prev);prev=now
    }
    ds.sort((a,b)=>a-b)
    list.push({name,fps:+(ds.length*1000/(prev-start)).toFixed(1),median:ds[ds.length>>1],p95:ds[Math.floor(ds.length*.95)],worst:ds.at(-1),...window.sceneCost})
   }
   await measure('选人')
   document.querySelector('#play').click()
   await measure('预备')
   await measure('短跑')
   for(const id of ['pause','home','duo','sports'])document.getElementById(id).click()
   const enter=performance.now()
   document.querySelector('[data-game=volley]').click()
   const setupMs=performance.now()-enter,opening=window.sceneCost.time
   await measure('四人排球发球')
   Object.assign(list.at(-1),{setupMs,opening})
   if(opening!==0)throw Error('Opening frame skipped')
   await measure('四人排球接球')
   for(const id of ['pause','home','sports'])document.getElementById(id).click()
   document.querySelector('[data-game=boxer]').click()
   await measure('拳台入场')
   const walk=down=>{
    for(const code of ['KeyW','ArrowUp'])document.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true}))
   }
   walk(true)
   const punches=setInterval(()=>{document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyF',bubbles:true}));document.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyF',bubbles:true}))},483)
   try{await measure('拳击对战')}finally{clearInterval(punches);walk(false)}
   if(!list.at(-1).boxers.every(f=>f.stride>1))throw Error('Boxing footwork did not advance')
   return list
  })
  console.log(report)
  fs.writeFileSync(dir+'performance.json',JSON.stringify(report,null,2))
  await p.click('#pause');await p.click('#home')
  await p.waitForFunction(()=>window.sceneCost.view==='home')
  const last=await p.evaluate(()=>window.sceneCost)
  assert.deepEqual(errors,[])
  console.log('PASS real time',last.view)
 }else if(flag('matrix')){
  const events=['sprint','lap','bird','volley','boxer']
  await click('#timeOfDay');await shot('dusk');await click('#timeOfDay')
  for(let i=0;i<8;i++){
   await pick(i)
   for(const k of events){
    await open(k);await next(k==='sprint'||k==='lap'?3130:k==='boxer'?2610:3500)
    assert.equal((await info()).kind,k)
    assert.equal((await info()).mode,'running')
    assert.equal((await info()).players[0][0],['喜羊羊','沸羊羊','灰太狼','机械羊','美羊羊','懒羊羊','暖羊羊','慢羊羊'][i])
    if(k==='sprint'||k==='lap'){
     await p.tap('#left');await next(205);await p.tap('#right');await next(220)
     assert.match(await p.innerText('#feedback'),/连续|保持|放慢/)
    }else if(k==='boxer'){
     await p.tap('#left');await next(240);assert.deepEqual((await info()).score,[12,11])
    }else{
     await next(535)
     assert.ok(await p.isVisible('#left.go'))
     await p.tap('#left');await next(37);assert.ok(await p.isVisible('#left.good'))
    }
    await home()
   }
   console.log('5 events x '+(i+1)+' passed')
  }
  await resize(phone);await click('#sports');await shot('phone-menu');await click('#exit')
  await click('#play');await next(3030)
  for(let j=0;j<=63;j++){
   await p.tap(j%2?'#left':'#right');await next(160)
   if([0,16,37,59].includes(j))await shot('phone-run-'+j)
  }
  await next(1800);assert.ok(await p.isVisible('#box'))
  assert.match(await p.innerText('#label'),/获胜/)
  await click('#again');await next(4600);await home()
  await resize(land);await open('boxer');await next(4180);await shot('landscape-boxing')
  await home()
  await open('volley');await next(3930);await shot('landscape-volleyball')
  await home()
  await resize({width:320,height:568});await shot('small');assert(await p.evaluate(()=>[...document.querySelectorAll('#lineup button')].every(b=>b.getBoundingClientRect().right<=innerWidth&&b.getBoundingClientRect().left>=0)))
  await click('#drill');await cat('田径');await shot('small-practice')
 }else if(flag('tour')){
  await click('#sports');await click('#series')
  for(const [i,name] of ['sprint','bird','swim','volley','dive','lap','boxer','gym'].entries()){
   assert.equal((await info()).kind,name)
   if(['swim','dive','gym'].includes(name)){
    const cues=new Festival(name).list
    for(const c of cues){
     const now=await info()
     if(now.mode==='result')break
     await next(Math.round(1000*(c.at-now.time)))
     await p.keyboard.press(['KeyA','KeyS','KeyD'][c.k])
     await next(28)
     if(c.n===1&&c.round===0&&c.at<2.7)await shot('tour-'+name)
    }
    await next(30000)
   }else if(name==='sprint'||name==='lap'){
    await p.keyboard.down('KeyS');await next(3050);await p.keyboard.up('KeyS')
    for(let k=0;k<160&&!await p.isVisible('#box');k++){
     const extra=await p.innerText('#center span');if(['爆发','压线'].includes(extra))await p.keyboard.press('KeyS')
     await p.keyboard.press(k%2?'KeyA':'KeyD');await next(i?380:165)
     if(k===14||k===53)await shot('tour-'+name+(k===14?'':'-second-half'))
    }
   }else{
    for(let k=0;k<520&&!await p.isVisible('#box');k++){
     await next(name==='boxer'?125:159)
     const m=await info()
     if(name==='boxer'){
      if(await p.innerText('#counter')==='重拳来了！'&&m.players[1][2]>5)await p.keyboard.press('KeyG')
      else if(k%4===0)await p.keyboard.press(k%8===0?'KeyH':'KeyF')
     }else if(m.phase>=.64&&m.phase<.94&&m.side===0){
      if(m.state==='bird')await p.keyboard.press(m.high?'KeyS':k%2?'KeyA':'KeyD')
      if(m.state==='dig')await p.keyboard.press('KeyA')
      if(m.state==='spike')await p.keyboard.press(m.power?'KeyS':'KeyD')
     }
     if(k===24||k===31||k===33||k===26)await shot('tour-'+name+k)
    }
   }
   assert.ok(await p.isVisible('#box'))
   console.log(await p.innerText('#label'),await p.innerText('#copy'));assert.match(await p.innerText('#label'),/获胜/)
   await click('#again')
  }
  await next(320)
  assert.match(await p.innerText('#champion'),/全胜|喜羊羊夺冠/)
  await shot('podium')
  await resize(phone);await shot('portrait-podium')
  await click('#replay');assert.equal((await info()).kind,'sprint')
  await home();await click('#sports');await click('#series')
  for(let i=0;i<8;i++){await next(95000);assert.ok(await p.isVisible('#box'));await click('#again')}
  assert.equal(await p.innerText('#champion'),'获得亚军')
  await click('#leave')
 }else if(flag('all')){
  const names=['喜羊羊','沸羊羊','灰太狼','机械羊','美羊羊','懒羊羊','暖羊羊','慢羊羊']
  const specials=['Wave','Flex','Nod','Boost','Greet','Laugh','Cheer','Think']
  const catalog=JSON.parse(fs.readFileSync(new URL('../src/village/motions.json',import.meta.url)))
  for(const [index,k] of ['sprint','bird','lap','volley','boxer','bird','lap','volley'].entries()){
   await click('#human');await pick(index)
   await click('#cpu');await pick((index+2)%8)
   await open(k);await next(3510)
   assert.deepEqual((await info()).players.map(x=>x[0]),[names[index],names[(index+2)%8]])
   await shot('athlete-'+index)
   await p.keyboard.press('Space');await next(100)
   assert.equal((await info()).mode,'paused')
   await p.keyboard.press('Space');await next(48)
   assert.equal((await info()).mode,'running')
   await home()
  }
  await click('#drill')
  for(const [index,name] of names.entries()){
   await p.selectOption('#actor',String(index));await next(100)
   for(const row of catalog){
    await p.evaluate(({category,id})=>{
     document.querySelector('[data-category="'+category+'"]').click()
     document.querySelector('[data-clip="'+id+'"]').click()
     document.getElementById('beat').click()
    },row)
    await next(42)
    assert.deepEqual((await info()).players[0],[name,row.id==='$'?specials[index]:row.id,row.beat||row.frames/2])
   }
   console.log(name,'33 poses passed')
  }
 }else{
  await shot('selection')
  if(!flag('fast')){
   await click('#sports');await shot('events');await click('#exit')
   await pick(1);await click('#cpu');await pick(3);await shot('athletes')
   await click('#drill');await cat('羽毛球');await clip('Smash');await click('#beat');await shot('practice')
   await click('#back');await click('#play');await shot('start');await next(3612);await shot('running');await home()
   for(const id of ['bird','volley','boxer','lap']){
    await open(id);await next(3820);await shot(id);await home()
   }
   await click('#browse');await shot('stadium');await click('#back')
  }
  await resize(phone);await shot('phone');await click('#drill');await cat('排球');await clip('Spike');await click('#beat');await shot('phone-practice')
  await click('#back');await open('volley');await next(3890);await shot('phone-volleyball');await home()
  await resize(land);await shot('landscape')
 }
 assert.deepEqual(errors,[])
 console.log('PASS offline')
}finally{await b.close()}
