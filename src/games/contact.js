import {T,PI} from '../kit.js'

// All accents share the actual world-space contact point. Two reusable meshes
// per court, no full-screen flashes and no transient objects added per hit.
export function contactBurst(root,boxing){
 const ringMaterial=new T.MeshBasicMaterial({transparent:true,toneMapped:false,depthWrite:false,side:T.DoubleSide})
 const ring=new T.Mesh(new T.RingGeometry(.954,1,60),ringMaterial)
 const points=[],colors=[]
 for(let i=0;i<13;i++){
  const a=i*2*PI/13+.06*Math.sin(i*58),w=i%2?.035:.082,r=i%3?.43:.27
  const len=i%3===0?1.04:i%3===1?.69:.86
  for(const [radius,angle] of [[r,a-w],[len,a],[r,a+w]]){
   points.push(radius*Math.cos(angle),radius*Math.sin(angle),.004)
   colors.push(1,i%2?.88:1,i%2?.31:1)
  }
 }
 const shape=new T.BufferGeometry()
 shape.setAttribute('position',new T.Float32BufferAttribute(points,3))
 shape.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const rays=new T.Mesh(shape,new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,transparent:true,depthWrite:false,side:T.DoubleSide}))
 root.add(ring,rays)
 ring.visible=rays.visible=false
 return (event,t,position)=>{
  const span=.115+(event?.force??0)*.123
  if(!event||t<0||t>=span){
   ring.visible=rays.visible=false;return
  }
  const progress=t/span,guard=event.type==='guard'
  const weight=event.force
  const radius=(boxing?.65:1.08)*(.35+.92*weight)
  const expanding=1-(1-progress)**3
  const size=radius*(.32+.68*expanding)
  ring.visible=weight>.34||event.perfect
  rays.visible=!guard&&progress<.82
  ring.position.copy(position);rays.position.copy(position)
  ring.scale.setScalar(size*.83)
  ringMaterial.color.setHex(guard?0x90eaff:event.perfect?0xffd331:0xfff8ed)
  ringMaterial.opacity=(1-progress)**1.55
  rays.rotation.z=event.side?-.15:.15
  rays.scale.set(size*(1.18+.19*weight),size*.94,1)
  rays.material.opacity=1-(progress/.82)**2
 }
}
