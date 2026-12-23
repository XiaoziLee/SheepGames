import {events} from './rules.js'
const $=id=>document.getElementById(id)
const icons={
 swim:['#0e9dc9','','<path d="m16 34 9-18 13-3m-12 5 13 17" stroke-width="7" stroke-linecap="round"/><circle fill="#ffe57b" cx="45" cy="26" r="7"/><path d="M7 39q6 6 13 0t13 0t13 0t12 0M7 49q6 6 13 0t13 0t13 0t12 0" stroke-width="4"/>'],
 dive:['#3f70cf','','<path d="M5 17h21m-12 1v28M24 13q21-11 25 18m-16-12L50 41" stroke-width="5" stroke-linecap="round"/><circle fill="#ffe57b" cx="38" cy="29" r="5"/><path d="M21 50q5 5 11 0t12 0t13 0" stroke-width="4"/>'],
 gym:['#bd55ad','','<circle fill="#ffe483" cx="23" cy="12" r="6"/><path d="m8 37 16-14 17 7 12-14M25 24l8 9-4 17m-5-26 19-12" stroke-width="5" stroke-linecap="round"/><path d="M8 53h47" stroke="#ffe579" stroke-width="4"/>'],
 sprint:['#f26844','交替点按，冲过终点','<path d="M10 41h28M6 49h17M10 34h12" stroke="#ffd059" stroke-width="3"/><path d="M23 13v4l-8 9 12 14h27q1-9-9-9l-9-4z" fill="white"/><path d="m30 20-5 6 9 8 10-3M16 31l10 13h28" stroke="#253f62" stroke-width="3"/><path d="m36 23-5 4m10 0-4 4" stroke="#ff703a" stroke-width="3"/>'],
 lap:['#1a9a90','分配体力，跑完一圈','<g transform="rotate(-27 32 32)"><rect x="5" y="14" width="54" height="36" rx="18" fill="#f5ac43"/><rect x="11" y="20" width="42" height="24" rx="12"/><rect x="17" y="26" width="30" height="12" rx="6" fill="#108574"/><path d="M41 38v12" stroke-width="4"/></g>'],
 bird:['#2284be','看落点，接后场或网前球','<g transform="rotate(35 32 32)"><path d="M23 42 12 13q20-7 40 0L41 42" fill="white"/><path d="M27 39 21 13m11 26V12m5 27 6-26M19 24h26" stroke="#9bdde6"/><path d="M23 39h18v7a9 9 0 0 1-18 0Z" fill="#ffd355"/><path d="M23 42h18" stroke-width="5" stroke="#143c59"/></g>'],
 volley:['#e7962e','先垫球，再起跳扣球','<circle cx="32" cy="32" r="23" fill="white"/><path d="M17 15q5 15 15 17 1-14 18-14Q35 0 17 15M54 26q-17 1-22 6 6 10-1 23 24 0 23-29M22 52q8-9 10-20-11 11-23 3 0 10 13 17" fill="#2777b4"/><path d="M32 32q1-10 16-13l6 8q-16 0-22 5M32 32q-5 10-11 19l9 4q9-12 2-23M32 32Q20 28 17 15l-7 9q5 11 22 8" fill="#ffc739"/>'],
 boxer:['#7352ac','闪开对手的拳，再反击','<g transform="rotate(20 32 32)"><path d="M21 42V22Q20 7 35 7t15 15q0 17-7 22Z" fill="#ff604c"/><path d="M35 32q-8 0-11-6-5-7-10 0t9 19h19l4-7" fill="#e8404c"/><rect x="21" y="43" width="23" height="11" rx="3" fill="#fffbe9"/><path d="M30 14q8-6 13 1" stroke-width="4"/></g>']
}
let ctx,enabled=true
try{enabled=localStorage.getItem('sheep.audio')!=='off'}catch{}
export function unlock(){
 if(!enabled||!window.AudioContext)return
 try{ctx??=new AudioContext();if(ctx.state==='suspended')ctx.resume().catch(()=>{})}catch{}
}
export function sound(type='step'){
 if(!ctx||!enabled||ctx.state!=='running')return
 function note(hz,length,amp,shift=0,end=hz,wave='sine'){
  const osc=ctx.createOscillator(),volume=ctx.createGain(),t=ctx.currentTime+shift
  osc.type=wave
  osc.frequency.setValueAtTime(hz,t);osc.frequency.exponentialRampToValueAtTime(end,t+length)
  volume.gain.setValueAtTime(.0001,t);volume.gain.exponentialRampToValueAtTime(amp,t+.008)
  volume.gain.exponentialRampToValueAtTime(.0001,t+length)
  osc.connect(volume);volume.connect(ctx.destination);osc.start(t);osc.stop(t+length+.015)
 }
 function rush(long,high,low,amp){
  const len=Math.floor(ctx.sampleRate*long),b=ctx.createBuffer(1,len,ctx.sampleRate)
  const data=b.getChannelData(0)
  for(let n=0;n<len;n++)data[n]=(Math.random()*2-1)*(1-n/len)**2*Math.min(n/390,1)
  const fx=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=ctx.createGain()
  fx.buffer=b;g.gain.value=amp;filter.type='bandpass'
  filter.frequency.value=high;filter.frequency.exponentialRampToValueAtTime(low,ctx.currentTime+long*.86)
  fx.connect(filter).connect(g).connect(ctx.destination);fx.start()
 }
 switch(type){
  case 'stroke':rush(.32,2150,380,.29);note(216,.14,.044,.02,462);break
  case 'splash':rush(.93,3600,490,.52);note(124,.46,.15,0,46);for(let j=0;j<4;j++)note(240+j*107,.13,.052,.09+j*.058,532+j*88);break
  case 'breath':rush(.3,454,3150,.22);break
  case 'land':rush(.34,925,143,.41);note(157,.23,.16,0,55);break
  case 'win':for(const [i,hz] of [523,659,784,1046].entries())note(hz,.43,.095,.11*i,hz,'triangle');break
  case 'loss':note(392,.29,.098,0,330);note(262,.43,.1,.18);break
  case 'ready':note(580,.17,.073);break
  case 'start':note(886,.28,.09);note(1329,.29,.028);break
  case 'hit':note(320,.09,.08,0,100,'triangle');note(1250,.13,.034,.025,902);break
  case 'sweet':note(738,.12,.07);note(1107,.18,.06,.05);break
  case 'guard':note(164,.13,.12,0,81,'triangle');note(680,.086,.03);break
  case 'power':note(295,.34,.075,0,1180,'triangle');note(880,.27,.046,.14);break
  case 'swish':note(470,.13,.04,0,61,'triangle');break
  case 'heavy':note(177,.3,.225,0,36,'triangle');note(99,.22,.11,.03,56);break
  case 'point':note(554,.22,.09);note(831,.27,.08,.084);break
  case 'jab':note(140,.21,.22,0,45,'triangle');break
  case 'miss':note(219,.21,.06,0,132);break
  default:note(152,.103,.072,0,70)
 }
}
function read(){
 try{return JSON.parse(localStorage.getItem('sheep.party.results')||'{}')||{}}catch{return {}}
}
let data=read()
export function record(id,won,time){
 const old=data[id]||{wins:0,best:0,plays:0}
 old.plays++;if(won)old.wins++
 if(time&&(!old.best||old.best>time))old.best=time
 data[id]=old
 try{localStorage.setItem('sheep.party.results',JSON.stringify(data))}catch{}
 return time?'个人最佳 '+old.best.toFixed(2)+' 秒':'已赢 '+old.wins+' 场，共 '+old.plays+' 场'
}
export function lobby(start){
 const d=$('choose')
 const update=()=>{$('mute').textContent=enabled?'音效开':'音效关';$('mute').setAttribute('aria-pressed',String(enabled))}
 $('mute').onclick=()=>{
  enabled=!enabled;update()
  try{localStorage.setItem('sheep.audio',enabled?'on':'off')}catch{}
  unlock();sound('ready')
 }
 update()
 $('sports').onclick=()=>{
  $('options').replaceChildren()
  for(const [key,{title,hint}] of Object.entries(events)){
   const el=document.createElement('button'),[color,,art]=icons[key],stats=document.body.classList.contains('duo')?null:data[key]
   const info=stats?.best?stats.best.toFixed(2)+' 秒':stats?stats.wins+' 胜':key==='gym'?'3 套':key==='dive'?'3 跳':key==='boxer'?'45 秒':['bird','volley'].includes(key)?'先得 3 分':'计时赛'
   el.dataset.game=key
   el.innerHTML='<svg viewBox="0 0 64 64" style="background:'+color+';stroke:white">'+art+'</svg><span><strong>'+title+'</strong>'+hint+'</span><b>'+info+'</b><i>›</i>'
   el.onclick=()=>{d.close();start(key)}
   $('options').append(el)
  }
  d.showModal()
 }
 $('exit').onclick=()=>d.close()
}
