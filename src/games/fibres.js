import {T,V,random} from '../kit.js'

// Short, tapered guard hairs on the close-up silhouette. Their roots and tips
// use the same joint as the underlying fleece, even in a somersault.
function velvet(base){
 const {position,normal,cavity,skinIndex,skinWeight}=base.geometry.attributes
 const I=base.geometry.index.array,R=random(213)
 const a=V(),b=V(),c=V(),tangent=V(),p=V(),n=V(),side=V(),end=V()
 const count=I.length/3,area=new Float32Array(count)
 let total=0
 for(let k=0;k<count;k++){
  a.fromBufferAttribute(position,I[3*k]);b.fromBufferAttribute(position,I[3*k+1]);c.fromBufferAttribute(position,I[3*k+2])
  total+=b.sub(a).cross(c.sub(a)).length()*.5;area[k]=total
 }
 const grey=/狼毛|腹毛/.test(base.material.name)
 const budget=Math.min(18500,Math.ceil(total*2900))
 const coords=new Float32Array(budget*9),norms=coords.slice(),colors=coords.slice()
 const ids=new Uint16Array(budget*12),weights=new Float32Array(budget*12)
 let k=0
 for(let h=0;h<budget;h++){
  const cursor=total*(h+R())/budget
  while(k<count-1&&area[k]<cursor)k++
  const i=I[k*3],j=I[k*3+1],l=I[k*3+2]
  const u=Math.sqrt(R()),v=u*R()
  p.fromBufferAttribute(position,i).multiplyScalar(1-u)
   .addScaledVector(b.fromBufferAttribute(position,j),u-v).addScaledVector(c.fromBufferAttribute(position,l),v)
  n.fromBufferAttribute(normal,i).multiplyScalar(1-u)
   .addScaledVector(b.fromBufferAttribute(normal,j),u-v).addScaledVector(c.fromBufferAttribute(normal,l),v).normalize()
  tangent.set(R()-.5,R()-.5,R()-.5)
  side.crossVectors(n,tangent).normalize()
  const w=.0022+R()*.0031,len=(grey?.009:.013)+R()*.016
  const tint=(.87+R()*.19)*(1-(cavity?.getX(i)||0)*.64)
  end.copy(p).addScaledVector(n,len).addScaledVector(tangent,len*.91)
  n.addScaledVector(tangent,.25).normalize()
  for(let s=0;s<3;s++){
   const id=3*h+s
   const color=s===2?tint*1.15:tint
   a.copy(s===2?end:p).addScaledVector(side,s===0?-w:s===1?w:0).toArray(coords,3*id)
   n.toArray(norms,3*id)
   colors.fill(color,3*id,3*id+3)
   for(let f=0;f<4;f++){
    ids[id*4+f]=skinIndex.getComponent(i,f)
    weights[id*4+f]=skinWeight.getComponent(i,f)
   }
  }
 }
 const geometry=new T.BufferGeometry()
 for(const [key,buffer,stride] of [['position',coords,3],['normal',norms,3],['color',colors,3],['skinIndex',ids,4],['skinWeight',weights,4]])geometry.setAttribute(key,new T.BufferAttribute(buffer,stride))
 const mat=new T.MeshLambertMaterial({color:base.material.color,side:T.DoubleSide,vertexColors:true})
 // Both sides of a thin tuft are lit like the surface it sprouts from.
 mat.onBeforeCompile=prog=>{prog.fragmentShader=prog.fragmentShader.replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;', ''))}
 const shell=new T.SkinnedMesh(geometry,mat)
 shell.bind(base.skeleton,base.bindMatrix)
 shell.frustumCulled=false;shell.receiveShadow=true
 base.add(shell)
 return shell
}
export function grooming(){
 const kept=new Map()
 return actors=>{
  for(const [p,tufts] of kept){
   if(actors.includes(p))continue
   for(const o of tufts){o.removeFromParent();o.geometry.dispose();o.material.dispose()}
   kept.delete(p)
  }
  for(const p of actors){
   if(kept.has(p))continue
   const coats=[]
   p.model.traverse(o=>{if(o.isSkinnedMesh&&/羊绒|绒面|狼毛|腹毛/.test(o.material.name))coats.push(o)})
   kept.set(p,coats.map(velvet))
  }
 }
}
