// X points east, -Z points north. Keep terrain, collision and the map in
// world units. The camera has its own heading, independent of the runner.
const {PI,sin,cos,max,min,hypot,abs}=Math
export const boundary=30,gateRadius=27.6
export const pace={run:8.9,sprint:14.5,dash:18}
const polar=(a,r)=>({x:sin(a)*r,z:-cos(a)*r})
export const gates=[
 ['sprint','短跑','#ca5134'],['bird','羽毛球','#347556'],
 ['swim','游泳','#147ea4'],['dive','跳水','#315991'],
 ['lap','环跑','#bc6130'],['gym','体操','#81529c'],
 ['boxer','拳击','#b84252'],['volley','排球','#1b8479']
].map(([kind,label,color],i)=>{
 const angle=i*PI/4
 return {kind,label,color,angle,...polar(angle,gateRadius)}
})
export const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
export const bearing=(a,b)=>Math.atan2(b.x-a.x,a.z-b.z)
export const wrap=a=>Math.atan2(sin(a),cos(a))
export const limit=(x,a=0,b=1)=>max(a,min(b,x))
export function slope(a,b,x){
 const p=limit((x-a)/(b-a))
 return p*p*(3-2*p)
}
export function lawn(x,z){
 const r=hypot(x,z),t=Math.atan2(x,-z)
 return slope(3,10,r)*(1-slope(21,25,r))*(.12*sin(r*.53)+.082*sin(x*.66+z*.41)+
  (.58+.37*cos(3*t+.6*r))*sin(4*t)**2)
}
// Natural stone steps between the eight spokes. The raised tops can only
// be reached from above. None of them obstructs a direct run to a gate.
export const stones=gates.flatMap(({angle},i)=>[0,1].map(k=>{
 const a=angle+PI/8,r=12+(i%3)*2.6+k*3.73
 const {x,z}=polar(a,r)
 return {x,z,radius:k?1.72:1.39,top:lawn(x,z)+(k?1.68:.86),star:k?i:null}
}))
export const stars=stones.filter(s=>s.star!==null)
export const nearGate=p=>gates.find(g=>distance(g,p)<3.15)
const grace=.095
export function traveller(){
 return {x:0,y:0,z:0,vx:0,vy:0,vz:0,speed:0,stride:0,angle:0,bank:0,lean:0,
  grounded:true,floor:0,grace,buffer:0,redirect:0,airStep:true,spin:1,air:0,landing:1,force:0,
  rush:0,recover:0,accelerating:false,collected:new Set(),played:new Set()}
}
function move(p,h,input,emit){
 let {x,z}=input
 const weight=hypot(x,z)
 p.rush=max(0,p.rush-h);p.recover=max(0,p.recover-h)
 if(input.fast&&weight>.12&&!p.accelerating&&p.recover===0){
  p.rush=.16;p.recover=.53;emit('dash',p)
 }
 p.accelerating=!!input.fast&&weight>.12
 if(!weight)p.rush=0
 const target=(p.rush?pace.dash:input.fast?pace.sprint:pace.run)/max(1,weight)
 x*=target;z*=target
 const dx=x-p.vx,dz=z-p.vz,speed=p.speed
 const reverse=x*p.vx+z*p.vz<0
 // Carry the push through zero speed during a reversal. Releasing the
 // stick still plants the feet without an extra step in the new direction.
 if(p.grounded&&reverse&&speed>3.5)p.redirect=.14
 else p.redirect=max(0,p.redirect-h)
 const acceleration=p.rush?154:p.grounded?(!weight?114:reverse?142:p.redirect?115:91):weight?62:31
 const mix=min(1,h*acceleration/max(.0001,hypot(dx,dz)))
 p.vx+=dx*mix;p.vz+=dz*mix
 const turn=weight?wrap(Math.atan2(x,-z)-p.angle):0
 p.angle+=limit(turn,-h*28,h*28)
 p.bank+=(limit(turn,-1,1)*min(1,speed/6)-p.bank)*(1-Math.exp(-h*14))
 const drive=limit((hypot(x,z)-speed)/6,-1,1)
 p.lean+=(drive-p.lean)*(1-Math.exp(-h*18))
 p.landing+=h
 p.spin=min(1,p.spin+h*2.48)
 if(p.buffer>0){
  const ground=p.grounded||p.grace>0
  // Late presses are reserved for a fresh takeoff on the next landing.
  const canFlip=p.airStep&&p.air>.11&&(p.vy>0||p.y-p.floor>.48)
  if(ground||canFlip){
   p.vy=ground?11.65:8.88
   if(!ground){p.airStep=false;p.spin=0}
   p.air=0;p.buffer=p.grace=0;p.grounded=false
   emit(ground?'launch':'spin',p)
  }
 }
 p.buffer=max(0,p.buffer-h)
 const ox=p.x,oz=p.z,oy=p.y,ground=p.grounded
 p.x+=h*p.vx;p.z+=h*p.vz
 const r=hypot(p.x,p.z)
 if(r>boundary){
  const nx=p.x/r,nz=p.z/r,radial=max(0,nx*p.vx+nz*p.vz)
  p.x*=boundary/r;p.z*=boundary/r
  p.vx-=radial*nx;p.vz-=radial*nz
 }
 if(!ground){
  p.air+=h
  // A tap cuts the ascent early. Falling is crisp even after a high jump.
  const gravity=p.vy>0?(input.hold?27:57):35
  p.y+=p.vy*h-.5*gravity*h*h;p.vy-=gravity*h
 }
 let slab=-Infinity
 for(const s of stones){
  const d=distance(p,s)
  if(d>s.radius+.22)continue
  if(oy>=s.top-.002||p.y>=s.top){
   if(d<=s.radius+.07)slab=max(slab,s.top)
   continue
  }
  const nx=(p.x-s.x)/d,nz=(p.z-s.z)/d,inside=min(0,nx*p.vx+nz*p.vz)
  p.x=s.x+nx*(s.radius+.22);p.z=s.z+nz*(s.radius+.22)
  p.vx-=inside*nx;p.vz-=inside*nz
 }
 const floor=max(lawn(p.x,p.z),slab)
 p.floor=floor
 p.grounded=ground?oy-floor<.15:p.y<=floor&&p.vy<=0
 if(p.grounded){
  p.y=floor
  if(!ground){
   p.landing=0;p.force=limit(-p.vy/13);emit('land',p)
  }
  p.air=0;p.vy=0;p.airStep=true;p.grace=grace
 }else p.grace=max(0,p.grace-h)
 p.speed=hypot(p.vx,p.vz)
 if(p.grounded){
  const phase=p.stride
  p.stride+=hypot(p.x-ox,p.z-oz)/(p.speed<3?2.15:p.speed<10?4.1:5.14)
  if(Math.floor(phase*2)!==Math.floor(p.stride*2)&&p.landing>.095)emit('step',p)
 }
 for(const s of stars)if(!p.collected.has(s.star)&&distance(s,p)<1.18&&p.y>=s.top-.04&&p.y<s.top+2.1){
  p.collected.add(s.star);emit('star',p)
 }
}
export function advance(p,input,dt,emit=()=>{}){
 if(input.jump)p.buffer=.146
 const n=Math.ceil(dt*120)
 for(let k=0;k<n;k++)move(p,dt/n,input,emit)
}
