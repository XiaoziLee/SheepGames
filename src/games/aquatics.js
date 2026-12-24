import {T,V,PI,group,clamp} from '../kit.js'
import {pavilion} from './pavilion.js'
import {venuePaint} from './theme.js'
import {pool,spray} from './pool.js'
import {mats,rhythmicBall,stars} from './gym.js'
import {swimPose,divePose,gymPose} from './routines.js'
const S=T.MathUtils.smoothstep,L=T.MathUtils.lerp
function lens(focus,at,ray,h,angle=36){
 focus(ray.setLength(h/(2*Math.tan(PI*angle/360))).add(at),at,angle)
}
export function swimmingFrame(camera,at,aspect,stacked,i){
 const target=V(at.x+.18,stacked?(i?-.54:.71):.08,at.z)
 const h=Math.max(3.75,3.68/aspect)
 lens((eye,aim,fov)=>{
  camera.aspect=aspect;camera.position.copy(eye);camera.lookAt(aim);camera.fov=fov;camera.updateProjectionMatrix()
 },target,V(1,.38,1.46),h,34)
}
export function festivalStage(scene,env,players,camera,twilight,stadium,focus){
 const set=pavilion(scene,env,twilight),extra=group(scene)
 const stages={},splash=[spray(extra),spray(extra)],balls=[rhythmicBall(extra),rhythmicBall(extra,1)],sparks=[stars(extra),stars(extra)]
 extra.visible=false
 let active='',split=false
 function setup(key,front,training,clock,roaming,gap){
  // Share a single stadium between the home backdrop and the playable course.
  const host=front&&!training?env:scene
  if(stadium.parent!==host)host.add(stadium)
  stadium.visible=!key&&!roaming&&!(front&&training)
  if(key!==active){
   if(active)stages[active].root.visible=false
   if(key){
    if(!stages[key]){
     stages[key]=key==='gym'?mats(scene):pool(scene,key==='dive',twilight)
     venuePaint(stages[key].root)
    }
    stages[key].root.visible=true
   }
   active=key;extra.visible=!!key;split=false
   if(key)for(const i of [0,1]){
    splash[i](-1,0,0,0);balls[i](null,0,false);sparks[i](null,-1)
   }
  }
  set.update(clock,!!key,front,training,gap)
 }
 function swim(m,aspect,stage){
  const t=m.time,launch=S(t,0,.94),a=m.sideState[0],b=m.sideState[1]
  const points=players.map((p,i)=>{
   const s=m.sideState[i],z=i?-1.9:1.9,x=-25.29+s.dist
   const fin=s.finish!==null?S(t-s.finish,0,.42):0,fast=s.surge>0
   const stroke=Math.sin((t-1.45)*PI/.68)
   const bob=.067*stroke+.055*Math.cos(t*6.2)
   const y=L(1.02,-.739+bob,launch)+Math.sin(PI*clamp(t/.92))*.61-.27*(1-S(t,.73,1.14))*S(t,.36,.72)
   p.root.position.set(x,y+.038*fin,z)
   p.root.rotation.y=-fin*.27
   if(fin>.5)p.sample('Clap',t%1)
   else swimPose(p,t,s)
   const burst=t<1.42
   const pulse=1-S(t-(s.strokeAt??-10),0,.26)
   splash[i](burst?t-.58:t,burst?-22.7:x,z,burst?.84:fin>.5?0:(fast?1.4:.73)+.65*pulse,burst,(fast?1.32:1)+.24*pulse)
   return {x,z,power:launch,amount:t>.8&&fin<.5?1:0}
  })
  stage.draw(t,points)
  if(!m.duo)return null
  const gap=Math.abs(a.dist-b.dist),x=(a.dist+b.dist)*.5-25.12
  const offset=S(t,-1.88,1.38)
  const at=V(x,L(2.16,.16,offset),0)
  const twist=aspect<.85?.07:.48+.58*S(t,2.84,6)*(1-S(t,12,15))*(1-S(gap,.44,2.1))
  const ray=V(1,L(.188,.34,offset),L(.3,twist,offset))
  const h=Math.max(L(5.54,4.11,offset)+gap*.84,(6.72+.4*gap)/aspect)
  lens(focus,at,ray,h,34)
  split=gap>(split?4.2:5.1)&&!m.done
  return split?points:null
 }
 function dive(m,aspect,stage){
  const t=m.local
  const points=players.map((p,i)=>{
   const s=m.sideState[i],x=(i?1:-1)*2.4
   const result=divePose(p,t,m.round,s.grades.slice(m.round*3,m.round*3+3))
   const age=t-4.21,z=-3.53+result.travel
   const after=S(age,.18,.84)
   let y=7.48+result.dy
   if(age>0)y+=-Math.min(2.73,age*7.1)+after*1.79
   p.root.position.set(x,y,z)
   p.root.rotation.y=-PI/2+(i?-.23:.23)
   if(age>.31)p.play('Breathe',age)
   const size=1.56-1.03*result.quality
   splash[i](age,x,z,size,true)
   return {x,z,power:clamp(1-age*.49)*S(age,-.06,.15),amount:0}
  })
  stage.draw(m.time,points)
  if(!m.duo)return
  const fall=S(t,2.12,4.47),opening=S(t,-1.7,1.36)
  const target=V(0,L(8.58,.18,fall)+.72*Math.sin(PI*clamp((t-1.22)/2.45)),L(-3.79,.8,S(t,1.22,4.27)))
  const h=Math.max(L(6.93,8.51,opening)-1.74*fall,8.48/aspect)
  lens(focus,target,V(.39-.26*opening,.42+.39*opening-.42*fall,1),h,39)
 }
 function gym(m,aspect,mat){
  const t=m.local,round=m.round
  mat.beams.visible=round===0
  const deck=round===0?1.207:.026
  players.forEach((p,i)=>{
   const s=m.sideState[i],grades=s.grades.slice(round*4,round*4+4)
   const {y,yaw,dx}=gymPose(p,Math.max(0,t),round,grades)
   p.root.position.set((i?2.24:-2.24)+dx,deck+y,0)
   p.root.rotation.y=-PI/2+yaw+(i?-.14:.14)
   if(round===0){
    // Plant the support foot at the centre of the beam while pirouetting.
    const foot=p.rest.FootL.j.getWorldPosition(V())
    const anchor=S(t,1.08,1.87)*(1-S(t,4.07,4.49))
    p.root.position.x+=anchor*((i?2.24:-2.24)-foot.x)
    p.root.position.z-=anchor*foot.z
   }
   balls[i](p,t,round===2,grades[3]===0)
   sparks[i](p,s.earned===10?m.time-s.last:-1,camera,deck+y)
  })
  if(!m.duo)return deck
  const up=round===1?Math.sin(PI*clamp((t-2.03)/2.86)):round===2?Math.sin(PI*clamp((t-1.92)/3.15)):0
  const ray=V(.125*Math.cos(t*.93),.154+.08*Math.cos(.61*t),1)
  const h=Math.max((innerHeight<500?6.32:5.56)+1.21*up,8.2/aspect)
  lens(focus,V(0,1.12+deck+up*1.01,0),ray,h,32)
  return deck
 }
 function draw(m,aspect){
  const stage=stages[m.kind]
  if(m.swimming)return {parallel:swim(m,aspect,stage),floor:m.time<=0?1.019:null}
  if(m.kind==='dive'){dive(m,aspect,stage);return {floor:m.local<1.28?7.473:null}}
  return {floor:gym(m,aspect,stage)}
 }
 return {setup,draw}
}

