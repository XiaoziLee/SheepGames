import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
export {T}
export const PI=Math.PI, TAU=2*PI, clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
export const V=(...p)=>new T.Vector3(...p)
export function random(seed=123){
  return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
}
export function group(parent,x=0,y=0,z=0){
  const g=new T.Group()
  g.position.set(x,y,z);parent?.add(g);return g
}
const materials=new Map(), geo=new Map()
export function paint(col,type='soft'){
  if(col?.isMaterial)return col
  let key=type+col
  if(!materials.has(key)){
    const mat=type==='lit'?new T.MeshBasicMaterial({color:col}):
      type==='satin'?new T.MeshStandardMaterial({color:col,roughness:.27,metalness:.12}):
      new T.MeshLambertMaterial({color:col})
    mat.userData.family=type
    materials.set(key,mat)
  }
  return materials.get(key)
}
const cached=(k,f)=>geo.get(k)??geo.set(k,f()).get(k)
export function mesh(p,geometry,col,x=0,y=0,z=0){
  const o=new T.Mesh(geometry,paint(col))
  o.position.set(x,y,z);p.add(o);return o
}
export function ball(p,c,x,y,z,w,h=w,d=w,n=16){
  const m=mesh(p,cached('s'+n,()=>new T.SphereGeometry(1,n,Math.max(5,n*.68|0))),c,x,y,z)
  m.scale.set(w,h,d);return m
}
export function box(p,c,x,y,z,w,h,d,r=0,segments=r>.03&&w>.5?1:3){
  if(r)return mesh(p,cached([w,h,d,r,segments].join('|'),()=>new RoundedBoxGeometry(w,h,d,segments,r)),c,x,y,z)
  const o=mesh(p,cached('box',()=>new T.BoxGeometry()),c,x,y,z);o.scale.set(w,h,d);return o
}
export function rod(p,c,x,y,z,top,bottom,h,n=16){
  return mesh(p,cached(['r',top,bottom,h,n].join('|'),()=>new T.CylinderGeometry(top,bottom,h,n)),c,x,y,z)
}
export function ring(p,c,x,y,z,r,t,n=32){
  return mesh(p,cached(['o',r,t,n].join('|'),()=>new T.TorusGeometry(r,t,9,n)),c,x,y,z)
}
export function line(p,c,start,end,r,r2=r,sides=10){
  let v=V(...end).sub(V(...start)),mid=V(...start).addScaledVector(v,.5)
  let a=rod(p,c,mid.x,mid.y,mid.z,r2,r,v.length(),sides)
  a.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return a
}
export function tube(p,c,points,r,n=24,sides=9){
  return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>V(...a))),n,r,sides,false),c)
}
export function texture(w,h,draw,wrap=0){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
  draw(canvas.getContext('2d'),w,h)
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace
  if(wrap)tex.wrapT=tex.wrapS=T.RepeatWrapping
  tex.anisotropy=4;return tex
}
export function sheet(parent,mat,x,y,z,w,h,flat=false){
  const q=mesh(parent,cached('plane',()=>new T.PlaneGeometry()),mat,x,y,z)
  if(flat)q.rotation.x=-PI/2
  q.scale.set(w,h,1);return q
}
// Batch parts in their joint's local frame. The eyes, limbs and props keep their pivots.
const bakedMaterials=new Map()
export function batch(root,cast=false,receive=cast){
  const bins=new Map()
  root.updateMatrixWorld(true)
  const back=root.matrixWorld.clone().invert()
  root.traverse(o=>{
    if(!o.isMesh||!o.material.userData.family)return
    const family=o.material.userData.family
    if(!bins.has(family))bins.set(family,[])
    bins.get(family).push(o)
  })
  for(const [family,els] of bins){
    const count=els.reduce((v,o)=>v+o.geometry.attributes.position.count,0)
    const pos=new Float32Array(count*3),norm=new Float32Array(count*3),col=new Float32Array(count*3)
    const index=[],v=V()
    let offset=0
    for(const el of els){
      const mat=new T.Matrix4().multiplyMatrices(back,el.matrixWorld)
      const normal=new T.Matrix3().getNormalMatrix(mat)
      const g=el.geometry, a=g.attributes
      for(let j=0;j<a.position.count;j++){
        v.fromBufferAttribute(a.position,j).applyMatrix4(mat).toArray(pos,(j+offset)*3)
        v.fromBufferAttribute(a.normal,j).applyNormalMatrix(normal).toArray(norm,(j+offset)*3)
        el.material.color.toArray(col,(j+offset)*3)
      }
      for(let j=0;j<(g.index?.count??a.position.count);j++)index.push(offset+(g.index?g.index.getX(j):j))
      offset+=a.position.count;el.removeFromParent()
    }
    const g=new T.BufferGeometry()
    for(const [key,data] of [['position',pos],['normal',norm],['color',col]])g.setAttribute(key,new T.BufferAttribute(data,3))
    g.setIndex(index);g.computeBoundingSphere()
    if(!bakedMaterials.has(family)){
      const m=paint(0xffffff,family).clone();m.vertexColors=true;m.userData={}
      bakedMaterials.set(family,m)
    }
    const model=mesh(root,g,bakedMaterials.get(family))
    model.castShadow=cast;model.receiveShadow=receive
  }
  return root
}
let shade
export function blob(parent,x,z,w,d,alpha=.38,y=.013){
  shade??=texture(128,128,ctx=>{
    let g=ctx.createRadialGradient(64,64,0,64,64,64)
    g.addColorStop(0,'rgba(41,16,46,1)');g.addColorStop(.52,'rgba(51,22,43,.65)');g.addColorStop(1,'rgba(51,22,43,0)')
    ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
  })
  return sheet(parent,new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false,opacity:alpha}),x,y,z,w,d,true)
}
