import {T,V,PI,TAU,clamp} from '../kit.js'
const {sin,cos}=Math
const S=T.MathUtils.smoothstep,L=T.MathUtils.lerp
const Q=(x=0,y=0,z=0)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'ZXY'))
const turn=(a,b)=>new T.Quaternion().setFromUnitVectors(a.clone().normalize(),b.normalize())
const wave=(u,a,b)=>sin(PI*clamp((u-a)/(b-a)))
export const practiceRows=[
 ['Crawl','交替划水','游泳',102,38,'高肘移臂'],
 ['AirTurn','侧身换气','游泳',54,27,'换气'],
 ['Plunge','抱膝跳水','跳水',150,65,'腾空'],
 ['Pike','屈体跳水','跳水',150,110,'入水前'],
 ['Arabesque','燕式平衡','体操',180,85,'单足支撑'],
 ['Somersault','空翻落地','体操',180,120,'翻腾'],
 ['Rhythm','艺术球操','体操',180,95,'抛接球']
].map(([id,label,category,frames,beat,event])=>({id,label,category,frames,beat,event,live:true}))

// Capture rest vectors in the athlete's frame. Apply joint rotations in
// proximal-to-distal order, preserving every athlete's authored limb lengths.
function rest(a){
 const ref={},root=a.root,inv=root.quaternion.clone().invert()
 root.updateMatrixWorld(true)
 a.model.traverse(j=>{
  if(!j.isBone)return
  const basis=j.parent.getWorldQuaternion(Q()).premultiply(inv)
  ref[j.name]={j,basis,undo:basis.clone().invert(),point:root.worldToLocal(j.getWorldPosition(V()))}
 })
 return ref
}
function pose(a,opts){
 const {pitch=0,roll=0,twist=0,look=0,nod=0,blink=false,effort=false,breath=false,bend=0,hips=1,lean=0}=opts
 a.sample('Idle',0)
 const ref=a.rest??=rest(a),save=a.rig.save
 const rot=(id,delta)=>{
  const {j,basis,undo}=ref[id];save(j)
  j.quaternion.premultiply(undo.clone().multiply(delta).multiply(basis))
 }
 const vis=(id,on)=>{
  if(!ref[id])return
  const j=ref[id].j;save(j);j.scale.setScalar(on?1:.00001)
 }
 const focus=effort&&ref.Focus&&!blink
 if(blink||focus){
  vis('Eyes',false);vis('Blink',blink);vis('Focus',focus)
 }
 if(effort||breath){vis('Smile',false);vis('Effort',effort&&!breath);vis('Breath',breath)}
 const v=ref.Body.point.clone(),pivot=V(0,hips*a.profile.height*.01,0)
 const spin=Q(roll,twist,pitch)
 rot('Body',spin)
 v.sub(pivot).applyQuaternion(spin).add(pivot).sub(ref.Body.point)
 v.y-=bend*a.profile.height*.01;v.x+=lean
 ref.Body.j.position.add(v.applyQuaternion(ref.Body.undo).divideScalar(a.model.scale.x))
 rot('Head',Q(-roll*.42,look,nod))
 const dir=(p,c)=>ref[c].point.clone().sub(ref[p].point)
 for(const f of [1,-1]){
  const k=f===1?'L':'R',arm='Arm'+k,el='Elbow'+k,hand='Hand'+k
  const hip='Thigh'+k,shin='Shin'+k,ankle='Foot'+k
  if(opts.arms){
   const [u,w=u]=opts.arms(f)
   const lift=turn(dir(arm,el),u)
   rot(arm,lift)
   rot(el,turn(dir(el,hand),w.clone().applyQuaternion(lift.invert())))
  }
  if(opts.legs){
   const [thigh,knee=0,toe=0,out=0]=opts.legs(f)
   rot(hip,Q(-f*out,0,thigh))
   rot(shin,Q(0,0,-knee))
   rot(ankle,Q(0,0,toe+knee-thigh))
  }
 }
}
export function swimPose(a,t,state={}){
 const fast=a.key==='swimmer'
 if(t<0){
  const pre=S(t,-1.25,-.16)
  pose(a,{pitch:-pre*.48,hips:.25,nod:.24*pre,effort:pre>.54,bend:.128*pre,legs:()=>[.86*pre,1.72*pre],arms:f=>[V(-.9*pre,-1+.82*pre,.47*f),V(-pre,-1+.91*pre,.33*f)]})
  return
 }
 if(t<.91){
  const u=t/.91,flying=S(u,0,.7)
  pose(a,{pitch:-.48-flying*1.09-.47*wave(u,.21,1),hips:.84,nod:.36*flying,arms:f=>[V(1.4*cos(PI*(1-u)),1.6*u-.48,f*1.1),V(.2,.15+u,.27*f)],legs:()=>[0,0,-u],effort:true})
  return
 }
 const elapsed=t-1.45
 const beat=Math.max(0,elapsed)/.68%5
 const pull=S(t,.91,1.45)
 // Decelerate the recovering arm to rest during the breath.
 const cycle=beat<3.5?beat:beat<4.5?4-.5*(4.5-beat)**2:4
 const air=wave(beat,3.21,4.94),kick=sin(elapsed*PI/.34*2),reach=state.surge>0?1.12:1
 const shoulder=sin(cycle*PI)*.24
 pose(a,{pitch:L(-1.57,-1.25,pull)+.16*air,hips:L(.84,1.08,pull),twist:shoulder-air*.48,nod:L(.36,1.11,pull)+air*.11,look:-.17*pull-air*.27,
  breath:air>.45,blink:beat>3.4&&beat<3.54,arms:f=>{
   const angle=cycle*PI+(f===1?0:PI*pull)
   const back=-sin(angle),recover=Math.max(0,back)
   const wide=1.08+.33*Math.max(0,cos(angle))
   return [V(L(1.4,back*reach,pull),L(1.12,cos(angle),pull),f*L(1.1,wide+.45*recover,pull)),V(L(.2,back-.08,pull),L(1.15,cos(angle-.52)+(fast?.32:.13)*recover,pull),f*L(.27,.71-.38*recover,pull))]
  },legs:f=>[pull*f*kick*(fast?.53:.38),pull*(.27+.18*f*kick),-1+pull*(-.16+.23*f*kick),pull*.06]})
}
export function divePose(a,t,round,grades=[]){
 const ready=S(t,.35,1.19),jump=S(t,1.19,1.52),open=S(t,3.21,3.94)
 const bye=wave(t,1.2,4.21)
 const sleeping=a.key==='lazy'&&t>1.7&&t<3.75
 const tuck=S(t,1.75,2.59)*(1-open)*(.58+.042*(grades[1]??10))
 const pike=round===1,flips=round===2?2.5:1.5
 const quality=(grades[0]||0)/10
 const start=ready-jump
 const bad=(1-(grades[2]||0)/10)*S(t,3.82,4.21)
 const u=clamp((t-1.31)/2.82),spin=TAU*flips*(u*.39+.61*S(u,.09,.9))
 const bend=.137*start
 const rise=jump*(1-open)
 pose(a,{pitch:-.34*start-spin+bad*.84,roll:sleeping?.32*wave(t,1.7,3.75):bad*.29,twist:bye*(round===1?.12:.41),hips:1.05,
  bend,nod:.12*start-.21*tuck,blink:sleeping,effort:!sleeping&&t>1.1&&t<1.6,
  arms:f=>{
   if(sleeping)return [V(.84,.28,.69*f),V(.38,.96,-.44*f)]
   const reach=S(t,.02,.54)-S(t,.62,1)+rise+open
   return [V(.38*reach-.92*start+.74*tuck,-.87+1.56*reach-1.22*tuck,f*(.46+.75*reach-.78*tuck)),V(.48+1.04*tuck,reach*1.78-.78-1.43*tuck,.32*f-.74*f*tuck)]
  },legs:()=>[.85*start+(pike?1.65:1.86)*tuck,1.7*start+(pike?.08:1.76)*tuck,-1.24*jump+.76*tuck,.04]})
 const flight=clamp((t-1.27)/2.94)
 // The final approach completes at the water surface; keep a downward velocity.
 return {travel:4.3*flight,dy:(.73+.27*quality)*7.8*flight*(1-flight)-7.6*flight*flight,
  asleep:sleeping,air:bye,quality:grades.reduce((s,g)=>s+(g||0),0)/30}
}
export function gymPose(a,t,round,grades=[]){
 const prince=a.key==='prince',princess=a.key==='princess'
 const sway=sin(3.5*t),err=(n,at)=>(1-(grades[n]??10)/10)*wave(t,at,at+.95)
 let yaw=0,y=0,dx=0
 if(round===0){
  const grace=wave(t,1.18,3.46),lift=S(t,.16,1.04),spin=S(t,3.12,4.12)
  const wobble=(err(0,1.27)+err(1,2.55)+err(2,3.76)+err(3,4.94))*.42
  const lean=grace*(princess?.68:.49)
  const turn=wave(t,3.16,4.12)
  yaw=.72*grace+TAU*spin+.22*wave(t,0,5.9)
  pose(a,{pitch:-lean,roll:wobble,hips:.5,nod:lean*.95+.12*S(t,4.45,5.1),look:-.5*grace,
   effort:wobble>.14,arms:f=>[V(.96*grace,-1+lift*(1.13+.25*f*grace+.75*turn),f*(.43+.7*lift)),V(.43+.43*grace,-1+lift*(1.04+.54*f*grace+.9*turn),f*.8)],
   legs:f=>f===1?[lean,0,lean]:[-.98*grace+turn*.68,turn*1.96,-1.39*grace-.7*turn,.5*grace]})
  dx=-.11*grace
 }else if(round===1){
  const load=S(t,1.13,2.06)-S(t,2.08,2.44)
  const u=clamp((t-2.19)/2.49),arc=4*u*(1-u)
  const land=wave(t,4.67,5.24)
  const tuck=S(u,.08,.39)-S(u,.61,.9),lift=S(t,.16,.96)-S(t,1.08,1.92)+S(t,2.1,2.48)
  const spin=TAU*(prince?2:1)*(.4*u+.6*S(u,.02,.98))
  y=arc*(prince?2.05:1.65)*(.8+.02*(grades[1]??10))
  yaw=.92*wave(t,1.49,5.6)
  const wobble=.49*err(3,4.97)
  pose(a,{pitch:spin-.45*load-.27*land,roll:wobble,hips:1.08,nod:.17*load-.2*tuck+.08*lift,effort:load>.35||land>.37||wobble>.13,
   bend:.144*(load+land),arms:f=>[V(-load+.87*tuck,.1+.7*lift-1.3*tuck,f*(1.36-.82*tuck)),V(.64*tuck+.18,1.2*lift-1.63*tuck,f*(.81-.88*tuck))],
   legs:()=>[.87*(load+land)+1.5*tuck,1.74*(load+land)+1.84*tuck,-arc,.05]})
 }else{
  const twirl=S(t,2.44,4.48),reach=wave(t,1.63,2.79)+wave(t,4.06,5.29)
  const flight=wave(t,2.25,4.68),finish=S(t,4.72,5.39)
  yaw=TAU*twirl*(princess?2:1)
  const opt=sin(t*3.51)*.4
  pose(a,{roll:.12*sway+err(3,4.91)*.3,nod:.55*flight-.11*finish,arms:f=>f===1?[V(.45,.12+reach*.42+opt,.98),V(.58,.26+reach*.53+opt,.63)]:[V(.13,.08+flight,.92*f),V(.26,.07+finish*.73,.9*f)],
   legs:f=>f===-1?[.55*flight,1.93*flight,-flight,.65*flight]:[0]})
 }
 return {yaw,y,dx}
}
export function preview(a,id,u){
 const t=6*u
 a.root.rotation.y=-PI/2
 const scores=[10,10,10,10]
 if(['Crawl','AirTurn'].includes(id)){
  a.root.rotation.y=-.65
  a.root.position.y=.18
  const time=id==='Crawl'?1.45+u*3.4:4.17+(u-.5)*1.54
  swimPose(a,time)
  return {time,festival:true,swimming:true}
 }else if(['Plunge','Pike'].includes(id)){
  a.root.rotation.y=-.56
  const local=u*4.16,round=id==='Plunge'?0:1
  const {travel}=divePose(a,local,round,scores)
  a.root.position.x=(travel-2.1)*.37
  a.root.position.y=.04+.83*wave(u,.3,1)+.36*S(u,.4,.84)
  return {time:6*round+local,festival:true,kind:'dive',round,local}
 }else{
  const round=['Arabesque','Somersault','Rhythm'].indexOf(id)
  const q=gymPose(a,t,round,scores)
  a.root.rotation.y+=q.yaw;a.root.position.y+=q.y;a.root.position.x=q.dx
  return {time:6*round+t,festival:true,kind:'gym',round,local:t}
 }
}
export function greeting(a,t){
 const u=clamp(t/2)
 if(a.key==='prince'){
  const open=Math.pow(wave(t,0,2),1.2)
  pose(a,{nod:.19*open,look:.11*open,arms:f=>[V(.24,-1+1.28*open,f*(.41+open)),V(.25,-1+1.52*open,f*.52)]})
 }else if(a.key==='princess'){
  const q=gymPose(a,.44+u*4.12,0,[10,10,10,10])
  a.root.rotation.y+=q.yaw;a.root.position.x+=q.dx
 }else a.sample(a.special,u,t)
}

