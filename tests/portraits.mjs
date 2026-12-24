import assert from 'node:assert/strict'
import {Matrix4,Ray} from 'three'
import {actors,v} from './body.mjs'
import {proportions} from '../src/games/proportions.js'
import {village} from '../src/games/village-details.js'
import {teams} from '../src/games/team-details.js'
import {pack} from '../src/games/wolf-details.js'
import {guests} from '../src/games/guest-details.js'

// Sample the moving arm relative to its own convex host in bind space.
function checkReach(actor){
 const {model,root,sample,profile}=actor
 const torso=profile.key!=='egg'
 const paint=profile.key==='banana'?'侧毛':torso?'暖杏':'杏桃'
 const glove=torso?'暖杏':'眼白'
 let host
 model.traverse(o=>{if(o.isSkinnedMesh&&o.material.name.startsWith(paint))host=o})
 assert(host)
 const {bones,boneInverses}=host.skeleton
 const joint=bones.findIndex(b=>b.name===(torso?'Body':'Head'))
 const {position,skinIndex}=host.geometry.attributes,index=host.geometry.index.array
 const origin=v(),ray=new Ray(origin,v())
 let points=0
 for(let i=0;i<position.count;i++)if(skinIndex.getX(i)===joint){
  origin.add(v().fromBufferAttribute(position,i))
  points++
 }
 assert(points)
 origin.divideScalar(points)
 const a=v(),b=v(),c=v(),hit=v(),hand=v()
 function clearance(p){
  ray.direction.subVectors(p,origin).normalize()
  for(let i=0;i<index.length;i+=3){
   if(skinIndex.getX(index[i])!==joint)continue
   a.fromBufferAttribute(position,index[i]);b.fromBufferAttribute(position,index[i+1]);c.fromBufferAttribute(position,index[i+2])
   if(ray.intersectTriangle(a,b,c,false,hit))return p.distanceTo(origin)-hit.distanceTo(origin)
  }
  throw Error('Open surface on '+profile.key)
 }
 const offset=new Matrix4()
 const arms=['L','R'].map(side=>{
  const palm=v(),joint=bones.findIndex(b=>b.name==='Hand'+side)
  let count=0
  model.traverse(o=>{
   if(!o.isSkinnedMesh||!o.material.name.startsWith(glove))return
   const {skinIndex,position}=o.geometry.attributes
   for(let i=0;i<position.count;i++)if(skinIndex.getX(i)===joint){
    palm.add(a.fromBufferAttribute(position,i));count++
   }
  })
  assert(count)
  palm.divideScalar(count).applyMatrix4(boneInverses[joint])
  return {palm,wrist:bones[joint],shoulder:model.getObjectByName('Arm'+side),elbow:model.getObjectByName('Elbow'+side)}
 })
 const clips=['Idle','Walk','Run','Sprint','Jump','Finish','Start','Bend']
 if(torso)clips.push('Ready','Victory')
 for(const clip of clips){
  let inner=-Infinity,outer=Infinity
  const steps=torso?96:24
  for(let i=0;i<steps;i++){
   sample(clip,i/steps);root.updateMatrixWorld(true)
   offset.multiplyMatrices(bones[joint].matrixWorld,boneInverses[joint]).invert()
   for(const {palm,wrist,shoulder,elbow} of arms){
    if(torso)assert(clearance(elbow.getWorldPosition(hand).applyMatrix4(offset))>0,profile.key+' elbow hidden in '+clip)
    const reach=clearance(hand.copy(palm).applyMatrix4(wrist.matrixWorld).applyMatrix4(offset))
    const base=clearance(shoulder.getWorldPosition(hand).applyMatrix4(offset))
    outer=Math.min(outer,reach)
    inner=Math.max(inner,base)
   }
  }
  assert(inner<0,profile.key+' shoulder detached in '+clip)
  assert(outer>0,profile.key+' palm hidden in '+clip)
 }
}

const portraits=actors.filter(a=>!['sun','dark'].includes(a.profile.key))
const keys=portraits.map(a=>a.profile.key).sort()
const entries=[village,teams,pack,guests].flatMap(group=>Object.entries(group))
assert.equal(keys.length,48)
assert.deepEqual(entries.map(([key])=>key).sort(),keys)
assert.equal(new Set(entries.map(([,draw])=>draw)).size,keys.length)
assert.deepEqual(Object.keys(proportions).sort(),keys)
assert.equal(new Set(Object.values(proportions).map(d=>d.slice(0,-1).join(','))).size,keys.length)
const point=v(),e1=v(),e2=v()
let triangles=0,poses=0
for(const actor of portraits){
 const {profile,model,animations,root}=actor
 const key=profile.key,probes=new Map()
 let band=0,goggles=0
 const attachments=new Map(),shoes=new Set()
 model.traverse(o=>{
  if(!o.isSkinnedMesh)return
  const name=o.material.name,g=o.geometry
  const {skinWeight,skinIndex:j,position:p,normal,color}=g.attributes
  const names=o.skeleton.bones.map(b=>b.name)
  if(key==='dadi'&&name.startsWith('糖果粉')){
   for(let i=0;i<p.count;i++)shoes.add(names[j.getX(i)])
  }
  if((key==='swimmer'||key==='dadi')&&name.startsWith('云白')){
   // The new beard and tied ends replace only the low, detached tufts.
   const height=2.39*profile.height/100/(.86*profile.scale)
   for(let i=0;i<p.count;i++)if(names[j.getX(i)]==='Head')assert(p.getY(i)>.4*height,name)
  }
  if(key==='swimmer'&&name.startsWith('泳镜 ·')){
   // Keep the crown and medal out of the glass pass. Both lenses should
   // retain their highlights without multiplying two blue gradients.
   const tones=[[],[]]
   for(let i=0;i<p.count;i++){
    assert.equal(names[j.getX(i)],'Head')
    assert.equal(color.getX(i),color.getY(i))
    assert.equal(color.getX(i),color.getZ(i))
    tones[Number(p.getX(i)>0)].push(color.getX(i))
   }
   for(const lens of tones){
    assert(lens.length&&Math.min(...lens)>.46&&Math.max(...lens)-Math.min(...lens)>.21)
    goggles++
   }
  }
  if(key==='egg'&&/湖蓝|白瓷/.test(name)){
   for(let i=0;i<p.count;i++)if(p.getY(i)>.75*2.39*profile.height/100/(.86*profile.scale)){
    assert.equal(names[j.getX(i)],'Head',name+' disappears with Smile')
    band++
   }
  }
  if(!name.startsWith('细节 · '))return
  assert(name.endsWith(' · '+key))
  assert.equal(p.count,color.count)
  assert.equal(p.count,normal.count)
  for(let i=0;i<p.count;i++){
   const bone=names[j.getX(i)]
   if(key==='swimmer'||key==='dadi'){
    const part=name.split(' · ')[1]
    if(!attachments.has(part))attachments.set(part,new Set())
    attachments.get(part).add(bone)
   }
   if(key==='ramplayer'&&(bone==='ElbowL'||bone==='ElbowR')){
    // These wristbands sit just above the hands. A swapped left/right
    // binding looks normal at rest but jumps across the chest on a jab.
    const side=bone==='ElbowR'?1:-1
    const unit=2.39*profile.height/10000/(.86*profile.scale)
    assert(side*p.getX(i)>18*unit&&side*p.getX(i)<29*unit,'wristband side')
    assert(p.getY(i)>15*unit&&p.getY(i)<23*unit,'wristband height')
   }else assert(/^(Head|Body|ArmL|ArmR|FootL|FootR|Eyes|Focus|Blink|Smile|Effort|Breath|Cane|Bell)$/.test(bone),name+' joint '+bone)
   assert.equal(skinWeight.getX(i),1)
   assert(Math.abs(point.fromBufferAttribute(normal,i).length()-1)<.00001,name+' normal')
   assert(point.fromBufferAttribute(p,i).length()<4.8,name+' position')
   if(!probes.has(bone))probes.set(bone,{o,i})
  }
  const ids=g.index.array
  for(let i=0;i<ids.length;i+=3){
   const a=ids[i],b=ids[i+1],c=ids[i+2]
   assert(j.getX(a)===j.getX(b)&&j.getX(a)===j.getX(c),name+' split triangle')
   point.fromBufferAttribute(p,a)
   e1.fromBufferAttribute(p,b).sub(point)
   e2.fromBufferAttribute(p,c).sub(point)
   assert(e1.cross(e2).length()>1e-10,name+' degenerate triangle')
   triangles++
  }
 })
 assert(probes.has('Head'),key)
 if(key==='egg'){
  assert(band>0&&probes.has('Eyes')&&probes.has('Smile'))
  checkReach(actor)
 }
 if(key==='boar'){
  for(const b of ['Eyes','Focus','Blink','Smile','Effort','Breath','FootL','FootR'])assert(probes.has(b),b)
  checkReach(actor)
 }
 if(key==='banana'||key==='toad')checkReach(actor)
 if(['frog','toad','rhino','egg'].includes(key))
  for(const bone of ['Eyes','Focus','Blink','Smile','Effort','Breath'])assert(probes.has(bone),key+' '+bone)
 if(key==='frog'||key==='rhino'||key==='suo'||key==='ying')assert(probes.has('ArmR')&&probes.has('ArmL'),key+' sleeves')
 if(key==='ramplayer')assert(probes.has('ElbowL')&&probes.has('ElbowR'),'both wristbands')
 if(key==='swimmer'){
  assert.equal(goggles,2,'paired goggle lenses')
  for(const part of ['镜带','镜桥','下颌须'])assert.deepEqual(attachments.get(part),new Set(['Head']),part)
  assert.deepEqual(attachments.get('草叶'),new Set(['Smile']))
 }
 if(key==='dadi'){
  assert.deepEqual(shoes,new Set(['FootL','FootR']))
  for(const part of ['心形发卡','辫梢'])assert.deepEqual(attachments.get(part),new Set(['Head']),part)
  assert.deepEqual(attachments.get('金珠项链'),new Set(['Body']))
 }
 if(key==='toad')assert(probes.has('FootR')&&probes.has('FootL'))
 if(key==='redwolf')assert(probes.has('Eyes')&&probes.has('Smile'))
 if(key==='strong')assert(probes.has('ArmL')&&probes.has('ArmR'))
 if(key==='mei')assert(probes.has('FootL')&&probes.has('FootR'))
 if(['wizard','blackgoat','banana'].includes(key))
  for(const layer of ['Focus','Blink','Effort','Breath'])assert(probes.has(layer),key+' '+layer)
 if(key==='elder')assert(probes.has('Cane'))
 if(key==='pleasant')assert(probes.has('Bell'))
 // A sample on every used attachment joint at the start, middle and end
 // of each clip catches detached meshes, bad weights and invalid transforms.
 assert.equal(animations.length,33)
 for(const clip of animations)for(const phase of [0,.5,.999]){
  actor.sample(clip.name,phase)
  root.updateMatrixWorld(true)
  for(const [bone,{o,i}] of probes){
   const joint=o.skeleton.bones[o.geometry.attributes.skinIndex.getX(i)]
   o.getVertexPosition(i,point).applyMatrix4(o.matrixWorld)
   joint.getWorldPosition(e1)
   assert(point.distanceTo(e1)<2.5,key+' '+clip.name+' '+bone)
  }
  poses++
 }
}
console.log('PASS',keys.length,'individual designs,',triangles,'detail triangles,',poses,'poses across all 33 clips')
