import {PI,TAU,clamp} from '../kit.js'

const mix=(a,b,t)=>a+(b-a)*t
function ease(v){
 const t=clamp(v)
 return t*t*(3-2*t)
}

// One camera path from the first rendered frame to the selection screen.
// Integrate only the visible time so a hidden tab or a dialogue cannot jump ahead.
export function stadiumOrbit(loading){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const logo=document.querySelector('header .logo'),body=document.body
 const portrait=innerWidth<=innerHeight
 let angle=portrait?Math.atan2(66,115):Math.atan2(26,134)
 let last=performance.now(),elapsed=0,blend=0,reveal=0,origin,destination
 function finish(){
  blend=reveal=1
  origin=null
  loading.hidden=true
  delete body.dataset.arriving
  body.style.removeProperty('--arrival')
  body.style.removeProperty('--selection')
  logo.style.removeProperty('transform')
 }
 function enter(rect){
  if(reduced.matches||body.dataset.view!=='home')return finish()
  origin=rect
  destination=logo.getBoundingClientRect()
  body.dataset.arriving=''
  last=performance.now()
  update(last)
 }
 function update(now){
  const dt=clamp((now-last)/1000,0,.08)
  last=now
  if(!reduced.matches&&!document.hidden)angle=(angle+dt*TAU/128)%TAU
  if(!origin)return
  elapsed+=dt
  const t=elapsed/1.14
  if(t>=1||reduced.matches||body.dataset.view!=='home')return finish()
  blend=ease(t)
  reveal=ease(t/.88)
  body.style.setProperty('--arrival',blend)
  body.style.setProperty('--selection',ease((t-.58)/.42))
  const q=1-ease(t/.88)
  const x=(origin.x-destination.x)*q,y=(origin.y-destination.y)*q
  logo.style.transform='translate('+x+'px,'+y+'px) scale('+mix(1,origin.width/destination.width,q)+')'
 }
 function place(lens,camera,w,h){
  // The opening lens matches the two poster shots. Shift the optical centre
  // up as the controls arrive, without tilting or moving either athlete.
  const aspect=w/h,tall=w<=h
  const initialFov=2*Math.atan(Math.tan((tall?82:44)*PI/360)*Math.min(1,(tall?.5625:1.6)/Math.min(aspect,2.06)))
  const span=clamp(aspect*148,124,275)
  const finalFov=2*Math.atan(span/(2*aspect*147))
  const lift=(camera.view?.offsetY||0)/h+Math.min(.078,.048/aspect)
  const radius=mix(tall?Math.hypot(66,115):Math.hypot(26,134),136.5,blend)
  lens.position.set(radius*Math.sin(angle),mix(tall?65:58,59,blend),radius*Math.cos(angle))
  lens.lookAt(0,mix(tall?5:10.8,4,blend),0)
  lens.fov=mix(initialFov,finalFov,blend)*180/PI
  lens.setViewOffset(w,h,0,h*lift*blend,w,h)
 }
 return {update,enter,finish,place,get blend(){return blend},get reveal(){return reveal},
  get moving(){return !reduced.matches},get entering(){return !!origin}}
}
