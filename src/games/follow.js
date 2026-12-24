import {V,clamp} from '../kit.js'
import {lanePoint} from '../race.js'
import {sizes} from './scale.js'

const {cos,sin,max,min,hypot}=Math
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)}

// Follow the athlete's support point. A jab, a swimming stroke or a spin
// should not make the lens mimic the rotation of the head or the torso.
export function followShot(focus,players,m,aspect,short,ball){
 const hero=players[0],a=hero.root.position
 const narrow=1-smooth(.48,1.08,aspect)
 const pad=short?.54:0
 const size=hero.profile.height/100
 const unit=.46+.54*size
 const eye=V(),aim=V()
 function chase(x,z,back,side,high,lead,offset,look,fov){
  eye.set(a.x-x*back-z*side,high,a.z-z*back+x*side)
  aim.set(a.x+x*lead-z*offset,look,a.z+z*lead+x*offset)
  focus(eye,aim,fov)
 }
 if(m.kind==='boxer'){
  const [blue,red]=m.people,dx=red.x-blue.x,dz=red.z-blue.z
  const gap=hypot(dx,dz),x=dx/gap,z=dz/gap
  const tall=max(size,players[1].profile.height/100)
  const k=.46+.33*size+.21*tall
  // The opponent is the horizontal pivot. Distant fighters reduce the
  // shoulder offset, so backing away never changes to a view of the ring.
  const far=smooth(2.56,6.45,gap),floor=sizes.ringHeight
  const back=(3.31+1.21*narrow+pad+.76*far)*k
  const side=(3.61-.54*narrow-1.53*far)*k
  const lift=(3.48+.94*narrow+.47*far)*k
  const lead=min(2.54,.49*gap)
  const at=floor+k*(1.06-.21*pad+.32*far)
  // Anchor the camera to the footwork simulation during impact and recoil.
  eye.set(blue.x-x*back-z*side,floor+lift,blue.z-z*back+x*side)
  aim.set(blue.x+x*lead,at,blue.z+z*lead)
  focus(eye,aim,48.5+13*narrow+5*pad)
 }else if(m.runners){
  const angle=m.lap?lanePoint(m.distance[0]+1.3,0).a:0
  const speed=clamp(m.speed[0]/11)
  chase(cos(angle),-sin(angle),(4.05+.56*narrow+pad)*unit,.69*unit,
   1.96*unit+.17*speed,1.06,-.13,.88*unit-.11*pad,46.8+4.3*speed+7*narrow)
 }else if(m.swimming){
  const u=smooth(.03,.85,m.time),power=m.sideState[0].surge
  chase(1,0,5.01+narrow+pad,1.33-.41*narrow,3.57+1.56*(1-u),
   .95,-.34,.22+1.57*(1-u),47+7*narrow+2.6*smooth(0,.51,power))
 }else if(m.kind==='dive'){
  // Stay to the outside of the platform, moving alongside the fall.
  const plunge=smooth(1.26,4.2,m.local),splash=smooth(3.88,4.32,m.local)
  const y=max(-.7,a.y)
  chase(0,1,3.8-1.49*plunge+pad,4.26+1.03*narrow+.84*plunge,
   y+3.64+1.13*plunge,.17,0,y+1.02-.67*plunge+.69*splash,44.5+9*narrow+4*pad)
 }else if(m.kind==='gym'){
  const aerial=m.round===2?smooth(1.67,2.6,m.local)*(1-smooth(4,5,m.local)):0
  chase(0,1,4.81+pad+.81*narrow+1.4*aerial,2.15,
   a.y+2.73+.94*aerial,.08,0,a.y+1.18+.94*aerial,46+9*narrow+3*pad)
 }else{
  const volley=m.kind==='volley'
  // Bound the lens by the shoe and the ball, including the space occupied
  // by the timing bar on a short landscape screen. Pan with the receiver.
  const lift=ball?smooth(2.9,5.6,ball.y):0
  const y=sizes.ballFloor
  const back=5.12+.49*narrow+pad+(volley?.64:0)
  eye.set(a.x-back,y+3.56+(volley?.59:0),a.z+1.87-.68*narrow)
  aim.set(a.x+1.36,eye.y,a.z*.68+.08)
  const dir=aim.clone().sub(eye).normalize()
  const down=Math.atan2(eye.y-y,(a.x-eye.x)*dir.x+(a.z-eye.z)*dir.z)
  const top=ball?Math.atan2(eye.y-ball.y,max(1,(ball.x-eye.x)*dir.x+(ball.z-eye.z)*dir.z)):0
  const bottom=(short?.344:volley?.47:.51)-.047*(1-lift)
  let spread=Math.tan((55+6*narrow+6*pad+3*lift)*Math.PI/360)
  for(let i=0;i<5&&ball;i++){
   const loss=down-Math.atan(bottom*spread)-top-Math.atan(.656*spread)
   if(loss<=0)break
   spread+=loss
  }
  const pitch=down-Math.atan(bottom*spread)
  aim.y-=eye.distanceTo(aim)*Math.tan(pitch)
  focus(eye,aim,Math.atan(spread)*360/Math.PI)
 }
}
