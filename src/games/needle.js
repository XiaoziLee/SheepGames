import {Vector3,CatmullRomCurve3} from 'three'
import {reliefBatch} from './relief.js'
const {sin,cos,PI,max,min,sqrt,abs,floor}=Math
const tau=PI*2
const blend=(a,b,t)=>a+(b-a)*t
const polar=a=>[sin(a),cos(a)]

// Project onto actual bind triangles. Sampling only the selected bone keeps
// a raised hand, a resting racket or an alternate eyelid out of the result.
function surface(pieces,unit,joint){
 const buckets=new Map()
 for(const o of pieces){
  const g=o.geometry,{position:p,skinIndex:skin}=g.attributes
  const indices=g.index.array,idx=o.skeleton.bones.findIndex(b=>b.name===joint)
  for(let k=0;k<indices.length;k+=3){
   const a=indices[k],b=indices[k+1],c=indices[k+2]
   if(skin.getX(a)!==idx)continue
   const x=p.getX(a)/unit,y=p.getY(a)/unit,z=p.getZ(a)/unit
   const u=p.getX(b)/unit-x,v=p.getY(b)/unit-y,w=p.getZ(b)/unit-z
   const j=p.getX(c)/unit-x,l=p.getY(c)/unit-y,h=p.getZ(c)/unit-z
   const det=u*l-v*j
   if(abs(det)<1e-7||max(z,z+w,z+h)<0)continue
   const tri=[x,y,z,u,v,w,j,l,h,1/det]
   const endX=floor((x+max(0,u,j))/4),endY=floor((y+max(0,v,l))/4)
   for(let r=floor((y+min(0,v,l))/4);r<=endY;r++){
    for(let f=floor((x+min(0,u,j))/4);f<=endX;f++){
     const key=r*128+f
     if(!buckets.has(key))buckets.set(key,[])
     buckets.get(key).push(tri)
    }
   }
  }
 }
 return (X,Y)=>{
  let depth=-Infinity
  for(const [x,y,z,u,v,w,j,l,h,inv] of buckets.get(floor(X/4)+floor(Y/4)*128)||[]){
   const s=((X-x)*l-(Y-y)*j)*inv,t=((Y-y)*u-(X-x)*v)*inv
   if(s>=-1e-5&&t>=-1e-5&&s+t<=1.00001)depth=max(depth,z+s*w+t*h)
  }
  return depth
 }
}

// Units below are hundredths of standing height, positive Z faces the viewer.
// Curves and trim use the host skeleton. No textures or screen-facing sprites.
export function needle(pieces,height,key){
 const unit=height/100,batch=reliefBatch(pieces[0]),surfaces={}
 let bone='Head',kind='造型'
 const bind=(id,type='造型')=>{bone=id;kind=type}
 // For moving features sample the bare face, without the nose, fringe or
 // spectacles. Those pieces should occlude the face when seen in profile.
 function skin(x,y){
  surfaces.skin??=surface(pieces.filter(o=>/杏桃|麦色|沙杏|烟灰/.test(o.material.name)),unit,'Head')
  const z=surfaces.skin(x,y)
  if(!Number.isFinite(z))throw Error(key+' face outside skin at '+[x,y])
  return z
 }
 function depth(x,y){
  const j=/^(Smile|Eyes|Focus|Blink|Effort|Breath)$/.test(bone)?'Head':bone
  surfaces[j]??=surface(pieces,unit,j)
  const z=surfaces[j](x,y)
  if(!Number.isFinite(z))throw Error([key,bone,x,y].join(' ')+' outside host surface')
  return z
 }
 function patch(color,n,m,fn){
  batch.patch('细节 · '+kind+' · '+key,bone,color,n,m,(u,v)=>{
   const [x,y,z,tint]=fn(u,v)
   return [x*unit,y*unit,z*unit,tint]
  })
 }
 function bead(color,x,y,z,w,h=w,d=w,a=0){
  const cx=cos(a),sx=sin(a)
  patch(color,16,10,(u,v)=>{
   const t=(v-.5)*PI,r=cos(t),dx=w*r*sin(tau*u),dy=h*sin(t)
   return [x+cx*dx-sx*dy,y+sx*dx+cx*dy,z+d*r*cos(tau*u)]
  })
 }
 // A tapered section perpendicular to the path, with optional flattening.
 function lock(color,points,flat=1,segments=0){
  const curve=new CatmullRomCurve3(points.map(v=>new Vector3(...v)),false,'catmullrom',.45)
  const steps=segments||max(9,4*(points.length-1)),rings=[]
  const frames=curve.computeFrenetFrames(steps,false)
  for(let k=0;k<=steps;k++){
   const t=k/steps*(points.length-1),i=min(points.length-2,floor(t))
   const center=curve.getPoint(k/steps)
   const radius=blend(points[i][3],points[i+1][3],t-i)
   const tangent=frames.tangents[k]
   const a=flat===1?frames.normals[k]:new Vector3(-tangent.y,tangent.x,0).normalize()
   const b=new Vector3().crossVectors(tangent,a).normalize()
   rings.push([center,a.multiplyScalar(radius),b.multiplyScalar(radius*flat)])
  }
  patch(color,10,steps,(u,v)=>{
   const [o,a,b]=rings[Math.round(v*steps)]
   return o.clone().addScaledVector(a,cos(tau*u)).addScaledVector(b,sin(tau*u)).toArray()
  })
 }
 // A curved ribbon follows the supplied geometry. Limit edge depth changes
 // so raised embroidery never stretches across the gap between two locks.
 function line(color,points,offset=.27){
  const curve=new CatmullRomCurve3(points.map(([x,y,r])=>new Vector3(x,y,r)),false,'catmullrom',.45)
  const steps=max(14,(points.length-1)*6)
  const rows=[]
  for(let i=0;i<=steps;i++){
   const p=curve.getPoint(i/steps),t=curve.getTangent(i/steps)
   const len=Math.hypot(t.x,t.y)||1
   const z=depth(p.x,p.y)
   rows.push([p.x,p.y,p.z,t.y/len,-t.x/len,z])
  }
  patch(color,steps,4,(u,v)=>{
   const [X,Y,r,dx,dy,Z]=rows[Math.round(u*steps)],t=2*v-1
   const x=X+t*r*dx,y=Y+t*r*dy
   return [x,y,max(Z-1,min(Z+1,depth(x,y)))+offset+.15*r*(1-t*t)]
  })
 }
 function oval(color,x,y,w,h,a=0,offset=.27){
  const [sn,cs]=polar(a),z=depth(x,y)
  patch(color,20,7,(u,v)=>{
   const r=sin((u-.5)*PI),dx=w*r,dy=h*(2*v-1)*sqrt(max(0,1-r*r))
   const X=x+dx*cs-dy*sn,Y=y+dy*cs+dx*sn
   return [X,Y,max(z-max(w,h),min(z+max(w,h),depth(X,Y)))+offset]
  })
 }
 function ring(color,x,y,z,w,h,r,tilt=0){
  patch(color,32,8,(u,v)=>{
   const [sn,cs]=polar(u*tau),a=r*cos(v*tau)
   return [x+(w+a)*cs,y+(h+a)*sn,z+r*sin(v*tau)+tilt*cs]
  })
 }
 return {bead,lock,line,oval,depth,skin,ring,patch,bind,finish:batch.finish}
}
