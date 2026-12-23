import {PI,V,T} from '../kit.js'

// Stadium units. Author the fighters and the props together, independent of
// display aspect. Only the framing changes on a phone.
export const sizes={
 model:.86,lane:2,runner:.619,
 ring:9.28,ringHeight:.91,ballFloor:.24,
 badmintonNet:2.07,volleyNet:2.65
}
export function jumpLift(k,contactY){
 if(k!=='Spike'&&k!=='Block')return 0
 return Math.max(0,sizes.volleyNet+(k==='Spike'?.54:.35)-contactY)
}
const mix=T.MathUtils.lerp,smooth=T.MathUtils.smoothstep
export function matchFrame(focus,kind,aspect,base,match){
 const box=kind==='boxer',volley=kind==='volley'
 const narrow=1-smooth(aspect,.53,.97)
 let fov,at,ray,height
 if(box){
  // At this shallow angle the ropes on the near side project below the feet.
  fov=23.4
  const width=mix(8.48,8.07,narrow)
  height=Math.max(innerHeight<480?7.95:7.56,width/aspect)
  ray=V(.016,.442+.208*narrow,1)
  at=V(0,base+.83+narrow*.36,0)
  if(match){
   const [a,b]=match.people,depth=Math.abs(b.z-a.z),across=Math.abs(b.x-a.x)
   // Keep screen directions fixed. A higher view separates near and far fighters.
   ray.y+=.82*smooth(depth,0,3.1)
   height=Math.max(height,(across+4.7)/aspect,(innerHeight<490?8.7:7.5)+depth*1.28)
   at.set((a.x+b.x)*.5,base+.84+.22*narrow,(a.z+b.z)*.5)
  }
 }else{
  // Move around the blue end on portrait displays, so the two players
  // occupy opposite halves of the screen rather than a narrow ribbon.
  const angle=mix(volley?.143:.189,1.39,narrow)
  const pitch=mix(volley?.486:.379,.858,narrow)
  ray=V(-Math.sin(angle),Math.tan(pitch),Math.cos(angle))
  fov=mix(30,25,narrow)
  const length=volley?15.4:15.16,depth=volley?8.36:6.56
  const projected=length*Math.abs(Math.cos(angle))+depth*Math.sin(angle)
  const span=projected*(1.055+.033*narrow)
  const fullHeight=innerHeight<480?11.85:10.38
  height=Math.max(mix(fullHeight,volley?21.8:21.6,narrow),span/aspect)
  at=V(-.28*narrow,base+mix(volley?1.98:2.14,1.15,narrow),0)
 }
 const distance=height/(2*Math.tan(fov*PI/360))
 focus(ray.setLength(distance).add(at),at,fov)
}
export function trackFrame(focus,aspect,a,b,lap){
 const gap=Math.hypot(a.x-b.x,a.z-b.z)
 const phone=1-smooth(aspect,.57,1.12)
 const fov=mix(32,26,phone)
 // Keep the lanes separated in projection, particularly in a tight bend.
 const tangent=V(Math.cos(a.a),0,-Math.sin(a.a))
 const delta=V(b.x-a.x,0,b.z-a.z)
 const mid=V((a.x+b.x)*.5,1.08,(a.z+b.z)*.5)
 let ray
 if(lap){
  // Use the same side of the chord through overtakes. The tangent damps
  // the change in angle when runners are on adjacent lanes in a tie.
  ray=V(-delta.z,0,delta.x).addScaledVector(tangent,2.6).normalize()
  ray.y=.57+smooth(gap,9,27)*.85
 }else{
  ray=V(2.36,0,b.x-a.x+.31).normalize()
  ray.y=.31+.08*smooth(Math.max(a.x,b.x),15,24)+.62*smooth(gap,4,15)
 }
 // A staggered start spans much of a bend. Turn the line between runners
 // towards the long dimension of the screen on narrow viewports.
 const lengthwise=(1-smooth(aspect,.49,1.3))*smooth(gap,3.6,8.8)
 if(lengthwise>0){
  const pitch=ray.y
  const axis=V(-delta.z,0,delta.x).normalize().applyAxisAngle(V(0,1,0),-1.34)
  ray.y=0;ray.lerp(axis,lengthwise).normalize()
  ray.y=mix(pitch,.66,lengthwise)
 }
 ray.normalize()
 const right=V(ray.z,0,-ray.x).normalize(),top=V().crossVectors(ray,right)
 const height=Math.max(innerHeight<480?5.54:5.07,(Math.abs(delta.dot(right))*1.094+3.16)/aspect,(Math.abs(delta.dot(top))+2.82)*1.65)
 const d=height/(2*Math.tan(fov*PI/360))+Math.abs(delta.dot(ray))*.30
 focus(ray.multiplyScalar(d).add(mid),mid,fov)
 return {height,gap}
}

// Use separate tracking shots only when a shared wide shot would make the
// runners too small. The two views use the same lens, speed and world units.
export function runnerFrame(camera,point,aspect,stacked,i){
 const angle=point.a-.37
 const target=V(point.x,stacked?(i?.14:1.82):.94,point.z)
 const h=Math.max(stacked?6.12:innerHeight<480?6.41:5.62,3.6/aspect)
 camera.aspect=aspect;camera.fov=30
 const ray=V(Math.cos(angle),.29,-Math.sin(angle))
 camera.position.copy(ray.setLength(h/(2*Math.tan(PI/12))).add(target))
 camera.lookAt(target);camera.updateProjectionMatrix()
}

