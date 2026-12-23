import {T,group,paint,box,ball,rod,ring,line,batch,PI,TAU,V,blob,clamp,random} from '../kit.js'
import {team,trims} from './pavilion.js'
const white='#fff9e4',gold=paint('#ffbf2c','satin')
export function mats(scene){
 const root=group(scene),floor=group(root),beams=group(root)
 box(floor,'#0c6db8',0,-.84,0,78,1.41,33)
 for(let x=-22;x<=22;x++)box(floor,'#138ccd',x*1.94,-.219,0,1.88,.22,28,.04)
 box(floor,'#142958',0,-.21,0,15,.218,12.35,.11)
 box(floor,white,0,-.149,0,14.97,.202,12.29,.059)
 box(floor,'#ffb72b',0,-.118,0,14.78,.181,12.11,.042)
 box(floor,'#60bcdf',0,-.076,0,14.21,.161,11.54,.042)
 for(let j=0;j<4;j++)for(const sign of [-1,1]){
  const x=sign*(5.08+.49*j)
  box(floor,white,x,.015,4-j*.08,.139,.012,1.1).rotation.y=sign*.59
  box(floor,white,x,.015,-4+j*.08,.139,.012,1.1).rotation.y=sign*.59
 }
 for(const i of [0,1]){
  const x=i?2.24:-2.24
  rod(floor,team[i],x,.006,0,2.06,2.06,.014,96)
  rod(floor,white,x,.011,0,2,2,.014,96)
  rod(floor,i?'#ffded2':'#dff8ff',x,.014,0,1.957,1.957,.014,96)
  for(let j=0;j<24;j++){
   const a=j*TAU/24
   box(floor,team[i],x+1.86*Math.sin(a),.024,1.86*Math.cos(a),.026,.006,j%3?.055:.103).rotation.y=a
  }
  for(const k of [-1,1]){
   box(beams,'#1a3261',x,.095,k*1.99,1.58,.14,.26,.063)
   box(beams,team[i],x,.47,k*1.99,.18,.84,.259,.05)
   box(beams,white,x,.71,k*1.99,.208,.089,.288,.04)
  }
  box(beams,team[i],x,.945,0,.814,.312,5.32,.055)
  box(beams,'#fbc372',x,1.12,0,.814,.162,5.33,.053)
  box(beams,white,x,1.199,-2.41,.51,.009,.095)
  box(beams,white,x,1.199,2.41,.51,.009,.095)
  blob(beams,x,0,1.53,7.34,.34,.035)
  for(const d of [-1,1]){
   const g=group(floor,d*11.25,0,-6.2-i*3.4)
   rod(g,'#16477d',0,.42,0,.58,.69,.88,24)
   rod(g,gold,0,.96,0,.61,.61,.16,24)
   ball(g,paint(team[i],'satin'),0,1.64,0,.83,.83,.83,24)
   ring(g,white,0,1.64,0,.81,.075).rotation.set(PI*.4,.53,.43)
  }
 }
 batch(floor,false,true);batch(beams,false,true)
 return {root,beams}
}
export function rhythmicBall(parent,i=0){
 const orb=group(parent),path=Array.from({length:13},()=>ball(parent,paint('#fff8cf','lit'),0,0,0,1,1,1,9))
 ball(orb,new T.MeshPhysicalMaterial({color:i?'#ff4383':'#9452fa',roughness:.24,metalness:.22,clearcoat:.62}),0,0,0,.274,.274,.274,36)
 for(const k of [-1,1])ring(orb,gold,0,k*.068,0,.266,.009,40).rotation.x=PI/2
 const shadow=blob(parent,0,0,.91,.71,.23,.039)
 return (a,t,show,miss=false)=>{
  orb.visible=shadow.visible=show
  for(const o of path)o.visible=false
  if(!show)return
  const hand=a.rest.HandL.j.getWorldPosition(V())
  const at=a.root.position
  const u=clamp((t-2.25)/2.43),height=4*u*(1-u)
  const lost=miss?clamp((t-4.71)/1.11):0
  const power=T.MathUtils.smoothstep(height,0,.41)
  orb.position.set(hand.x+.15,hand.y+.291,hand.z+.075)
  function shot(v){
   return V(at.x+.98-.2*Math.sin(v*PI),1.59+2.31*4*v*(1-v),at.z+.37)
  }
  orb.position.lerp(shot(u),power)
  if(lost>0){
   orb.position.x+=lost*.49;orb.position.z+=lost*.99
   orb.position.y=T.MathUtils.lerp(orb.position.y,.29,clamp(3*lost))+.35*Math.abs(Math.sin(PI*lost*3))
  }
  orb.rotation.set(t*3,t,t*2.3)
  shadow.position.set(orb.position.x,.039,orb.position.z)
  shadow.material.opacity=.28/(1+orb.position.y*.55)
  path.forEach((o,j)=>{
   const f=u-(1+j)*.011
   if(f<0||height<.25)return
   o.visible=true;o.position.copy(shot(f))
   o.position.z+=.062*Math.sin(t*14+j);o.position.x+=.082*Math.cos(t*14+j)
   o.scale.setScalar(.066*(1-j/14)*power)
  })
 }
}
export function stars(g){
 const R=random(108)
 const material=new T.MeshBasicMaterial({color:0xffed73})
 const form=new T.Shape()
 for(let j=0;j<8;j++){
  const h=j%2?.26:1,theta=j*PI/4
  form[j?'lineTo':'moveTo'](h*Math.cos(theta),h*Math.sin(theta))
 }
 form.closePath()
 const inst=new T.InstancedMesh(new T.ShapeGeometry(form),material,26)
 inst.frustumCulled=false;g.add(inst)
 const params=Array.from({length:26},(_,j)=>{
  inst.setColorAt(j,new T.Color(j%2?'#ffbd39':'#ffffff'))
  return [R(),R(),R()]
 })
 const o=new T.Object3D()
 return (a,age,camera,ground)=>{
  inst.visible=age>=0&&age<.67
  if(!inst.visible)return
  const u=clamp(age/.67)
  for(const [j,[b,c,d]] of params.entries()){
   const r=.51+.57*c+.37*u
   o.position.set(a.root.position.x+r*Math.sin(TAU*b),ground+.24+d*1.85+1.4*u-u*u*1.1,a.root.position.z+r*Math.cos(b*TAU))
   o.quaternion.copy(camera.quaternion);o.rotateZ(u*.64)
   o.scale.setScalar((.065+.082*c)*Math.sin(PI*Math.sqrt(u)))
   o.updateMatrix();inst.setMatrixAt(j,o.matrix)
  }
  inst.instanceMatrix.needsUpdate=true
 }
}

