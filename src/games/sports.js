import {sizes,jumpLift,matchFrame,trackFrame} from './scale.js'
import {ringside} from './ringside.js'
import {venuePaint} from './theme.js'
import {flight} from './impact.js'
import {contactBurst} from './contact.js'
import {gameFloor} from './surfaces.js'
import {T,V,PI,group,box,clamp} from '../kit.js'
import {lanePoint} from '../race.js'
import {ground} from '../equipment.js'
const mix=T.MathUtils.lerp,smooth=(p,a,b)=>T.MathUtils.smoothstep(p,a,b)
// A short settling phase keeps the striking pose at the exact scheduled
// contact. Once a shot is chosen the receiver pushes off and plants early.
export function approach(p,start,end,input){
 const s=smooth(p,start,end)
 if(!input?.q||p<=input.when||input.when>=end)return s
 const u=clamp((p-input.when)/(end-input.when))
 return s+(1-s)*.91*smooth(u,0,.57)
}
export function runWeight(t,r,angle,lap,v){
 const charge=r.charge===null?0:smooth(t-r.charge,0,.34)
 const push=r.launch*(1-smooth(t,.09,.67))
 const drive=r.burst>0?1-smooth(.14-r.burst,0,.14):0
 const plant=t>=0&&r.foot>=0?1-smooth(t-r.last,0,.135):0
 const forward=.09*charge+.172*push+.084*drive+.043*plant
 const bank=lap?.14*smooth(Math.abs(Math.sin(angle)),0,.24)*clamp(v/9):0
 return {x:forward*Math.cos(angle)-bank*Math.sin(angle),z:-forward*Math.sin(angle)-bank*Math.cos(angle),
  drop:.072*charge+.034*push+.027*plant+.018*drive}
}
// A narrow, fading wake makes the small white shuttle legible in the stands.
// It follows the same parabola as the ball, including the last few centimetres.
function wake(parent,bird){
 const geometry=new T.BufferGeometry(),xyz=new Float32Array(13*6),rgba=[],indices=[]
 for(let i=0;i<=12;i++){
  for(let j=0;j<2;j++)rgba.push(1,.94,.54,.72*(1-i/12)**1.5)
  if(i>0){const a=2*i;indices.push(a-2,a-1,a,a,a-1,a+1)}
 }
 geometry.setAttribute('position',new T.BufferAttribute(xyz,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(rgba,4));geometry.setIndex(indices)
 const ribbon=new T.Mesh(geometry,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false}))
 ribbon.frustumCulled=false;parent.add(ribbon)
 return (from,to,arc,p,active)=>{
  ribbon.visible=active&&p>0
  if(!ribbon.visible)return
  for(let i=0;i<=12;i++){
   const u=clamp(p-i*.011),dx=to.x-from.x,dy=to.y-from.y+4*arc*(1-2*u)
   const width=(bird?.067:.094)*(1-i/12)/Math.max(.1,Math.hypot(dx,dy))
   for(let j=0;j<2;j++){
    const w=width*(2*j-1),a=6*i+3*j
    xyz[a]=mix(from.x,to.x,u)-w*dy
    xyz[a+1]=mix(from.y,to.y,u)+4*arc*u*(1-u)+w*dx
    xyz[a+2]=mix(from.z,to.z,u)
   }
  }
  geometry.attributes.position.needsUpdate=true
 }
}
export function competition(scene,players,focus,cast){
 const courts=new Map()
 const mark=group(scene)
 const first=lanePoint(0,0)
 mark.position.set(first.x,.044,first.z);mark.rotation.y=first.a
 box(mark,'#fffbda',0,0,0,.18,.015,1.94)
 for(let j=0;j<4;j++)box(mark,'#1a5761',.17,.005,-.74+j*.48,.11,.015,.24)
 let field,partners=[]
 const streaks=[0,1].map(i=>{
  const g=group(scene)
  for(let j=0;j<8;j++){
   const o=new T.Mesh(new T.SphereGeometry(1,8,5),new T.MeshBasicMaterial({color:j%2?0xffea43:i?0xff9278:0x63e7ff,transparent:true,depthWrite:false,opacity:.83}))
   g.add(o)
  }
  return g
 })
 function select(kind){
  for(const a of partners)if(!players.includes(a))a.root.visible=false
  partners=kind==='volley'?cast.filter(a=>!players.includes(a)).slice(0,2):[]
  partners.forEach((a,i)=>{a.root.visible=true;a.equip(i)})
  streaks.forEach(g=>g.visible=false)
  mark.visible=kind==='lap'
  if(field)field.root.visible=false
  field=null
  if(!['sprint','lap'].includes(kind)){
   if(!courts.has(kind)){
    const kit=ground(scene,kind,gameFloor,sizes)
    venuePaint(kit.root)
    kit.flash.visible=false
    kit.burst=contactBurst(kit.root,kind==='boxer')
    if(kind!=='boxer'){
     const bird=kind==='bird'
     kit.wake=wake(kit.root,bird)
     if(bird)for(const o of kit.obj.children)o.position.y+=.114
     kit.obj.scale.setScalar(bird?.61:sizes.model*.25/.313)
    }
    courts.set(kind,kit)
   }
   field=courts.get(kind);field.root.visible=true;field.contactTime=null
  }
  for(const p of cast)p.model.scale.setScalar(sizes.model*p.profile.scale)
  for(const p of players){
   p.root.rotation.y=0;p.root.position.set(-25,.036,p.team?23:25)
   p.model.position.set(0,0,0);p.model.rotation.z=0
   p.root.visible=true;p.equip(p.team)
  }
 }
 function warmup(clock){
  for(const [i,a] of players.entries()){
   const u=(clock+i*.4)%10
   a.root.position.set(-25,.036,i?23:25);a.root.rotation.y=0
   if(u<2.4)a.sample('Walk',u/1.2%1,clock)
   else if(u<4)a.sample('Jump',(u-2.4)/1.6,clock)
   else a.play('Breathe',clock)
  }
 }
 function trackCamera(race,aspect){
  const lanes=race.distance.map((d,i)=>race.lap?lanePoint(d,i):{x:-25+.5*d,z:i?23:25,a:0})
  return {lanes,...trackFrame(focus,aspect,...lanes,race.lap)}
 }
 function running(race,clock){
  players.forEach((actor,i)=>{
   actor.model.scale.setScalar(sizes.runner*actor.profile.scale)
   actor.equip(i,true)
   const {root}=actor,d=race.distance[i],v=race.speed[i]
   const {x,z,a}=race.lap?lanePoint(d,i):{x:-25+.5*d,z:i?23:25,a:0}
   root.position.set(x,.036,z);root.rotation.y=a
   const r=race.runners[i],g=streaks[i],boost=r.burst>0||r.launch>.5&&race.time<1.21
   g.visible=boost&&v>2
   if(g.visible){
    g.position.copy(root.position);g.rotation.y=a
    g.children.forEach((o,j)=>{
     const u=(clock*2.1+j*.27)%1
     o.position.set(-.42-u*1.44,.19+(j%4)*.14+u*.07,(j%2?1:-1)*(.23+.44*u))
     o.scale.set((1-u)*.48+.02,.022*(1-u),.04*(1-u))
    })
   }
   const t=race.time,left=race.length-d,after=race.times[i]===null?-1:t-race.times[i]
   if(t<0||t<r.penalty)actor.sample('Ready',.5625*smooth(t,-3,-.43)+(r.charge===null?0:.014*Math.cos(t*27)),clock)
   else if(t<.53)actor.sample('Start',clamp((t+.28)/1.12),clock)
   else if(after>=.43)actor.play(race.winner<0?'Clap':race.winner===i?'Victory':'Tired',clock)
   else if(r.lean||after>=0)actor.sample('Finish',after<0?.23+.27*(1-left/5):.5+.89*after,clock)
   else{
    const bend=race.lap&&Math.abs(Math.sin(a))>.12
    actor.sample(boost?'Sprint':bend?'Bend':v>9.1||left<18?'Sprint':'Run',d/4.72%1,clock)
   }
   if(after<0){
    const pose=runWeight(t,r,a,race.lap,v)
    actor.rig.balance(pose.x,pose.z,pose.drop*actor.model.scale.x)
   }
  })
 }
 function matchCamera(kind,aspect,match){matchFrame(focus,kind,aspect,field.height,match)}
 function match(m,t){
  if(m.kind==='boxer')return ringside(m,t,field,players)
  const {height,obj,landing,flash,ballShadow}=field
  const actors=players.concat(partners)
  const p=m.phase,st=m.state,serving=st==='serve',point=st==='point'||st==='end'
  const blocked=point&&m.reason==='拦网得分'
  const rebound=blocked?.044:0
  const yaw=i=>i%2?-PI+.51:-.51
  // Lift the hitter and blocker to the top of the net at their marked poses.
  const endpoint=mark=>{
   const i=mark.actor
   if(mark.floor){
    if(m.reason==='拦网得分')return V(i%2?mark.x:-mark.x,.21,mark.z)
    const v=endpoint({...mark,floor:false});v.y=m.bird?.055:.215;v.x+=i%2?.59:-.59;return v
   }
   const offset=actors[i].contact(mark.move)
   return offset.applyAxisAngle(V(0,1,0),yaw(i)).add(V(i%2?mark.x:-mark.x,.013+jumpLift(mark.move,offset.y),mark.z))
  }
  const from=endpoint(m.from),to=endpoint(m.to)
  if(m.to!==m.baseTo&&m.bird){
   const u=smooth(p,m.keys[m.side].when,1)
   to.lerp(endpoint(m.baseTo),1-u)
  }
  // Every hit has a distinct launch and recovery, even when positions alternate.
  for(const [i,a] of actors.entries()){
   const b=m.previous[i],d=m.dest[i],side=i%2,front=i>1
   const next=m.to.actor===i,last=m.from.actor===i
   const input=m.keys[side],defend=front&&side!==m.side&&st==='spike'&&input?.q
   const start=defend?input.when:last?.14:0,stop=defend?1:serving?.57:.81
   const stride=approach(p,start,stop,!serving&&(next||defend)?input:null)
   const x=mix(b.x,d.x,stride),z=mix(b.z,d.z,stride)
   const dx=(d.x-b.x)*(side?1:-1),dz=d.z-b.z,path=Math.hypot(dx,dz)
   const travel=!point&&path>.03?smooth(stride,0,.16)*(1-smooth(stride,.64,1)):0
   const turn=point?smooth(p,.06,.32):serving&&m.moves>0?1-smooth(p,.02,.5):0
   a.root.position.set(side?x:-x,height+.013,z)
   a.root.rotation.y=mix(yaw(i),-PI*.5+(side?-.31:.31),turn)
   a.equip(side,!point&&(m.bird?next:st==='set'?i===m.side:st==='spike'?next||i===3-m.side:next))
   function swing(k,u,wind){
    const beat=a.info[k].beat/a.info[k].frames
    a.sample(k,wind?beat*u:mix(beat,1,u),t)
    if(k==='Spike'||k==='Block'||k==='Smash'){
     const rise=clamp((u-.24)/.76),fall=clamp(u/.74)
     a.root.position.y+=jumpLift(k,a.contact(k).y)*(wind?rise*(2-rise):1-fall*fall)
     // Knees load before push-off and absorb the landing after the hands
     // leave the ball. At contact both envelopes are exactly zero.
     const load=wind?smooth(u,0,.16)*(1-smooth(u,.16,.34)):smooth(u,.68,.79)*(1-smooth(u,.79,1))
     if(load)a.rig.balance(0,0,load*.093*a.profile.scale)
    }
   }
   if(point){
    if(last&&blocked&&p<.31)swing('Block',clamp((m.elapsed-rebound)/(m.duration*.31-rebound)),false)
    else if(side===m.pointSide)a.sample(front?'Clap':'Victory',clamp(p*.94),t)
    else a.sample('Miss',clamp(.04+p*.73),t)
   }else if(serving&&next)swing(m.to.move,smooth(p,.43,1),true)
   else if(last&&!serving&&m.elapsed<.42){
    const hold=m.strike?.hold||0
    const f=clamp((m.elapsed-hold)/(.42-hold))
    swing(m.from.move,f*(1+.49*(1-f)),false)
   }
   else if(next&&!serving){
    const u=st==='block'?.68+.32*smooth(p,0,1):st==='set'?smooth(p,0,1):input?.q?smooth(p,Math.max(.38,input.when-.16),1):.15*smooth(p,.22,.68)
    swing(m.to.move,u,true)
   }else if(defend)swing('Block',.68*smooth(p,input.when-.05,1),true)
   else if(st==='dig'&&front&&side===m.side&&m.blockAttempt&&m.elapsed<.4)swing('Block',.68*(1-smooth(m.elapsed,0,.4)),true)
   else if(m.bird)a.sample('Forehand',.052+.042*Math.sin(t*4),t)
   else if(!front&&travel>.01)a.sample('Run',path*stride/3.34%1,t)
   else a.play('Breathe',t+i*.31)
   if(!point&&path>.03&&stride>0&&stride<1){
    const settle=smooth(stride,.59,.92)*(1-smooth(stride,.92,1))
    const weight=clamp(path/(2.45*m.duration))*(1-smooth(p,.86,1))
    const drive=(.165*travel-.105*settle)*weight/path
    // Turn into the chase, then square the shoulders back to the net.
    const yawDiff=Math.atan2(-dz,dx)-yaw(i)
    a.root.rotation.y+=clamp(Math.atan2(Math.sin(yawDiff),Math.cos(yawDiff)),-.82,.82)*travel*weight
    const cycle=m.bird||next||defend||front?{
     walk:travel*a.profile.scale,stride:stride*path/(.51*a.profile.scale),stepX:dx/path,stepZ:dz/path
    }:null
    a.rig.balance(dx*drive,dz*drive,(.045*travel+.079*settle)*a.profile.scale*weight,cycle)
   }
  }
  landing.visible=(st==='bird'||st==='dig')
  landing.position.x=to.x;landing.position.z=to.z
  landing.scale.x=landing.scale.z=1.13-.33*p+.05*Math.sin(t*14)
  obj.visible=ballShadow.visible=(!point||p<.54)&&(!serving||p>.38)
  const u=point?clamp((m.elapsed-rebound)/(m.duration*.29-rebound)):flight(m)
  let arc=m.arc||0
  if(!point&&!serving&&from.x*to.x<0){
   const net=from.x/(from.x-to.x)
   arc=Math.max(arc,((m.bird?sizes.badmintonNet+.26:sizes.volleyNet+.33)-mix(from.y,to.y,net))/(4*net*(1-net)))
  }
  field.wake(from,to,arc,u,!serving&&!point)
  obj.position.lerpVectors(from,to,u)
  obj.position.y+=serving?.91*Math.sin(PI*smooth(p,.49,1)):4*u*(1-u)*arc
  if(point&&!m.bird&&p>.29)obj.position.y+=.33*Math.sin(PI*(p-.29)/.25)
  if(m.bird){
   const v=to.clone().sub(from);v.y+=4*arc*(1-2*u)
   if(serving||point)v.set(-.2,-1,0)
   obj.quaternion.setFromUnitVectors(V(0,-1,0),v.normalize())
  }else obj.rotation.z=t*6
  ballShadow.position.x=obj.position.x;ballShadow.position.z=obj.position.z
  ballShadow.material.opacity=.43-.052*obj.position.y
  flash.position.copy(from);flash.position.z+=.21
  const contact=!serving&&(!point||blocked)&&m.strike
  field.burst(contact,m.elapsed,flash.position)
 }
 const target=V()
 function actorIndex(a){
  const i=players.indexOf(a)
  if(i!==-1)return i
  const j=partners.indexOf(a)
  return j===-1?-1:players.length+j
 }
 function lookAt(i,game){
  if(game?.kind==='boxer'&&i>=0&&i<2){
   const other=players[1-i]
   return other.model.getObjectByName('Head').getWorldPosition(target)
  }
  if((game?.kind==='bird'||game?.kind==='volley')&&field?.obj?.visible)return field.obj.getWorldPosition(target)
 }
 return {select,warmup,trackCamera,running,matchCamera,match,lookAt,actorIndex,
  ropes:eye=>field.ropes(eye),get surface(){return field?field.height+.003:.028}}
}
