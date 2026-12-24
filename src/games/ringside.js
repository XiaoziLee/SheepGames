import {T,V,PI,clamp} from '../kit.js'
const mix=T.MathUtils.lerp,smooth=T.MathUtils.smoothstep

// The gloves are separate bones in each delivered rig. Calibrate the centre
// of the padded knuckle, not the wrist (the origin of the glove bone).
export function boxingRig(model){
 const bone=name=>model.getObjectByName(name)
 const fists=['L','R'].map(k=>({arm:bone('Arm'+k),glove:bone('Glove'+k)}))
 const head=bone('Head')
 const body=bone('Body'),gear=['GloveL','GloveR','Racket'].map(bone)
 const legs=['L','R'].map(k=>[bone('Thigh'+k),bone('Shin'+k),bone('Foot'+k)])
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
 // Rotate a two-link leg to plant the shoe without changing bone lengths.
 function point(j,child,target){
  const at=j.getWorldPosition(V()),parent=j.parent.getWorldQuaternion(new T.Quaternion())
  const delta=new T.Quaternion().setFromUnitVectors(child.getWorldPosition(V()).sub(at).normalize(),target.clone().sub(at).normalize())
  j.quaternion.premultiply(parent.clone().invert().multiply(delta).multiply(parent))
 }
 // Move the centre of mass over the planted shoe. Gloves and rackets are
 // siblings of the torso in the source rig, so carry them on the same arc.
 function balance(dx,dz,drop,cycle=null){
  const angle=Math.hypot(dx,dz)
  if(angle+Math.abs(drop)<.0001&&!(cycle?.walk>.005))return
  const targets=legs.map(([, ,foot])=>[foot.getWorldPosition(V()),foot.getWorldQuaternion(new T.Quaternion())])
  const pivot=body.getWorldPosition(V())
  const turn=new T.Quaternion().setFromAxisAngle(V(dz,0,-dx).normalize(),angle)
  function rotate(j,q){
   const space=j.parent.getWorldQuaternion(new T.Quaternion())
   j.quaternion.premultiply(space.clone().invert().multiply(q).multiply(space))
  }
  for(const j of [body,...gear]){
   save(j)
   const position=j.getWorldPosition(V()).sub(pivot).applyQuaternion(turn).add(pivot)
   position.y-=drop
   j.position.copy(j.parent.worldToLocal(position))
   rotate(j,turn)
  }
  save(head);rotate(head,new T.Quaternion().slerp(turn.clone().invert(),.58))
  for(const [i,leg] of legs.entries()){
   const [hip,knee,foot]=leg
   leg.forEach(save)
   const [goal,rotation]=targets[i]
   const a=hip.getWorldPosition(V()),b=knee.getWorldPosition(V()),c=foot.getWorldPosition(V())
   const upper=a.distanceTo(b),lower=b.distanceTo(c)
   if(cycle){
    const phase=(cycle.stride+i)%2,u=phase%1
    // The shoe on the mat travels backwards relative to the moving hips.
    const sweep=(phase<1?.5-u:smooth(u,0,1)-.5)*cycle.walk*(cycle.step??.51)
    const lift=phase<1?0:Math.sin(PI*u)*.166*cycle.walk
    goal.add(V(cycle.stepX*sweep,lift,cycle.stepZ*sweep))
   }
   const axis=goal.clone().sub(a),dist=clamp(axis.length(),Math.abs(upper-lower)+.0001,upper+lower-.0001)
   axis.normalize()
   const bend=b.sub(a);bend.addScaledVector(axis,-bend.dot(axis)).normalize()
   const along=(upper*upper-lower*lower+dist*dist)/(2*dist)
   const joint=a.clone().addScaledVector(axis,along).addScaledVector(bend,Math.sqrt(Math.max(0,upper*upper-along*along)))
   point(hip,knee,joint);point(knee,foot,goal)
   foot.quaternion.copy(foot.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(rotation))
  }
 }
 return {reset,save,ready,aim,center,lead,balance}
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
 const hold=m.strike?.hold||0
 const recover=age<0||age>=.24?age:age<=hold?0:.24*(age-hold)/(.24-hold)
 const moves=m.people.map(f=>move(f,Math.max(f.since??-Infinity,m.impact+recover)))
 const scale=(players[0].profile.scale+players[1].profile.scale)*.5
 const [a,b]=m.people,theta=Math.atan2(b.z-a.z,b.x-a.x)
 const origin=V((a.x+b.x)*.5,0,(a.z+b.z)*.5),up=V(0,1,0)
 const line=moves.map((q,i)=>q.attack&&m.inLine(i))
 const pressure=Math.max(...moves.map((q,i)=>line[i]?q.drive:0))*(1-end)
 const slip=Math.max(...moves.map(q=>q.slip))
 const frame=players.map((a,i)=>{
  const f=m.people[i],s=i?1:-1,q=moves[i],{u,peak,attack,drive}=q
  const hit=recover>=0&&recover<.29&&m.attacker>=0&&m.attacker!==i?
   Math.sin(PI*Math.sqrt(recover/.29))*Math.min(1,(m.damage+.25)/3):0
  const entry=1-smooth(m.time,-2.38,-.4)
  const stance=m.gap*.5+.58*entry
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
  return {a,rig,k,s,stance,hit,drive:line[i]?drive:0}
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
 }
 for(const [i,q] of frame.entries()){
  const root=q.a.root,f=m.people[i]
  root.position.x+=q.s*(.36*q.hit+.23*moves[i].slip+.21*end)
  root.position.applyAxisAngle(up,-theta).add(origin)
  root.rotation.y-=theta*(1-end)
  // A miss follows the original punch line and never pulls the target in.
  if(!line[i]&&moves[i].attack){
   const offset=Math.atan2(-q.s*f.hz,-q.s*f.hx)-theta
   const drive=moves[i].drive*(1-end)
   root.rotation.y-=Math.atan2(Math.sin(offset),Math.cos(offset))*drive
   root.position.addScaledVector(V(f.hx,0,f.hz),.26*drive)
  }
  const size=q.a.profile.scale,w=(1-pressure)*(1-end)
  const drive=.115*w,land=Math.min(1,f.plant)
  const compress=(.034+.021*Math.cos(f.stride*PI*2))*f.walk+.067*land
  q.rig.balance(f.leanX*drive,f.leanZ*drive,compress*w*size,
   {walk:f.walk*size,stride:f.stride,stepX:f.stepX,stepZ:f.stepZ,step:m.time-f.dash<.145?.79:.62})
 }
 if(age>=0&&age<.19&&m.attacker>=0&&field.contactTime!==m.impact){
  field.contactTime=m.impact
  const a=frame[0].rig.center(frame[0].k),b=frame[1].rig.center(frame[1].k)
  flash.position.lerpVectors(a,b,.5);flash.position.y-=height;flash.position.z+=.37
 }
 field.burst?.(m.strike,age,flash.position)
}

