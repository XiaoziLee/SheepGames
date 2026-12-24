import {festivalEvents} from './festival.js'
import {impact} from './impact.js'
import {neutralPair,trigger} from './athletes.js'
import {sizes} from './scale.js'
// Keys 0, 1, 2 are the three physical buttons, left, centre and right.
// Both teams use the same timing, stamina and reach calculations.
const clip=x=>Math.min(1,Math.max(0,x))
export const events={
 ...festivalEvents,
 sprint:{title:'100 米短跑',hint:'蓄力起跑，交替加速，最后压线',how:'倒数时按住中键，看到「跑」就松开。左右交替加速，能量满时点中键爆发。最后 5 米再点中键压线。'},
 lap:{title:'400 米环跑',hint:'控好步频，留体力冲最后一弯',how:'按住中键，发令后松开。左右交替，每秒 2 到 3 步。节奏太快会消耗体力，降速可恢复。中键爆发也消耗体力，最后 5 米可以压线。'},
 bird:{title:'羽毛球',hint:'高远调后场，轻吊抢网前，高球跳杀',how:'自动跑位，在绿区挥拍。左键打高远，右键吊网前。对手回高球时可以用中键跳杀。交替打前后场，逼对手跑出空当。先得 3 分胜。'},
 volley:{title:'双人排球',hint:'队友传球，选线扣杀，预判拦网',how:'每边两人。来球按左键垫起，队友自动二传。进攻时左键直线、右键斜线，精准垫球后可用中键重扣。防守时用左右键猜线路，没拦住就准备垫球。先得 3 分胜。'},
 boxer:{title:'拳击',hint:'移动控距，侧步避拳，近身反击',how:'按住方向移动，快速连按两次同一方向可消耗体力快步突进、后撤或侧移。靠近后用刺拳抢先，或用重拳破防。对手起拳后，后撤或横移可以避开拳路。按住防守可减伤，来拳即将命中时按下可闪避，随即出拳反击。停手恢复体力。双方各有 12 点生命值，击倒对手或在 45 秒结束时生命值领先即可获胜。'}
}
function runner(){
 return {last:-2,foot:-1,power:0,frequency:0,stamina:1,charge:null,meter:0,burst:0,penalty:0,lean:false,chain:0,notice:'',until:-8,launch:0}
}
export class Track{
 constructor(lap=false,duo=false,profiles=neutralPair){
  this.profiles=profiles;this.activeUntil=[-9,-9]
  this.duo=duo;this.lap=lap;this.kind=lap?'lap':'sprint'
  this.length=lap?400:100;this.time=-3;this.distance=[0,0];this.speed=[0,0];this.times=[null,null]
  this.runners=[runner(),runner()];this.finished=null;this.aiNext=.21;this.aiStep=0;this.serial=0
 }
 get done(){return this.finished!==null&&this.time-this.finished>=.95}
 get winner(){
  const [a,b]=this.times.map(v=>v??Infinity)
  return a===b||Math.abs(a-b)<.001?-1:a<b?0:1
 }
 say(r,s,d=.88){r.notice=s;r.until=this.time+d;this.serial++}
 canBurst(i){const r=this.runners[i];return r.burst<=0&&r.meter>=.999&&(!this.lap||r.stamina>.21)}
 press(i,k,down=true){
  const r=this.runners[i],t=this.time,athlete=this.profiles[i]
  if(this.times[i]!==null)return
  if(k===1){
   if(!down){
    if(r.charge===null)return
    const held=clip(-r.charge/1.12);r.charge=null
    if(t<0){r.penalty=.31;this.say(r,'抢跑了',Math.max(.85,.48-t));return 'miss'}
    if(t>.54){this.say(r,'起跑偏慢');return}
    const perfect=t<=.24+athlete.react&&held>.63
    r.launch=(perfect?1:.55)*held;r.power=.55*r.launch;r.meter=.22*r.launch
    if(perfect&&athlete.launch>1){r.launch*=athlete.launch;trigger(this,i)}
    this.say(r,perfect?'完美起跑！':'起跑加速')
    impact(this,'boost',i,perfect?.68:.45,perfect)
    return 'power'
   }
   if(t<0){if(!r.penalty&&r.charge===null)r.charge=t;return 'ready'}
   if(this.length-this.distance[i]<=5&&!r.lean){
    r.lean=true;this.say(r,'压线！');impact(this,'boost',i,.4);return 'hit'
   }
   if(this.canBurst(i)){
    r.burst=this.lap?2.75:1.48;r.meter=0
    if(athlete.perk==='burst'){r.burst*=1.15;trigger(this,i)}
    if(this.lap)r.stamina=Math.max(0,r.stamina-.16/athlete.paceTank)
    this.say(r,'爆发冲刺！',1.1);impact(this,'boost',i,.75);return 'power'
   }
   if(r.burst<=0)this.say(r,this.lap&&r.stamina<=.21?'体力不足':'交替跑来蓄能',.54)
   return
  }
  if(!down||t<r.penalty||r.foot===k||t-r.last<.084)return
  const gap=t-r.last
  r.last=t;r.foot=k;r.frequency=.38*r.frequency+.62/gap
  const steady=this.lap?gap>=.308&&gap<=.53:gap<=.37
  r.chain=steady?r.chain+1:0
  r.power=clip(r.power+(this.lap?.475:.41))
  if(this.lap)r.power=Math.max(r.power,Math.min(.944,1.39-.998*gap))
  const boost=athlete.perk==='meter'&&r.chain>=3&&r.burst<=0&&r.meter<1
  const save=athlete.perk==='saving'&&this.lap&&steady&&r.stamina>0
  if(boost||save)trigger(this,i)
  if(r.burst<=0)r.meter=clip(r.meter+(steady?(this.lap?.049:.082):.023)*(boost?1.22:1))
  if(this.lap)r.stamina=clip(r.stamina-(.014+.07*clip((.325-gap)/.2))/athlete.paceTank*(save?.76:1))
  return 'step'
 }
 advance(dt){
  const end=this.time+dt
  while(this.time<end&&!this.done){
   const t=this.time,d=Math.min(end-t,1/120)
   if(!this.duo&&t>=this.aiNext){
    const r=this.runners[1]
    this.press(1,this.aiStep++%2*2)
    if(this.canBurst(1)&&(!this.lap||this.distance[1]>310||r.stamina>.69)||this.distance[1]>this.length-3.3&&!r.lean)this.press(1,1)
    this.aiNext+=this.lap?.456+.036*Math.sin(t*.73):.335+.048*Math.cos(t*1.8)
   }
   if(t+d>0)for(let i=0;i<2;i++){
    if(this.times[i]!==null)continue
    const r=this.runners[i],s=Math.min(t+d,d),athlete=this.profiles[i]
    if(r.charge!==null&&t>.55){r.charge=null;this.say(r,'错过起跑')}
    r.power=clip(r.power-s*(this.lap?1.08:1.17))
    r.burst=Math.max(0,r.burst-s)
    const recovering=athlete.perk==='recover'&&this.lap&&t-r.last>.52&&r.stamina<1
    const stride=athlete.perk==='speed'&&r.chain>=4&&t-r.last<=(this.lap?.53:.37)
    if(recovering||stride)trigger(this,i)
    if(this.lap)r.stamina=clip(r.stamina+s*athlete.paceTank*(t-r.last>.52?recovering?.156:.12:.029))
    const base=this.lap?5.25+4.8*r.power*(.64+.36*clip(r.stamina*4.8))*(.5+.5*athlete.run):5.21+5.11*r.power*athlete.run
    const goal=t<r.penalty?0:base*(stride?1.02:1)+(r.burst>0?2.3*athlete.drive:0)+r.launch*3.85*clip(1-t/1.18)+(r.lean?1.8:0)
    const v=this.speed[i],response=r.lean?14:r.burst>0?11.4:goal>v?8.8:5.7
    const next=goal+(v-goal)*Math.exp(-s*response)
    const step=(v+next)*s*.5,left=this.length-this.distance[i]
    // The run animation covers one left/right pair every 4.72 metres.
    const phase=this.distance[i]/2.36+.5
    if(t>.53&&step>0&&Math.floor(phase+step/2.36)>Math.floor(phase)){
     const until=(Math.ceil(phase)-phase)*2.36/step
     impact(this,'step',i,Math.min(.45,next*.035),false,t+s*until)
    }
    if(step>=left){
     this.distance[i]=this.length;this.times[i]=t+d-s+s*left/step;this.speed[i]=0
     if(this.duo||i===0)this.finished??=this.times[i]
    }else{this.distance[i]+=step;this.speed[i]=next}
   }
   this.time=end-t<=d?end:t+d
  }
 }
}

const dashTime=.145
const glide=t=>.5-.5*Math.cos(Math.PI*clip(t/dashTime))
function fighter(x,limit){return {x,z:0,limit,dx:0,dz:0,vx:0,vz:0,hx:-Math.sign(x),hz:0,
 neutral:true,tap:-5,tapX:0,tapZ:0,dash:-5,dashX:0,dashZ:0,leanX:0,leanZ:0,plant:0,
 stride:0,walk:0,stepX:0,stepZ:0,hp:12,stamina:1,move:'Guard',since:0,span:0,impact:0,dam:0,landed:false,
 held:false,blocking:false,evade:-1,counter:-1,cool:0,chain:0,last:-2,notice:'',until:0}}
export class Boxing{
 constructor(duo=false,rng=Math.random,profiles=neutralPair){
  this.profiles=profiles;this.activeUntil=[-9,-9]
  this.duo=duo;this.kind='boxer';this.rng=rng;this.time=-2.6
  this.scale=profiles.reduce((n,p)=>n+(p.scale??1)/2,0)
  this.people=profiles.map((p,i)=>fighter((i?1:-1)*1.26*this.scale,sizes.ring/2-.94*(p.scale??1)))
  this.finish=null;this.serial=0;this.impact=-2;this.attacker=-1;this.sound='';this.decision=.38;this.release=-1
 }
 get scores(){return this.people.map(f=>f.hp)}
 get gap(){const [a,b]=this.people;return Math.hypot(a.x-b.x,a.z-b.z)}
 reach(move){return this.scale*(move==='Jab'?2.76:move==='Counter'?3.15:3.02)}
 // Lock the punch direction at wind-up. Check the target again at contact.
 inLine(i){
  const f=this.people[i],b=this.people[1-i],x=b.x-f.x,z=b.z-f.z
  return x*f.hx+z*f.hz>0&&Math.hypot(x,z)<=this.reach(f.move)&&Math.abs(z*f.hx-x*f.hz)<.76*this.scale
 }
 // A held strafe follows the opponent around a complete circle. Only
 // the quick step is committed to a world direction at takeoff.
 motion(i,x,z){
  if(!this.people[i].follow)return [x,z]
  const a=this.people[i],b=this.people[1-i],r=this.gap
  const u=(b.x-a.x)/r,v=(b.z-a.z)/r
  return [-z*u-x*v,-z*v+x*u]
 }
 steer(i,x,z,follow=false,quick=false){
  const f=this.people[i],length=Math.hypot(x,z),n=Math.max(1,length)
  f.follow=follow
  const fresh=length>=.62&&f.neutral
  if(length<.3)f.neutral=true
  if(fresh)f.neutral=false
  f.dx=x/n;f.dz=z/n
  if(!fresh&&!quick||!length||this.time<0||this.finish!==null||(i&&!this.duo))return
  const ux=x/length,uz=z/length,t=this.time
  const twice=quick||t-f.tap<=.26&&ux*f.tapX+uz*f.tapZ>.83
  f.tapX=ux;f.tapZ=uz;f.tap=twice?-5:t
  if(!twice||f.blocking||f.stamina<.16||t<f.cool||t-f.dash<.51)return
  const [dx,dz]=this.motion(i,ux,uz)
  f.dash=t;f.dashX=dx;f.dashZ=dz;f.stamina-=.13
  f.vx=f.vz=0
  this.say(f,'快步');f.until=t+.31
  this.onImpact?.({type:'dash',side:i,force:.38,at:t})
 }
 stop(){
  for(const f of this.people){
   f.dx=f.dz=f.vx=f.vz=f.walk=f.leanX=f.leanZ=f.plant=0
   f.tap=f.dash=-5;f.neutral=true;f.queued=null
  }
 }
 walk(dt){
  // A floating-point remainder cannot provide a reliable velocity sample.
  if(dt<1e-8)return
  const [a,b]=this.people
  const next=this.people.map((f,i)=>{
   const age=this.time-f.dash
   // Integrate a short burst even when press and release fall between frames.
   const jump=age<dashTime+dt?1.14*this.scale*(glide(age)-glide(age-dt)):0
   const [dx,dz]=this.motion(i,f.dx,f.dz)
   const pace=4.62*this.profiles[i].run
   const recover=this.time<f.cool?(this.time<f.impact?.42:.71):1
   const speed=age<dashTime?0:pace*(f.blocking?.74:recover)
   const braking=dx*f.vx+dz*f.vz<=0
   const ease=1-Math.exp(-dt*(braking?63:44))
   f.vx+=(dx*speed-f.vx)*ease;f.vz+=(dz*speed-f.vz)*ease
   const bound=x=>Math.max(-f.limit,Math.min(f.limit,x))
   return {x:bound(f.x+dt*f.vx+jump*f.dashX),z:bound(f.z+dt*f.vz+jump*f.dashZ)}
  })
  // Remove only the inward part of each step. A stationary opponent keeps
  // their position and a glancing step can continue around them.
  const [p,q]=next,gap=Math.hypot(q.x-p.x,q.z-p.z),overlap=2.16*this.scale-gap
  if(overlap>1e-9){
   const x=(q.x-p.x)/gap,z=(q.z-p.z)/gap
   const left=Math.max(0,(p.x-a.x)*x+(p.z-a.z)*z),right=Math.max(0,(b.x-q.x)*x+(b.z-q.z)*z)
   const share=left+right>0?left/(left+right):.5
   p.x-=x*overlap*share;p.z-=z*overlap*share
   q.x+=x*overlap*(1-share);q.z+=z*overlap*(1-share)
  }
  this.people.forEach((f,i)=>{
   const x=Math.max(-f.limit,Math.min(f.limit,next[i].x)),z=Math.max(-f.limit,Math.min(f.limit,next[i].z))
   const dx=x-f.x,dz=z-f.z,d=Math.hypot(dx,dz)
   f.x=x;f.z=z
   const weight=clip(d/Math.max(dt*1.6,1e-8))
   const speed=Math.max(dt*4.62,d*.46,1e-8)
   const brake=clip(Math.hypot(f.leanX,f.leanZ)-d/speed)
   f.plant=Math.max(brake,f.plant*Math.exp(-dt*15))
   const response=1-Math.exp(-dt*(brake>.25?26:17))
   f.leanX+=(dx/speed-f.leanX)*response;f.leanZ+=(dz/speed-f.leanZ)*response
   f.walk+=(weight-f.walk)*(1-Math.exp(-dt*22))
   if(d<1e-7)return
   f.stepX=dx/d;f.stepZ=dz/d
   const step=Math.floor(f.stride)
   const quick=this.time-f.dash<dashTime
   f.stride+=d/((quick?.79:.62)*(this.profiles[i].scale??1))
   if(Math.floor(f.stride)!==step&&f.walk>.38)this.onImpact?.({type:'step',side:i,force:quick?.55:.26,at:this.time})
  })
 }
 get state(){return this.time<0?'ready':this.finish===null?'fight':'end'}
 get done(){return this.finish!==null&&this.time>=this.finish+.99}
 get winner(){const [a,b]=this.scores;return a===b?-1:a>b?0:1}
 say(f,s){f.notice=s;f.until=this.time+.68}
 emit(s){this.serial++;this.sound=s}
 press(i,k,down=true){
  const t=this.time,f=this.people[i],other=this.people[1-i],athlete=this.profiles[i]
  if(!down){if(k===1)f.held=f.blocking=false;return}
  if((!i||this.duo)&&k!==1&&this.finish===null&&t>=0&&t<f.cool&&f.cool-t<=.105){
   f.queued={k,until:t+.11};return
  }
  if(this.finish!==null||t<0||t<f.cool||f.stamina<=.02)return
  f.queued=null
  if(k===1){
   if(f.held)return
   f.held=true
   const until=other.impact-t
   if(other.dam&&!other.landed&&until>=0&&until<.205+athlete.react&&this.inLine(1-i)&&t>f.evade+.22&&f.stamina>.16){
    f.evade=t+.29;f.stamina-=.14;f.move='Dodge';f.span=.38;f.since=t;f.cool=t+.17
    f.counter=t+.82;f.dam=0;f.blocking=false;this.say(f,'闪避 · 快反击')
    return 'swish'
   }
   f.blocking=true;f.move='Guard';f.dam=0
   return 'ready'
  }
  const counter=f.counter>t,heavy=k===2,cost=counter?.12:heavy?.32*athlete.heavy/athlete.drive:athlete.perk==='jab'?.1275:.17
  if(f.stamina<cost){this.say(f,'稍作休息');return}
  f.blocking=f.held=false;f.stamina-=cost
  f.move=counter?'Counter':heavy?(f.chain%2?'Hook':'Cross'):'Jab'
  const gap=this.gap
  f.hx=(other.x-f.x)/gap;f.hz=(other.z-f.z)/gap
  f.dam=counter?athlete.counter:heavy?3:1
  if(!counter&&(heavy?athlete.heavy<1:athlete.perk==='jab'))trigger(this,i)
  f.counter=-1;f.since=t;f.impact=t+(counter?.23:heavy?.47:.195)
  f.span=counter?.49:heavy?.705:.355;f.cool=t+f.span;f.landed=false
  return 'swish'
 }
 think(){
  const bot=this.people[1],op=this.people[0],t=this.time
  if(bot.held&&t>this.release)this.press(1,1,false)
  const gap=this.gap,x=(op.x-bot.x)/gap,z=(op.z-bot.z)/gap
  const approach=gap>this.reach('Jab')-.18?Math.min(.9,(gap-2.48*this.scale)*3):bot.stamina<.23?-.66:0
  const circle=t>1.4&&gap<this.reach('Cross')&&t>=bot.cool?.34*Math.sin(2.5*t):0
  this.steer(1,approach*x-circle*z,approach*z+circle*x)
  if(gap>this.reach('Cross'))return
  if(t<this.decision||t<bot.cool||bot.held)return
  const r=this.rng()
  if(bot.counter>t)this.press(1,0)
  else if(bot.stamina<.32||r<.21||op.impact>t&&!op.landed&&r<.45){this.press(1,1);this.release=t+.39+this.rng()*.35}
  else this.press(1,r>.50||gap>this.reach('Jab')?2:0)
  this.decision=t+.55+this.rng()*.6
 }
 resolve(i){
  const t=this.time,f=this.people[i],target=this.people[1-i]
  if(!f.dam||f.landed||t<f.impact)return
  f.landed=true
  if(!this.inLine(i)){this.say(f,this.gap>this.reach(f.move)?'距离过远':'挥空');this.emit('swish');return}
  if(target.evade>=t){this.say(f,'打空');this.emit('swish');return}
  const blocked=target.blocking
  let damage=f.dam
  if(blocked){
   const armor=this.profiles[1-i].perk==='armor'
   if(armor)trigger(this,1-i)
   target.stamina=clip(target.stamina-(damage===1?.1:.29)*(armor?.7:1))
   damage=damage===1?0:target.stamina===0?2:1
  }
  this.impact=t;this.attacker=i;this.damage=damage
  impact(this,blocked?'guard':f.move==='Counter'?'counter':damage>=3?'heavy':'jab',i,blocked?.38:damage>=4?1:damage>=3?.91:.55)
  if(!damage){this.say(target,'挡住了');this.emit('guard');return}
  if(f.move==='Counter'&&damage>4)trigger(this,i)
  target.hp=Math.max(0,target.hp-damage)
  f.chain=t-f.last<1.42?f.chain+1:1;f.last=t;target.chain=0
  this.say(f,(f.move==='Counter'?'反击':blocked?'破防':f.chain>1?f.chain+' 连击':'命中')+' −'+damage)
  this.say(target,'−'+damage)
  if(!blocked&&target.impact>t+1e-5){
   target.dam=0;target.move='Guard';target.cool=t+.21
  }
  this.emit(damage>=3?'heavy':'jab')
 }
 advance(dt){
  const end=this.time+dt
  while(this.time<end&&!this.done){
   const d=Math.min(1/120,end-this.time)
   this.time=end-this.time<=d?end:this.time+d
   const t=this.time
   if(t<0||this.finish!==null)continue
   if(!this.duo)this.think()
   this.walk(d)
   for(let i=0;i<2;i++){
    const f=this.people[i],tank=this.profiles[i].tank
    if(t>=f.since+f.span){f.move='Guard';f.dam=0}
    if(f.queued&&t>=f.cool){
     const q=f.queued;f.queued=null
     if(t<=q.until)this.press(i,q.k)
    }
    const cover=f.blocking&&this.profiles[i].perk==='defense'
    if(cover)trigger(this,i)
    f.stamina=clip(f.stamina+d*(f.blocking?-(cover?.052:.104)/tank:(t>f.cool&&t-f.dash>=dashTime?.34:.042)*tank))
    if(!f.stamina&&f.blocking){f.held=f.blocking=false;f.cool=t+.51;this.say(f,'防守耗尽')}
   }
   // Resolve simultaneous strikes in one simulation step before checking a KO.
   this.resolve(0);this.resolve(1)
   if(t>=45||this.people.some(f=>!f.hp)){this.finish=t;this.stop()}
  }
 }
}

const pos=(x,z=0)=>({x,z})
const at=(actor,move,loc)=>({actor,move,...loc})
export class Rally{
 constructor(kind,duo=false,rng=Math.random,profiles=neutralPair){
  this.profiles=profiles;this.activeUntil=[-9,-9]
  this.kind=kind;this.bird=kind==='bird';this.duo=duo;this.rng=rng
  this.scores=[0,0];this.winner=-1;this.target=3;this.time=0;this.serial=0
  this.moves=0;this.best=0;this.reason='';this.server=1
  this.reset()
 }
 get done(){return this.state==='end'}
 get phase(){return clip(this.elapsed/this.duration)}
 get open(){return this.phase>=this.window&&this.phase<=.985}
 get active(){return this.state==='bird'||this.state==='dig'||this.state==='spike'}
 get window(){
  const p=this.profiles[this.side]
  return this.state==='spike'?.37:.415-p.react-p.read
 }
 // At the net both players share one timing bar. Serve reception and
 // badminton have a single striker, so their windows follow that player.
 get bonus(){const p=this.profiles[this.side];return this.state==='spike'?0:p.aim+p.lock}
 get sweet(){return this.phase>=.635-this.bonus&&this.phase<=.845+this.bonus}
 get targetShot(){return this.to.move}
 get help(){return this.state==='bird'?this.high?'高球 · 可以跳杀':'调动对手':this.state==='dig'?'垫给队友':this.state==='spike'?this.power?'重扣机会':'选择扣球线路':'队友二传'}
 home(){return this.bird?[pos(4.38),pos(4.38)]:[pos(5.38,1.14),pos(5.38,1.14),pos(1.92,-1.21),pos(1.92,-1.21)]}
 reset(){
  this.strike=null
  this.rest=this.home();this.previous=this.dest||this.rest
  this.dest=this.rest;this.hits=0;this.quick=false;this.power=false;this.fatigue=[0,0];this.lastMove=['','']
  this.high=false;this.side=1-this.server
  this.from=this.to=at(this.server,this.bird?'BirdServe':'VolleyServe',this.dest[this.server])
  this.set('serve',!this.moves?2.85:1.05,'ready')
 }
 set(state,duration,sound='hit'){
  this.state=state;this.serial++;this.duration=duration;this.elapsed=0;this.sound=sound
  this.keys=[null,null];this.bot=null;this.baseTo=this.to
  if(this.duo||!this.active)return
  const defend=this.side===0&&state==='spike'
  if(!defend&&this.side!==1)return
  let k=0,r=this.rng()
  if(state==='bird'){
   k=this.high&&r<.48?1:this.dest[0].x>4.45?2:0
   if(r>.78)k=this.rng()<.5?0:2
  }else if(state==='dig')k=r<.34?2:0
  else k=!defend&&this.power&&r<.64?1:r<.5?0:2
  const err=defend?.26:this.bird?.07+.033*this.hits+(this.shot==='Smash'?.22:0):state==='dig'?.095+(this.shot==='power'?.47:this.shot==='cross'?.25:0):.07
  if(this.rng()>err)this.bot={k,at:.5+this.rng()*.41}
 }
 press(i,k,down=true){
  if(!down||!this.active||this.keys[i]||i!==this.side&&this.state!=='spike'||this.phase<.1)return
  const defend=i!==this.side
  if(k===1&&(defend||this.state==='dig'||this.bird&&!this.high||!this.bird&&!this.power))return
  const q=this.open?this.sweet?2:1:0
  const shot=this.state==='bird'?['Forehand','Smash','NetDrop'][k]:this.state==='dig'?'Dig':defend?'Block':'Spike'
  const label=this.state==='bird'?['高远','跳杀','轻吊'][k]:this.state==='dig'?k?'快攻':'稳垫':defend?k?'拦斜线':'拦直线':['直线','重扣','斜线'][k]
  this.keys[i]={k,q,when:this.phase,shot,label}
  const p=this.profiles[i]
  if(this.state!=='spike'&&((p.lock&&q===2)||(p.read&&q&&this.phase<this.window+p.read)))trigger(this,i)
  if(q&&this.bird)this.to={...this.to,move:shot}
  if(q&&defend)this.dest[i+2]=pos(1.47,k===2?-.51:1.04)
  if(q&&!defend&&this.state==='spike')this.lane=k===2?-1.55:1.32
  // A key chooses a shot. Only the later collision can confirm a clean hit.
  return q?undefined:'swish'
 }
 fly(from,to,dest,state,duration,arc,sound){
  this.from=from;this.to=to;this.previous=this.dest;this.dest=dest;this.arc=arc
  this.set(state,duration,sound)
 }
 receive(shot,quality=1){
  const to=1-this.to.actor%2,from=this.to
  this.side=to;this.shot=shot;this.moves++;this.hits++;this.best=Math.max(this.best,this.hits)
  const next=this.home()
  if(this.bird){
   const drop=shot==='NetDrop',kill=shot==='Smash',deep=shot==='Forehand',weak=shot==='weak'
   this.high=deep||weak
   const x=drop?2.67:kill?5.94:deep?6.33:weak?4.28:4.93
   const speedup=quality===2?.10:0
   const striker=this.profiles[1-to],receiver=this.profiles[to]
   let duration=(drop?1.23:kill?1.05:weak?1.72:1.55)-speedup-Math.min(.22,this.hits*.017)
   if(drop&&quality===2&&striker.drop<1){duration*=striker.drop;trigger(this,1-to)}
   if(kill&&quality===2&&striker.perk==='smash'){duration*=.90;trigger(this,1-to)}
   if(kill)duration/=1+(striker.drive-1)*.4
   const travel=Math.abs(x-this.dest[to].x)
   this.strain=travel-(2.62*receiver.reach-this.fatigue[to])*duration
   next[to]=pos(x)
   const home=this.dest[1-to].x
   next[1-to]=pos(home+Math.max(-.74,Math.min(.74,4.36-home)))
   const mark=at(to,drop?'NetDrop':this.hits%2?'Forehand':'Backhand',next[to])
   this.fly(from,mark,next,'bird',duration,kill?1.31:drop?1.87:weak?3.64:3.15,kill?'heavy':'hit')
  }else{
   this.blockAttempt=this.state==='spike'&&!!this.keys[to]?.q
   const serve=shot==='serve',cross=shot==='cross',power=shot==='power'
   next[to]=pos(serve?5.38:cross?5.06:6.04,serve?1.14:this.lane)
   let duration=serve?1.76:((power?1.04:cross?1.34:1.46)-(quality===2?.09:0))/(1+(this.profiles[1-to].drive-1)*(power?.5:.2))
   const perk=this.profiles[1-to].perk
   if(serve&&perk==='serve'){duration*=.88;trigger(this,1-to)}
   if(power&&perk==='spike'){duration*=.9;trigger(this,1-to)}
   this.fly(from,at(to,'Dig',next[to]),next,'dig',duration,serve?3.0:power?1.21:1.9,power?'heavy':'hit')
  }
 }
 point(i,reason,drop){
  this.scores[i]++;this.reason=reason;this.pointSide=i;this.server=i
  if(this.scores[i]>=this.target)this.winner=i
  this.previous=this.dest;this.dest=this.dest.slice()
  this.from=this.to;this.to=drop||{...this.from,floor:true}
  this.arc=drop?.57:.09
  this.set('point',1.42,i?'miss':'point')
 }
 transition(){
  const a=this.side,b=1-a,k=this.keys[a],d=this.keys[b]
  switch(this.state){
   case 'point':if(this.winner>=0)this.set('end',1,'');else this.reset();break
   case 'serve':
    impact(this,this.bird?'serve':'spike',this.server,.38)
    this.receive('serve');break
   case 'bird':{
    if(!k?.q||this.strain>(k.q===2?.63:.24)){
     this.point(b,!k?.q?k?'挥拍失时':'没接到':'空当得分');break
    }
    const weak=this.strain>.08&&k.q!==2||k.q===1&&k.when>.89
    this.lastMove[a]=k.label
    const athlete=this.profiles[a]
    this.fatigue[a]=Math.min(.88,this.fatigue[a]+(k.shot==='Smash'?.22:.065)*athlete.fatigue/athlete.tank)
    if(athlete.fatigue<1)trigger(this,a)
    const cue=weak?'weak':k.shot==='Smash'?'smash':k.shot==='NetDrop'?'drop':'clear'
    impact(this,cue,a,({weak:.16,drop:.25,clear:.52,smash:.96})[cue],!weak&&k.q===2)
    this.receive(weak?'weak':k.shot,k.q)
    break
   }
   case 'dig':{
    if(!k?.q){this.point(b,k?'垫球失时':'落地得分');break}
    impact(this,'receive',a,k.q===2?.49:.34,k.q===2)
    this.quick=k.k===2;this.power=k.q===2
    if(this.quick&&!this.power&&this.profiles[a].perk==='dig'){this.power=true;trigger(this,a)}
    const p=this.home()
    p[a]=pos(3.87,1.11);p[a+2]=pos(1.98,-.95)
    this.fly(this.to,at(a+2,'Set',p[a+2]),p,'set',this.quick?.59:.97,2.36,'hit')
    break
   }
   case 'set':{
    impact(this,'toss',a,.25)
    const p=this.home()
    p[a]=pos(2.88,1.09);p[a+2]=pos(1.53,-2.12);p[b+2]=pos(1.78,-.5)
    this.lane=1.32
    this.fly(this.to,at(a,'Spike',p[a]),p,'spike',this.quick?1.04:1.45,1.88,'hit')
    break
   }
   case 'spike':{
    if(!k?.q){this.point(b,k?'起跳失时':'错过扣球');break}
    const power=k.k===1
    const special=this.profiles[b].block&&d?.q===2&&power&&k.q===2
    const stop=d?.q>0&&d.k===(k.k===2?2:0)&&(d.q===2||!this.quick&&k.q===1)&&(!power||k.q<2||special)
    impact(this,power?'slam':'spike',a,power?.98:k.q===2?.75:.59,k.q===2)
    if(stop&&special)trigger(this,b)
    if(stop){
     this.fly(this.to,at(b+2,'Block',this.dest[b+2]),this.dest.slice(),'block',.31,.41,'heavy')
    }else this.receive(power?'power':k.k===2?'cross':'line',k.q)
    break
   }
   case 'block':
    impact(this,'block',b,.83,true)
    this.point(b,'拦网得分',{actor:a,move:'Spike',x:2.1,z:this.lane,floor:true});break
  }
 }
 advance(dt){
  while(dt>1e-9&&!this.done){
   const d=Math.min(dt,this.duration-this.elapsed)
   const floor=this.state==='point'&&!this.bird&&this.phase<.29
   this.time+=d;this.elapsed+=d;dt-=d
   if(floor&&this.phase>=.29)impact(this,'bounce',this.to.actor%2,.33,false,this.time-this.elapsed+.29*this.duration)
   if(this.bot&&this.phase>=this.bot.at){
    const save=this.elapsed
    this.elapsed=this.bot.at*this.duration
    this.press(1,this.bot.k);this.elapsed=save;this.bot=null
   }
   if(this.elapsed+1e-8>=this.duration)this.transition()
  }
 }
}
