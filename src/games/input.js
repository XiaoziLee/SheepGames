import {gamepads} from './gamepad.js'
// Every input goes through the same button edges. Held keys are needed for
// starts and guarding, while footwork and punches accept fresh presses only.
export function bindInput(canvas,duo,playing,key,pause){
 const held=new Map()
 const codes=['KeyA','KeyS','KeyD','ArrowLeft','ArrowDown','ArrowRight']
 function edge(id,i,k,down){
  if(down){
   if(held.has(id)||!playing())return
   held.set(id,[i,k]);key(i,k,true)
  }else if(held.has(id)){
   const [a,b]=held.get(id);held.delete(id);key(a,b,false)
  }
 }
 addEventListener('keydown',e=>{
  if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||!playing())return
  const n=codes.indexOf(e.code)
  if(n<0)return
  e.preventDefault();edge(e.code,duo()&&n>=3?1:0,n%3,true)
 })
 addEventListener('keyup',e=>edge(e.code,0,0,false))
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
 const poll=gamepads(duo,playing,pause,edge)
 function clear(){held.clear();drag.clear()}
 return {poll,clear}
}
