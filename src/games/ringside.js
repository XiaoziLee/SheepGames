import {T,V,PI,clamp} from '../kit.js'
const mix=T.MathUtils.lerp,smooth=T.MathUtils.smoothstep

// The gloves are separate bones in each delivered rig. Calibrate the centre
// of the padded knuckle, not the wrist (the origin of the glove bone).
export function boxingRig(model){
 const bone=name=>model.getObjectByName(name)
 const fists=['L','R'].map(k=>({arm:bone('Arm'+k),glove:bone('Glove'+k)}))
 const head=bone('Head')
 const edits=[]
 function save(j){edits.push([j,j.position.clone(),j.quaternion.clone(),j.scale.clone()])}
 function reset(){
  for(const [j,p,q,s] of edits.reverse()){j.position.copy(p);j.quaternion.copy(q);j.scale.copy(s)}
  edits.length=0
 }
 const center=k=>fists[k].glove.localToWorld(V(0,-.178,-.01))
 function ready(pressure,attacking,sign){
  for(const {glove} of fists){save(glove);glove.scale.multiplyScalar(1.24)}
  if(pressure>0){
   save(head)
   const p=head.getWorldPosition(V())
   p.x+=sign*pressure*(attacking?.162:.112)
   head.position.copy(head.parent.worldToLocal(p))
  }
 }
 // Rotate the arm about its shoulder and carry the wrist and padded glove
 // with it. The elbow bend and the bone lengths from Blender are preserved.
 function aim(k,target,weight){
  const {arm,glove}=fists[k]
  save(arm)
  const shoulder=arm.getWorldPosition(V()),wrist=glove.getWorldPosition(V())
  const ray=center(k).sub(shoulder),goal=target.clone().sub(shoulder)
  const turn=new T.Quaternion().setFromUnitVectors(ray.normalize(),goal.normalize())
  turn.slerp(new T.Quaternion(),1-weight)
  for(const j of [arm,glove]){
   const local=j.parent.getWorldQuaternion(new T.Quaternion())
   j.quaternion.premultiply(local.clone().invert().multiply(turn).multiply(local))
  }
  wrist.sub(shoulder).applyQuaternion(turn).add(shoulder)
  glove.position.copy(glove.parent.worldToLocal(wrist))
 }
 // For the shortest reaches, roll both shoulders forward a little instead
 // of bringing heads together. Keep the glove attached to the same wrist.
 function lead(k,off){
  const {arm,glove}=fists[k]
  const p=arm.getWorldPosition(V()).add(off),w=glove.getWorldPosition(V()).add(off)
  arm.position.copy(arm.parent.worldToLocal(p))
  glove.position.copy(glove.parent.worldToLocal(w))
 }
 return {reset,save,ready,aim,center,lead}
}
function move(f,t){
 const attack=f.move!=='Guard'&&f.move!=='Dodge'
 const u=attack||f.move==='Dodge'?clamp((t-f.since)/f.span):0
 const peak=attack?(f.impact-f.since)/f.span:.49
 const weight=u<peak?smooth(u,0,peak):1-smooth(u,peak,1)
 return {u,peak,attack,weight,drive:attack?weight:0,slip:f.move==='Dodge'?weight:0}
}
export function ringside(m,t,field,players){
 const {height,flash}=field
 field.landing.visible=field.ballShadow.visible=false
 const age=m.time-m.impact,end=m.finish===null?0:smooth(m.time-m.finish,0,.56)
 const moves=m.people.map(f=>move(f,m.time))
 const scale=(players[0].profile.scale+players[1].profile.scale)*.5
 const pressure=Math.max(...moves.map(q=>q.drive))*(1-end)
 const slip=Math.max(...moves.map(q=>q.slip))
 const frame=players.map((a,i)=>{
  const f=m.people[i],s=i?1:-1,q=moves[i],{u,peak,attack,drive}=q
  const hit=age<.32&&m.attacker!==i?Math.sin(PI*age/.32)*Math.min(1,(m.damage+.25)/3):0
  const entry=1-smooth(m.time,-2.38,-.4)
  const stance=1.59+.58*entry+.053*Math.cos(m.time*3.72+.6*i)
  const turn=(i?-PI:0)+s*(.39-.216*drive)
  a.root.position.set(s*stance,height+.016,s*.09+q.slip*.62)
  a.root.rotation.y=mix(turn,-PI*.5-s*.18,end)
  a.model.rotation.z=s*hit*.127
  if(end>.07)a.sample(m.winner<0?'Clap':m.winner===i?'Victory':'Miss',clamp((m.time-m.finish)*.66),t)
  else if(f.move!=='Guard'){
   const row=a.info[f.move],beat=row.beat/row.frames,x=u/peak
   a.sample(f.move,u<peak?beat*x*(1.6-.6*x):mix(beat,1,(u-peak)/(1-peak)),t)
  }else if(f.blocking)a.sample('Guard',.45,t)
  else a.play('Guard',t,1.02)
  const rig=a.rig
  if(end<=.07)rig.ready(pressure,attack,s)
  const k=attack?Number(f.move!=='Jab'):i?0:1
  return {a,rig,k,s,stance,hit,drive,attack}
 })
 if(pressure>0&&end<=.07){
  // Close only the gap between the two padded surfaces. The fighter who
  // throws the punch takes most of the step. Two simultaneous blows share it.
  for(const q of frame){
   const p=q.rig.center(q.k)
   const target=V(p.x-.206*q.s,height+.94*scale,.016)
   q.rig.aim(q.k,target,pressure*(1-slip))
  }
  const left=frame[0].rig.center(frame[0].k),right=frame[1].rig.center(frame[1].k)
  const dy=left.y-right.y,dz=left.z-right.z
  const side=Math.hypot(dy,dz)
  const correct=side>.32*scale?.5*(1-.32*scale/side):0
  const padded=Math.sqrt((.394*scale)**2-Math.min(side,.32*scale)**2)
  const base=frame[0].stance+frame[1].stance
  const reach=right.x-left.x-padded
  const close=Math.min(reach,base-1.78*scale)
  const shoulder=Math.min(.175,(reach-close)*.5)
  const total=frame[0].drive+frame[1].drive
  for(const q of frame){
   if(shoulder||correct)q.rig.lead(q.k,V(-shoulder,dy*correct,dz*correct).multiplyScalar(q.s*pressure*(1-slip)))
   const step=close*pressure*(.21+.58*q.drive/Math.max(total,.001))
   q.a.root.position.x-=q.s*step
   q.a.root.position.y+=.037*Math.sin(pressure*PI)
  }
  if(age<.19&&field.contactTime!==m.impact){
   field.contactTime=m.impact
   const a=frame[0].rig.center(frame[0].k),b=frame[1].rig.center(frame[1].k)
   flash.position.lerpVectors(a,b,.5);flash.position.y-=height;flash.position.z+=.37
  }
 }
 for(const q of frame){
  q.a.root.position.x+=q.s*(.36*q.hit+.23*moves[q.s>0?1:0].slip+.21*end)
 }
 flash.visible=age<.185
 if(flash.visible)flash.scale.setScalar((m.damage>=3?.91:.62)*Math.sin(PI*age/.185))
}

