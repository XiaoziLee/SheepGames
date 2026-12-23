import {T,V,PI,TAU,random,texture,group,ball,mesh} from './kit.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'

export function softbox(renderer,scene,strength=.4){
 const gen=new T.PMREMGenerator(renderer),room=new RoomEnvironment()
 const env=gen.fromScene(room,.08)
 scene.environment=env.texture;scene.environmentIntensity=strength
 room.dispose();gen.dispose()
 return env
}
export function joint(parent,name,...xyz){
 const obj=group(parent,...xyz)
 obj.name=name
 return obj
}
const surfaces=new Map(),skins=new Map()
function grain(kind){
 if(surfaces.has(kind))return surfaces.get(kind)
 const knit=kind==='knit'
 const map=texture(256,256,(c,w,h)=>{
  const R=random(1332)
  c.fillStyle=knit?'#efefef':'#fcfcfc';c.fillRect(0,0,w,h)
  if(knit){
   c.lineCap='round'
   for(let j=-1;j<=32;j++)for(let i=-1;i<=31;i++){
    const x=i*8,y=j*8
    c.strokeStyle='#a7a7a763';c.lineWidth=3
    c.beginPath();c.moveTo(x+1,y-1);c.lineTo(x+4,y+6);c.lineTo(x+7,y-1);c.stroke()
    c.strokeStyle='#ffffff';c.lineWidth=2.3
    c.beginPath();c.moveTo(x+1,y);c.lineTo(x+4,y+5);c.lineTo(x+6,y);c.stroke()
   }
  }
  for(let i=0;i<(kind==='wool'?16000:4800);i++){
   const x=R()*w,y=R()*h
   c.strokeStyle=R()<.56?'#86868632':'#ffffffa3';c.lineWidth=.6+R()*1.22
   c.beginPath()
   if(kind==='wool')c.arc(x,y,R()*2.2+.7,R()*2,4+R()*2)
   else {c.moveTo(x,y);c.lineTo(x+.8,y+1.2)}
   c.stroke()
  }
 },1)
 map.repeat.set(kind==='wool'?3:2.5,1.65)
 map.name=kind+' weave'
 surfaces.set(kind,map);return map
}
export function surface(c,type='vinyl'){
 const id=type+c
 if(skins.has(id))return skins.get(id)
 const opts={
  vinyl:[.61,0],felt:[.86,0],wool:[.96,0],knit:[.88,0],sole:[.64,0],horn:[.48,.04],
  enamel:[.245,.12],chrome:[.285,.75],rubber:[.5,.12],glass:[.14,.28],eye:[.27,.04],glow:[.28,.04]
 }
 const [roughness,metalness]=opts[type]
 const p={color:c,roughness,metalness}
 if(['wool','knit','felt'].includes(type))p.map=grain(type)
 if(type==='glow'){p.emissive=c;p.emissiveIntensity=1.6}
 const m=new T.MeshStandardMaterial(p)
 m.name=type+' '+c;m.userData.surface=type
 skins.set(id,m)
 return m
}
// Variable-radius sweep along a curved centreline. The profile can taper to a tip,
// flatten into fur, or carry ridges. End rings close with two triangle fans.
export function sweep(parent,m,points,radii,n=26,sides=14,aspect=1,mod=t=>1){
 const path=new T.CatmullRomCurve3(points.map(p=>V(...p)))
 const {normals,binormals}=path.computeFrenetFrames(n,false)
 const pos=[],uv=[],faces=[],col=[],tmp=V(),p=V()
 for(let i=0;i<=n;i++){
  const t=i/n,k=t*(radii.length-1),a=Math.min(radii.length-2,Math.floor(k)),r=(radii[a]+(radii[a+1]-radii[a])*(k-a))*mod(t)
  path.getPointAt(t,p)
  for(let j=0;j<=sides;j++){
   const q=j*TAU/sides,init=pos.length/3
   tmp.copy(p).addScaledVector(normals[i],r*Math.cos(q)).addScaledVector(binormals[i],r*aspect*Math.sin(q))
   pos.push(...tmp.toArray());uv.push(j/sides,t)
   const shade=Math.min(1,.99*Math.pow(mod(t),3.1));col.push(shade,shade,shade)
   if(i*j){
    const v=init-sides-2
    faces.push(v,v+1,init,v,init,init-1)
   }
  }
 }
 const end=n*(sides+1)
 for(let i=1;i<sides-1;i++)faces.push(0,i+1,i,end,end+i,end+i+1)
 return form(parent,m,pos,uv,faces,col,sides)
}
function form(p,m,pos,uv,faces,col,segments){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(faces);g.computeVertexNormals()
 if(col)g.setAttribute('color',new T.Float32BufferAttribute(col,3))
 const no=g.attributes.normal,v=V(),v2=V()
 for(let j=0;j<no.count;j+=segments+1){
  v.fromBufferAttribute(no,j).add(v2.fromBufferAttribute(no,j+segments)).normalize()
  no.setXYZ(j,v.x,v.y,v.z);no.setXYZ(j+segments,v.x,v.y,v.z)
 }
 return mesh(p,g,m)
}
// Horizontal elliptical sections, bottom to top, with a movable centre.
export function shape(p,m,sections,n=36,squareness=1){
 const pos=[],uv=[],faces=[],col=[]
 const pow=x=>Math.sign(x)*Math.abs(x)**squareness
 const height=sections.at(-1)[0]-sections[0][0]
 sections.forEach(([y,w,d,z=0,x=0,shade=1],j)=>{
  for(let i=0;i<=n;i++){
   const a=TAU*i/n,k=pos.length/3
   pos.push(x+pow(Math.sin(a))*w,y,z-pow(Math.cos(a))*d)
   uv.push(i/n,(y-sections[0][0])/height)
   col.push(shade,shade,shade)
   if(j*i)faces.push(k-n-2,k-1,k,k-n-2,k,k-n-1)
  }
 })
 return form(p,m,pos,uv,faces,col,n)
}
export function puff(p,m,x,y,z,w,h=w,d=w,seed=1){
 const dome=ball(p,m,x,y,z,w,h,d,22)
 const g=dome.geometry=dome.geometry.clone()
 const at=g.attributes.position,col=[]
 for(let i=0;i<at.count;i++){
  const a=at.getX(i),b=at.getY(i),c=at.getZ(i)
  const f=Math.sin(4.6*a+3.8*b+seed)*Math.cos(5*c+b-2*seed)*.028+Math.cos(6.5*b+5*a*seed+4*c)*.012
  at.setXYZ(i,a*(1+f),b*(1+f),c*(1+f))
  const shade=Math.min(1,.91+b*.12+f)
  col.push(shade,shade,shade)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(col,3))
 g.computeVertexNormals()
 const n=g.attributes.normal
 for(let i=0;i<n.count;i++){
  if(Math.abs(at.getY(i))>.94)n.setXYZ(i,0,Math.sign(at.getY(i)),0)
 }
 return dome
}
// Flatten only the rigid pieces under a joint. Preserve UVs, material response
// and hand-painted occlusion while sharing one draw call per surface type.
const baked=new Map()
export function sculpt(root){
 const bins=new Map()
 root.updateWorldMatrix(true,true)
 const inv=root.matrixWorld.clone().invert()
 root.traverse(obj=>{
  const key=obj.material?.userData.surface
  if(!key||!obj.isMesh)return
  if(!bins.has(key))bins.set(key,[])
  bins.get(key).push(obj)
 })
 const temp=V()
 for(const [key,parts] of bins){
  const pos=[],nor=[],uv=[],col=[],index=[]
  for(const o of parts){
   const g=o.geometry,a=g.attributes,c=o.material.color
   const mat=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld),nm=new T.Matrix3().getNormalMatrix(mat)
   const start=pos.length/3
   for(let j=0;j<a.position.count;j++){
    temp.fromBufferAttribute(a.position,j).applyMatrix4(mat)
    pos.push(temp.x,temp.y,temp.z)
    temp.fromBufferAttribute(a.normal,j).applyNormalMatrix(nm)
    nor.push(temp.x,temp.y,temp.z)
    uv.push(a.uv?.getX(j)??0,a.uv?.getY(j)??0)
    let f=(a.color?.getX(j)??1)*(.94+.06*temp.y)
    const y=pos[pos.length-2],z=pos[pos.length-1],x=pos[pos.length-3]
    if(root.name==='Uniform')f*=1-.33*T.MathUtils.smoothstep(y,.99,1.3)
    if(root.name==='Crown'){
     if(key==='wool')f*=.78+.22*T.MathUtils.smoothstep(Math.hypot(x,y,z),.418,.682)
     if(key==='felt')f*=.86+.14*T.MathUtils.smoothstep(z,.35,.55)
    }
    if(root.name.startsWith('Sock'))f*=.89+.11*T.MathUtils.smoothstep(-y,.012,.16)
    if(root.name.startsWith('Sleeve'))f*=.79+.21*T.MathUtils.smoothstep(-y,.02,.23)
    col.push(f*c.r,f*c.g,f*c.b)
   }
   for(let j=0;j<(g.index?.count??a.position.count);j++)index.push(start+(g.index?g.index.getX(j):j))
   o.removeFromParent()
  }
  const geometry=new T.BufferGeometry()
  for(const [k,v] of Object.entries({position:pos,normal:nor,uv,color:col}))geometry.setAttribute(k,new T.Float32BufferAttribute(v,k==='uv'?2:3))
  geometry.setIndex(index);geometry.computeBoundingSphere()
  const id=key==='glow'?parts[0].material.name:key
  if(!baked.has(id)){
   const mat=parts[0].material.clone()
   mat.color.set(0xffffff);mat.vertexColors=true;mat.userData={};mat.name=id
   baked.set(id,mat)
  }
  const obj=mesh(root,geometry,baked.get(id));obj.name=root.name+'_'+key
 }
 const clear=g=>{for(const o of [...g.children]){if(o.isGroup&&!o.name){clear(o);if(!o.children.length)g.remove(o)}}}
 clear(root)
 root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}})
}
