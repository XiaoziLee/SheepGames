// Check framing independent of screenshots. Cover the two bend transitions,
// large leads and every crossover in both directions.
import {PerspectiveCamera,Vector3} from 'three'
import {lanePoint} from '../src/race.js'
import {sizes,trackFrame,runnerFrame,matchFrame} from '../src/games/scale.js'
import {strict as assert} from 'node:assert'
import fs from 'node:fs'
const camera=new PerspectiveCamera(30,1,.12,540)
const focus=(p,c,fov)=>{
 camera.fov=fov;camera.position.copy(p);camera.lookAt(c)
 camera.updateProjectionMatrix();camera.updateMatrixWorld()
}
const v=new Vector3()
const report={}
for(const [w,h] of [[320,568],[390,844],[430,932],[582,610],[744,896],[844,390],[1024,768],[1440,900],[1920,1080]]){
 const aspect=w/h
 globalThis.innerHeight=h
 const row=report[w]={}
 const measure=(key,a,y0,y1,dx=.995,vert=[0,1])=>{
  camera.updateMatrixWorld()
  const item=row[key]??={n:0,left:1,right:0,top:1,bottom:0,minHeight:1}
  const start=v.set(a.x,y0,a.z).project(camera).y
  const end=v.set(a.x,y1,a.z).project(camera).y
  const cx=v.x,radius=dx*camera.projectionMatrix.elements[0]/v.set(a.x,y1,a.z).applyMatrix4(camera.matrixWorldInverse).negate().z
  const top=vert[0]+(1-end)*.5*vert[1],bottom=vert[0]+(1-start)*.5*vert[1]
  item.left=Math.min(item.left,(1+cx-radius)/2);item.right=Math.max(item.right,(1+cx+radius)/2)
  item.top=Math.min(top,item.top);item.bottom=Math.max(bottom,item.bottom)
  item.minHeight=Math.min(item.minHeight,bottom-top);item.n++
 }
 camera.aspect=aspect
 for(const lap of [true,false]){
  const length=lap?400:100
  for(let a=0;a<=length;a+=2)for(let offset=-40;offset<=40;offset+=2){
   const b=a+offset
   if(b<0||b>length)continue
   const lanes=[a,b].map((d,i)=>lap?lanePoint(d,i):{x:-25+.5*d,z:i?23:25,a:0})
   const {height,gap}=trackFrame(focus,aspect,...lanes,lap)
   if(height>17.5||gap>15.7)continue
   lanes.forEach(p=>measure(lap?'lap':'sprint',p,.036,2.27))
  }
 }
 const stacked=aspect<1
 for(const i of [0,1]){
  const p=lanePoint(10,i)
  runnerFrame(camera,p,aspect*(stacked?2:.5),stacked,i)
  measure('split',p,.036,2.27,.99,stacked?[i*.5,.5]:[0,1])
 }
 camera.aspect=aspect
 for(const dx of [0,1,2,3,4,5,6,7.6])for(const dz of [-7.6,-5,-3,-2,-1,0,1,2,3,5,7.6]){
  if(Math.hypot(dx,dz)<1.95)continue
  const people=[{x:-dx*.5,z:-dz*.5},{x:dx*.5,z:dz*.5}]
  const y=sizes.ringHeight
  matchFrame(focus,'boxer',aspect,y,{people})
  for(const p of people)measure('footwork',p,y,y+3,1.24)
 }
 for(const k of ['boxer','bird','volley']){
  const y=k==='boxer'?sizes.ringHeight:sizes.ballFloor
  matchFrame(focus,k,aspect,y)
  for(const s of [-1,1]){
   if(k==='boxer')for(const z of [-.1,.71])measure(k,{x:s*2.24,z},y,y+2.85,1.18)
   if(k==='bird')for(const x of [2.67,6.33])measure(k,{x:s*x,z:0},y,y+2.85,1.18)
   if(k==='volley'){
    for(const [x,z] of [[6.04,1.32],[1.53,-2.12],[3.87,1.11]])measure(k,{x:s*x,z},y,y+2.85,1.18)
    measure('jump',{x:s*2.88,z:1.09},y+1.22,y+4,1.12)
   }
  }
 }
}
const file=new URL('../checks/framing/projections.json',import.meta.url)
fs.mkdirSync(new URL('.',file),{recursive:true})
fs.writeFileSync(file,JSON.stringify(report,(_,v)=>typeof v==='number'?+v.toFixed(5):v,1))
for(const [width,items] of Object.entries(report)){
 console.log(width,Object.entries(items).map(([k,r])=>[k,...[Math.min(r.left,1-r.right),r.top,1-r.bottom,r.minHeight].map(x=>Math.round(100*x))].join(' ')).join(' | '))
}

let count=0
for(const [w,items] of Object.entries(report)){
 for(const [event,r] of Object.entries(items)){
  const reason=w+'px '+event+' '+JSON.stringify(r)
  assert(r.left>.021&&r.right<.979,reason)
  assert(r.top>.19&&r.bottom<.805,reason)
  assert(r.minHeight>.06,reason)
  count+=r.n
 }
}
console.log('PASS',count,'projections across',Object.keys(report).length,'viewports')
