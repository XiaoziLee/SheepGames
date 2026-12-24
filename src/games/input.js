import {gamepads} from './gamepad.js'
// Track analog movement separately so walking and punching can overlap.
export function bindInput(canvas,duo,playing,key,pause,steer,explorer){
 const held=new Map()
 const codes=['KeyA','KeyS','KeyD','ArrowLeft','ArrowDown','ArrowRight']
 const boxing=()=>document.getElementById('hud').dataset.sport==='boxer'
 const punches=['KeyF','KeyG','KeyH','KeyJ','KeyK','KeyL']
 const directions=['KeyA','KeyD','KeyW','KeyS','ArrowLeft','ArrowRight','ArrowUp','ArrowDown']
 const vectors=[new Map(),new Map()],pointers=new Map()
 function axis(i,id,x,z,stamp){
  const v=vectors[i],prev=v.get(id)
  if(!playing()||!boxing()||(prev?.[0]??0)===x&&(prev?.[1]??0)===z)return
  if(x||z)v.set(id,[x,z]);else v.delete(id)
  let dx=0,dz=0
  for(const [a,b] of v.values()){dx+=a;dz+=b}
  steer(i,dx,dz,stamp)
 }
 for(const i of [0,1]){
  const pad=document.getElementById('stick'+i)
  function drag(e){
   if(pointers.get(i)!==e.pointerId)return
   const r=pad.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*2-1,z=(e.clientY-r.top)/r.height*2-1
   const n=Math.hypot(x,z)
   axis(i,'touch',n<.14?0:x/Math.max(n,.65),n<.14?0:z/Math.max(n,.65),e.timeStamp)
  }
  pad.onpointerdown=e=>{
   if(e.button!==0||pointers.has(i)||!playing())return
   e.preventDefault();pad.setPointerCapture(e.pointerId);pointers.set(i,e.pointerId);drag(e)
  }
  pad.onpointermove=drag
  pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{
   if(pointers.get(i)!==e.pointerId)return
   pointers.delete(i);axis(i,'touch',0,0,e.timeStamp)
  }
  pad.oncontextmenu=e=>e.preventDefault()
 }
 function edge(id,i,k,down,stamp){
  if(down){
   if(held.has(id)||!playing())return
   held.set(id,[i,k]);key(i,k,true,stamp)
  }else if(held.has(id)){
   const [a,b]=held.get(id);held.delete(id);key(a,b,false,stamp)
  }
 }
 addEventListener('keydown',e=>{
  if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||!playing())return
  const d=boxing()?directions.indexOf(e.code):-1
  if(d!==-1){
   e.preventDefault()
   const [x,z]=[[-1,0],[1,0],[0,-1],[0,1]][d%4]
   axis(duo()&&d>=4?1:0,e.code,x,z,e.timeStamp);return
  }
  const n=(boxing()?punches:codes).indexOf(e.code)
  if(n<0)return
  e.preventDefault();edge(e.code,duo()&&n>=3?1:0,n%3,true,e.timeStamp)
 })
 addEventListener('keyup',e=>{
  for(const i of [0,1])if(vectors[i].has(e.code))axis(i,e.code,0,0,e.timeStamp)
  edge(e.code,0,0,false,e.timeStamp)
 })
 const drag=new Map()
 canvas.addEventListener('pointerdown',e=>{
  if(!playing()||duo()||document.getElementById('hud').dataset.sport!=='bird'||e.button!==0)return
  drag.set(e.pointerId,[e.clientX,e.clientY])
  canvas.setPointerCapture(e.pointerId)
 })
 canvas.addEventListener('pointercancel',e=>drag.delete(e.pointerId))
 canvas.addEventListener('pointerup',e=>{
  const at=drag.get(e.pointerId)
  if(!at||!playing())return
  drag.delete(e.pointerId)
  const dx=e.clientX-at[0],dy=e.clientY-at[1]
  if(Math.hypot(dx,dy)<24)return
  const k=Math.abs(dx)>Math.abs(dy)?2:dy>0?1:0
  key(0,k,true);key(0,k,false)
 })
 const poll=gamepads(duo,playing,pause,edge,axis,boxing,explorer)
 function clear(){held.clear();drag.clear();pointers.clear();for(const v of vectors)v.clear()}
 return {poll,clear,rumble:poll.rumble}
}
