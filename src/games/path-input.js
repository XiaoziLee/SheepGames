import {limit} from './trail.js'

const $=id=>document.getElementById(id)
const axis=value=>Math.sign(value)*limit((Math.abs(value)-.17)/.83)
export function trailInput(canvas,{active,enter,pause,map,turn,center}){
 const held=new Set(),pointer=new Map(),thumb=$('trailStick')
 let padX=0,padZ=0,rotate=0,padJump=false,padRun=false,jump=false,x=0,z=0
 let drag=null,outer=false
 const key=(...codes)=>codes.some(s=>held.has(s))
 function stick(a,b){
  const d=Math.hypot(a,b)
  // The outer throw leaves the other thumb free for jumping and turning.
  outer=d>(outer?.83:.94)
  x=d>.12?a/Math.max(.8,d):0;z=d>.12?b/Math.max(.8,d):0
  thumb.firstElementChild.style.transform='translate('+x*68+'%,'+z*68+'%)'
 }
 function clear(){
  held.clear();pointer.clear();drag=null;stick(0,0)
  padX=padZ=rotate=0;jump=padJump=padRun=false
  for(const id of ['trailJump','trailRun'])$(id).classList.remove('held')
 }
 const shortcuts={KeyE:enter,KeyQ:center,KeyG:map,Escape:pause}
 addEventListener('keydown',e=>{
  if(!active()||e.ctrlKey||e.metaKey||e.altKey)return
  const k=e.code
  if(!shortcuts[k]&&!/^(Space|Key[WASDJL]|Arrow(Up|Down|Left|Right)|Shift(Left|Right))$/.test(k))return
  e.preventDefault()
  if(e.repeat)return
  if(shortcuts[k])return shortcuts[k]()
  if(k==='Space')jump=true
  held.add(k)
 })
 addEventListener('keyup',e=>held.delete(e.code))
 addEventListener('blur',clear)
 for(const id of ['trailStick','trailJump','trailRun']){
  const el=$(id)
  function move(e){
   if(id!=='trailStick'||pointer.get(id)!==e.pointerId)return
   const r=thumb.getBoundingClientRect()
   stick(2*(e.clientX-r.left)/r.width-1,2*(e.clientY-r.top)/r.height-1)
  }
  el.onpointerdown=e=>{
   if(e.button||!active()||pointer.has(id))return
   e.preventDefault()
   el.setPointerCapture(e.pointerId);pointer.set(id,e.pointerId)
   if(id==='trailJump')jump=true
   move(e)
  }
  el.onpointermove=move
  el.onlostpointercapture=el.onpointerup=el.onpointercancel=e=>{
   if(pointer.get(id)!==e.pointerId)return
   pointer.delete(id)
   if(id==='trailStick')stick(0,0)
  }
  el.oncontextmenu=e=>e.preventDefault()
 }
 canvas.addEventListener('pointerdown',e=>{
  if(!active()||e.button||drag)return
  canvas.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,y:e.clientY}
  if(e.pointerType==='touch')$('roam').toggleAttribute('data-touch',true)
 })
 canvas.addEventListener('pointermove',e=>{
  if(!active()||drag?.id!==e.pointerId)return
  turn((e.clientX-drag.x)*.0065,(e.clientY-drag.y)*.003)
  drag.x=e.clientX;drag.y=e.clientY
 })
 for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>{
  if(drag?.id===e.pointerId)drag=null
 })
 function pad(p,now,was){
  if(now.start&&!was.start||now.back&&!was.back)return pause()
  if(now.next&&!was.next)return enter()
  if(p.buttons[3]?.pressed&&!was.map)return map()
  if(now.prev&&!was.prev)center()
  const button=i=>Number(!!p.buttons[i]?.pressed)
  padX=button(15)-button(14)||axis(p.axes[0]||0)
  padZ=button(13)-button(12)||axis(p.axes[1]||0)
  rotate=axis(p.axes[2]||0)
  if(now.ok&&!was.ok)jump=true
  padRun=!!button(2);padJump=now.ok
 }
 function read(dt){
  const dx=x+padX+key('KeyD','ArrowRight')-key('KeyA','ArrowLeft')
  const dz=z+padZ+key('KeyS','ArrowDown')-key('KeyW','ArrowUp')
  const pan=rotate+key('KeyL')-key('KeyJ')
  if(pan)turn(pan*dt*2.93,0)
  const hold=key('Space')||padJump||pointer.has('trailJump')
  const fast=key('ShiftLeft','ShiftRight')||padRun||outer||pointer.has('trailRun')
  $('trailRun').classList.toggle('held',fast)
  $('trailJump').classList.toggle('held',hold)
  const input={dx,dz,jump,hold,fast}
  jump=false
  return input
 }
 return {read,pad,clear}
}
