import assert from 'node:assert/strict'
import {actors,v} from './body.mjs'
import {proportions} from '../src/games/proportions.js'
import {village} from '../src/games/village-details.js'
import {teams} from '../src/games/team-details.js'
import {pack} from '../src/games/wolf-details.js'
import {guests} from '../src/games/guest-details.js'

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
 let band=0
 model.traverse(o=>{
  if(!o.isSkinnedMesh)return
  const name=o.material.name,g=o.geometry
  const {skinWeight,skinIndex:j,position:p,normal,color}=g.attributes
  const names=o.skeleton.bones.map(b=>b.name)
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
   assert(/^(Head|Body|ArmL|ArmR|FootL|FootR|Eyes|Focus|Blink|Smile|Effort|Breath|Cane|Bell)$/.test(bone),name+' joint '+bone)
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
 if(key==='egg')assert(band>0&&probes.has('Eyes')&&probes.has('Smile'))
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
