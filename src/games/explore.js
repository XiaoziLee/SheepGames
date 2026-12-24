import {V,PI,TAU} from '../kit.js'
import {advance,gateRadius,gates,stars,stones,bearing,distance,nearGate,traveller,wrap,limit,slope} from './trail.js'
import {trailInput} from './path-input.js'
import {park} from './park.js'
import {contactSound,haptics,sound} from './sound.js'
import {events} from './rules.js'

const $=id=>document.getElementById(id)
const setText=(e,text)=>{if(e.textContent!==text)e.textContent=text}
const {sin,cos,exp,abs}=Math

function runner(a,p,t){
 const speed=p.speed
 const turn=PI/2-p.angle
 a.root.rotation.y=turn-TAU*slope(0,1,p.spin)
 a.root.position.set(p.x,p.y,p.z)
 if(!p.grounded){
  // Use the jump clip for the tuck and arm swing. Take the authored rise
  // out before blending so only the ballistic trajectory moves the feet.
  const phase=.48-limit(p.vy/11.65,-1,1)*.203
  a.sample('Jump',phase,t)
  const rise=Math.max(0,a.model.getObjectByName('Body').position.y-.83)
  for(const key of ['Body','GloveL','GloveR','Racket']){
   const joint=a.model.getObjectByName(key)
   a.rig.save(joint);joint.position.y-=rise
  }
 }else{
  if(speed<.14)a.play('Breathe',t)
  else a.sample(speed<3?'Walk':speed<10?'Run':'Sprint',p.stride%1,t)
  const contact=p.landing<.26?sin(23*p.landing)*exp(-10*p.landing)*p.force:0
  const tilt=.095*p.lean+.042*speed/14.5+.083*slope(0,.12,p.rush),bank=p.bank*.184
  const drop=.167*contact+.056*abs(p.lean)+.031*abs(p.bank)
  a.rig.balance(tilt*sin(p.angle)+bank*cos(p.angle),-tilt*cos(p.angle)+bank*sin(p.angle),drop*a.model.scale.x)
 }
}

function radar(ctx,p,yaw,goal){
 ctx.clearRect(0,0,310,310)
 ctx.save();ctx.translate(155,155);ctx.rotate(-yaw)
 function dot(x,y,r,c){
  ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=c;ctx.fill()
 }
 dot(0,0,140,'#446e58')
 dot(0,0,97,'#66875d')
 ctx.strokeStyle='#e8deb2b0';ctx.lineWidth=6
 ctx.beginPath();ctx.arc(0,0,103,0,TAU);ctx.stroke()
 for(const g of gates){
  const x=g.x*4.45,y=g.z*4.45
  ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(x,y);ctx.stroke()
 }
 for(const s of stars)if(!p.collected.has(s.star))dot(s.x*4.45,s.z*4.45,5,'#ffde67')
 for(const g of gates){
  const x=g.x*4.45,y=g.z*4.45
  dot(x,y,g===goal?20:14,'#11342d')
  dot(x,y,g===goal?15:10,g===goal?'#ffd966':p.played.has(g.kind)?'#6ffbd9':'#fff2ca')
 }
 dot(0,0,13,'#e9e3bd')
 ctx.translate(p.x*4.45,p.z*4.45);ctx.rotate(p.angle)
 ctx.strokeStyle='#193638';ctx.lineWidth=7;ctx.lineJoin='round'
 ctx.beginPath();ctx.moveTo(0,-23);ctx.lineTo(15,16);ctx.lineTo(0,10);ctx.lineTo(-15,16);ctx.closePath()
 ctx.stroke();ctx.fillStyle='#a5ffef';ctx.fill();ctx.restore()
}
export function explorer({scene,twilight,canvas,camera,players,focus,pause,race,quit,rumble}){
 const restPitch=.225
 let world,p,goal,yaw=0,pitch=restPitch,t=0,popup=0,floorY=0,guideAngle=null,clearance=0
 let inputYaw=0,heading=null,manual=0
 const at=V(),eye=V(),panel=$('roam'),mapDialog=$('routes'),entry=$('enterGate')
 const ctx=$('radar').querySelector('canvas').getContext('2d')
 const active=()=>!panel.hidden&&!document.querySelector('dialog[open]')
 const input=trailInput(canvas,{active,enter,pause,map,center:()=>guideAngle=p.angle,
  turn(dx,dy){guideAngle=null;yaw+=dx;inputYaw=yaw;manual=t+1.35;pitch=limit(pitch+dy,.17,.92)}})
 const routes=gates.map(g=>{
  const b=document.createElement('button'),tag=document.createElement('small')
  b.dataset.gate=g.kind
  b.append(g.label,tag)
  b.onclick=()=>choose(g)
  $('trailList').append(b)
  return {b,g,tag}
 })
 function choose(g){
  goal=g
  guideAngle=g?bearing(p,g):null
  mapDialog.close();sound('step')
 }
 function map(){
  if(!active())return
  clear()
  for(const {g,b,tag} of routes){
   b.setAttribute('aria-pressed',String(goal===g))
   tag.textContent=(p.played.has(g.kind)?'✓ ':'')+Math.round(distance(p,g))+' 米'
  }
  mapDialog.showModal()
 }
 function enter(){
  if(!active())return
  const g=nearGate(p)
  if(g&&p.grounded)race(g.kind)
 }
 $('waypoint').onclick=$('radar').onclick=map
 $('clearRoute').onclick=()=>choose(null)
 $('closeRoutes').onclick=()=>mapDialog.close()
 $('toLineup').onclick=quit
 $('trailHelp').onclick=pause
 entry.onclick=enter
 if(navigator.maxTouchPoints>0)panel.toggleAttribute('data-touch',true)
 function clear(){
  input.clear();heading=null;manual=0
  if(p)p.buffer=0
 }
 function show(reset){
  world??=park(scene,twilight)
  if(reset){
   p=traveller();goal=null;yaw=0;pitch=restPitch;floorY=0;guideAngle=null;popup=0;clearance=0
  }else{
   // Re-open the way out after a match. Keep the same footprint, jersey,
   // stars and map record even if the player ran right up to the railing.
   p.vx=p.vz=p.speed=p.lean=p.bank=p.redirect=p.rush=p.recover=0
   p.accelerating=false
   p.angle=yaw=bearing(p,{x:0,z:0});guideAngle=null;goal=null
  }
  world.root.visible=true
  clear();panel.hidden=false
  document.activeElement?.blur()
  update(0)
 }
 function hide(){
  clear();panel.hidden=true;popup=0
  if(world)world.root.visible=false
 }
 function effect(type){
  world.burst(p,type,t)
  if(type==='star'){
   popup=t+1.7
   $('prize').textContent=p.collected.size===8?'八颗星星已集齐！':'★  收集星星　'+p.collected.size+' / 8'
   sound('step')
  }else if(type==='spin')sound('swish')
  else contactSound({type,force:type==='step'?.20+.14*p.speed/11.8:type==='land'?p.force*.63:.43})
  if(haptics()&&type!=='step')rumble(type==='land'?.34*p.force:.22)
 }
 function frame(dt=0){
  const r=7.85+limit(.86-camera.aspect)*2.84
  const height=1.76+floorY
  const forward=.87
  // Raise the view when a ledge crosses the camera path. Lift quickly,
  // ease back down after the runner clears it, never steer the player.
  let lift=0
  for(const s of stones){
   const dx=p.x-s.x,dz=p.z-s.z
   const back=dx*sin(yaw)-dz*cos(yaw),side=abs(dx*cos(yaw)+dz*sin(yaw))
   if(back<.4||back>r+s.radius||side>s.radius+1)continue
   const rise=s.top+.62-height
   if(rise>0)lift=Math.max(lift,(Math.atan2(rise,back+forward)-pitch)*(1-slope(s.radius-.22,s.radius+1,side)))
  }
  clearance+=(lift-clearance)*(1-exp(-dt*(lift>clearance?32:6)))
  const angle=Math.min(.99,pitch+clearance)
  at.set(p.x+sin(yaw)*forward,height,p.z-cos(yaw)*forward)
  eye.set(-sin(yaw)*r*cos(angle),r*sin(angle),cos(yaw)*r*cos(angle)).add(at)
  focus(eye,at,49+limit(p.speed/14.5)*4.8+limit(.9-camera.aspect)*12)
 }
 function display(){
  const here=nearGate(p)
  const target=here||goal
  entry.hidden=!here||!p.grounded
  $('trailKeys').hidden=!entry.hidden
  if(here)setText(entry,'参加'+events[here.kind].title+(panel.hasAttribute('data-touch')?'':'　E'))
  $('prize').hidden=t>=popup||!entry.hidden
  const bearingText=target?target.label+' · '+Math.round(distance(p,target))+' 米':'场馆地图'
  setText($('waypoint').querySelector('span'),bearingText)
  $('heading').style.transform='rotate('+((target?bearing(p,target):0)-yaw)+'rad)'
  setText($('radar').querySelector('span'),'★ '+p.collected.size+' / 8')
  radar(ctx,p,yaw,goal)
 }
 function update(dt){
  if(active()){
   t+=dt
   const cmd=input.read(dt)
   if(guideAngle!==null){
    const diff=wrap(guideAngle-yaw)
    yaw+=diff*(1-exp(-16*dt))
    if(abs(diff)<.007){yaw=guideAngle;guideAngle=null}
   }
   // Latch the movement basis for the duration of a turn. Otherwise holding
   // a lateral direction while the camera catches up makes the runner orbit.
   const next=cmd.dx||cmd.dz?Math.atan2(cmd.dx,-cmd.dz):null
   if(heading===null||next===null||abs(wrap(next-heading))>.42)inputYaw=yaw
   heading=next
   const x=cmd.dx*cos(inputYaw)-cmd.dz*sin(inputYaw),z=cmd.dx*sin(inputYaw)+cmd.dz*cos(inputYaw)
   advance(p,{...cmd,x,z},dt,effect)
   if(heading!==null&&guideAngle===null&&manual<=t){
    const diff=wrap(inputYaw+heading-yaw)
    yaw+=limit(diff*(1-exp(-dt*6.8)),-dt*4.7,dt*4.7)
   }
   floorY+=(p.y-.17*(p.y-p.floor)-floorY)*(1-exp(-14*dt))
  }
  frame(dt);runner(players[0],p,t)
  world.update(p,t,camera.position,goal);display()
 }
 function stats(){
  const {x,y,z,vx,vy,vz,grounded,floor,speed,spin,angle}=p
  return {x,y,z,vx,vy,vz,grounded,floor,speed,spin,angle,yaw,pitch,gate:nearGate(p)?.kind,
   goal:goal?.kind,stars:[...p.collected],played:[...p.played],radius:gateRadius}
 }
 return {active,show,hide,clear,frame,update,stats,pad:input.pad,get floor(){return p.floor},finish:k=>p.played.add(k)}
}
