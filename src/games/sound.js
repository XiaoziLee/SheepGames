import cuts from '../../assets/audio/contact.json'
const $=id=>document.getElementById(id)
const defaults={music:56,sfx:84,motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,rumble:true}
let prefs={}
try{
 const old=localStorage.getItem('sheep.audio')==='off'
 prefs=JSON.parse(localStorage.getItem('sheep.mix')||'null')||{music:old?0:defaults.music,sfx:old?0:defaults.sfx}
}catch{}
for(const [key,v] of Object.entries(defaults)){
 if(typeof prefs[key]!==typeof v||typeof v==='number'&&!(prefs[key]>=0&&prefs[key]<=100))prefs[key]=v
}
const restore={...defaults}
let ctx,fx,score,duck,master,bank,samples,mode='preview',silent=false,unavailable=false
let variation=0
export const cameraMotion=()=>prefs.motion
export const haptics=()=>prefs.rumble

function mix(){
 if(!ctx)return
 const now=ctx.currentTime
 const level=mode==='running'?.32:mode==='paused'?.10:mode==='result'?.22:.42
 score.gain.setTargetAtTime(level*prefs.music/100,now,.026)
 fx.gain.setTargetAtTime(prefs.sfx/100,now,.008)
 master.gain.setTargetAtTime(silent||document.hidden?0:.91,now,.007)
}
export function sceneSound(next){
 mode=next
 mix()
}
function init(){
 ctx=new AudioContext({latencyHint:'interactive'})
 const bus=(dest,gain=1)=>{
  const a=ctx.createGain()
  a.gain.value=gain;a.connect(dest)
  return a
 }
 const compressor=ctx.createDynamicsCompressor()
 compressor.threshold.value=-7;compressor.knee.value=5;compressor.ratio.value=12
 compressor.attack.value=.002;compressor.release.value=.12
 compressor.connect(ctx.destination)
 master=bus(compressor,0);fx=bus(master,0);duck=bus(master);score=bus(duck,0)
 const load=key=>{
  const raw=atob(bank[key]),bytes=new Uint8Array(raw.length)
  for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
  return ctx.decodeAudioData(bytes.buffer)
 }
 const failed=()=>{unavailable=true;refresh()}
 load('contact.wav').then(b=>{samples=b},failed)
 load('stadium.mp3').then(buffer=>{
  const loop=ctx.createBufferSource()
  loop.buffer=buffer;loop.loop=true
  loop.loopEnd=Math.min(48,buffer.duration)
  loop.connect(score);loop.start()
 },failed)
 bank=null
 mix()
}
export function unlock(){
 if(!bank&&!ctx||document.hidden||!window.AudioContext||unavailable&&!ctx)return
 if(navigator.userActivation&&!navigator.userActivation.hasBeenActive)return
 try{
  if(!ctx)init()
  if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(()=>{})
 }catch{unavailable=true;refresh()}
}
function refresh(){
 $('audioButton').classList.toggle('silent',silent||!prefs.music&&!prefs.sfx)
 for(const [key,id,title] of [['music','music','音乐'],['sfx','mute','音效']]){
  const level=$(key+'Level'),value=prefs[key]
  level.value=value;level.nextElementSibling.textContent=value+'%'
  $(id).setAttribute('aria-pressed',String(!silent&&value>0))
  $(id).textContent=title+(!silent&&value?'开':'关')
 }
 for(const id of ['motion','rumble'])$(id).setAttribute('aria-pressed',String(prefs[id]))
 $('mixInfo').textContent=unavailable||!window.AudioContext?'此浏览器未能载入全部声音':silent?'已静音，按 M 键恢复':'M 静音或恢复　·　V 切换光影'
}
function update(){
 try{
  localStorage.setItem('sheep.mix',JSON.stringify(prefs))
  localStorage.setItem('sheep.audio',prefs.sfx?'on':'off')
 }catch{}
 refresh();mix()
}
export function initSound(){
 const el=$('audioBank')
 bank=JSON.parse(el.textContent);el.remove()
 for(const name of ['pointerdown','pointerup','keydown','click'])addEventListener(name,unlock,true)
 document.addEventListener('visibilitychange',()=>{
  mix()
  if(document.hidden)ctx?.suspend().catch(()=>{})
  else if(ctx)unlock()
 })
 addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||e.code!=='KeyM')return
  silent=!silent;refresh();mix()
 })
 for(const b of document.querySelectorAll('[data-mixer]'))b.onclick=()=>$('mixer').showModal()
 $('mixerClose').onclick=()=>$('mixer').close()
 for(const [key,id] of [['music','music'],['sfx','mute']]){
  $(id).onclick=()=>{
   if(prefs[key]&&!silent){restore[key]=prefs[key];prefs[key]=0}
   else prefs[key]=prefs[key]||restore[key]
   silent=false;update()
   if(key==='sfx'&&prefs[key])sound('ready')
  }
  $(key+'Level').oninput=e=>{
   const value=Number(e.target.value)
   if(value)restore[key]=value
   prefs[key]=value;silent=false;update()
  }
  if(key==='sfx')$(key+'Level').onchange=()=>sound('ready')
 }
 for(const id of ['motion','rumble'])$(id).onclick=()=>{prefs[id]=!prefs[id];update()}
 refresh()
}

// Each cut starts at the transient. The soft onset of the swing uses its own cut.
// Timing is scheduled on the audio clock, independent of the animation frame rate.
function sample(key,gain,rate=1,pan=0,delay=0){
 if(!samples||!prefs.sfx||silent||ctx.state!=='running')return
 const source=ctx.createBufferSource(),g=ctx.createGain()
 const [offset,length]=cuts[key]
 source.buffer=samples;source.playbackRate.value=rate;g.gain.value=gain
 source.connect(g)
 if(pan&&ctx.createStereoPanner){
  const node=ctx.createStereoPanner()
  node.pan.value=pan;g.connect(node).connect(fx)
 }else g.connect(fx)
 source.start(ctx.currentTime+delay,offset,length)
}
function makeRoom(strength){
 if(!ctx||!prefs.sfx||silent)return
 const now=ctx.currentTime,g=duck.gain
 g.cancelScheduledValues(now)
 g.setTargetAtTime(1-.70*strength,now,.004)
 g.setTargetAtTime(1,now+.056+.044*strength,.070)
}
const strikes={
 clear:[['strings',.88,1.04],['tip',.24,1.12]],
 drop:[['strings',.30,1.18],['tip',.34,1.55]],
 smash:[['strings',1.03,.91],['slap',.48,.78,.006],['air',.21,1.5,.006]],
 weak:[['tip',.38,.97]],
 serve:[['strings',.51,1.05]],
 toss:[['bump',.48,1.33]],
 receive:[['bump',.68,1.09],['slap',.31,.77]],
 spike:[['slap',.87,.94],['bump',.53,.88,.006]],
 slam:[['slap',1.06,.92],['bump',.73,.69,.007],['air',.22,1.06]],
 block:[['slap',.76,.69],['mitt',.75,1.17,.016]],
 bounce:[['bump',.48,.81]],
 guard:[['cover',.54,1.19],['mitt',.31,.8]],
 jab:[['mitt',.66,1.15],['punch',.53,1.3]],
 heavy:[['punch',.94,.91],['mitt',.63,.81,.008]],
 counter:[['punch',.98,.99],['slap',.47,.73],['cover',.39,1.36,.022]],
 step:[['shoe',.46,1]],
 dash:[['shoe',.56,1.32],['air',.39,1.68],['shoe',.38,.92,.155]],
 boost:[['shoe',.62,.9],['air',.36,.6]],
 stroke:[['swim',.68,1.02]],
 breath:[['swim',.42,1.35],['air',.12,.83]],
 surge:[['swim',.56,1.32],['air',.29,.63]],
 splash:[['plunge',.87,1],['swim',.46,.91]],
 land:[['mat',.68,.77],['shoe',.55,.86,.015]],
 catch:[['bump',.4,1.19],['tip',.17,1]],
 launch:[['shoe',.44,1.33],['air',.21,1.07]]
}
export function contactSound(e){
 const {type,side,force,perfect}=e
 const pan=side==null?0:side===1?.34:-.34
 const mod=1+Math.sin(++variation*2.4)*.036
 const strength=type==='splash'?force:type==='step'?force:Math.min(1,.5+.52*force)
 if(force>.52||perfect)makeRoom(Math.max(force,.46))
 for(const [key,gain,rate,delay] of strikes[type]||[]){
  sample(key,gain*strength,rate*mod,pan,delay)
 }
 if(perfect&&!['splash','stroke','step'].includes(type))sound('sweet')
}
export function sound(type='step'){
 if(!ctx||silent||!prefs.sfx||ctx.state!=='running')return
 function note(hz,length,amp,shift=0,end=hz,wave='sine'){
  const osc=ctx.createOscillator(),volume=ctx.createGain(),t=ctx.currentTime+shift
  osc.type=wave
  osc.frequency.setValueAtTime(hz,t);osc.frequency.exponentialRampToValueAtTime(end,t+length)
  volume.gain.setValueAtTime(.0001,t);volume.gain.exponentialRampToValueAtTime(amp,t+.008)
  volume.gain.exponentialRampToValueAtTime(.0001,t+length)
  osc.connect(volume);volume.connect(fx);osc.start(t);osc.stop(t+length+.015)
 }
 switch(type){
  case 'win':for(const [i,hz] of [523,659,784,1046].entries())note(hz,.43,.095,.11*i,hz,'triangle');break
  case 'loss':note(392,.29,.098,0,330);note(262,.43,.1,.18);break
  case 'ready':note(580,.17,.073);break
  case 'start':note(886,.28,.09);note(1329,.29,.028);break
  case 'sweet':note(738,.12,.07);note(1107,.18,.06,.05);break
  case 'point':note(554,.22,.09);note(831,.27,.08,.084);break
  case 'miss':note(219,.21,.06,0,132);break
  case 'swish':sample('air',.24,1.35);break
  case 'step':sample('tip',.19,1.4);break
 }
}
