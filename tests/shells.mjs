import assert from 'node:assert/strict'
import {actors,v} from './body.mjs'
import {surface} from '../src/games/shells.js'

// Check the actual geometry, including the alternate expression layers
// that are folded inside the shell when a still portrait is rendered.
let frames=0,triangles=0,clearance=Infinity
const point=v(),b=v(),c=v()
for(const key of ['sun','dark']){
 const a=actors.find(o=>o.profile.key===key)
 const parts=new Map()
 a.model.traverse(o=>{
  if(!o.isSkinnedMesh||!o.material.name.startsWith('蛋壳 · '))return
  const name=o.material.name.slice('蛋壳 · '.length)
  parts.set(name,o)
  const g=o.geometry,{position:p,normal}=g.attributes,index=g.index.array
  for(let i=0;i<p.count;i++){
   assert(point.fromBufferAttribute(normal,i).length()>.99,name+' normal')
   if(!/^(眉睫|颊红|口腔|柔光|灰眉|唇线|牙齿|镜面|镀银涡纹)$/.test(name))continue
   const {x,y,z}=point.fromBufferAttribute(p,i)
   const depth=surface(key,x,y)
   assert(depth>0&&z>depth+.006&&z<depth+.14,name+' surface')
  }
  for(let i=0;i<index.length;i+=3){
   point.fromBufferAttribute(p,index[i])
   b.fromBufferAttribute(p,index[i+1]).sub(point)
   c.fromBufferAttribute(p,index[i+2]).sub(point)
   assert(b.cross(c).length()>1e-9,name+' degenerate triangle')
   triangles++
  }
 })
 const bounds=name=>{
  const g=parts.get(name).geometry
  g.computeBoundingBox()
  return g.boundingBox
 }
 if(key==='sun'){
  const eyes=bounds('眉睫'),grin=bounds('口腔')
  assert(grin.max.y<eyes.min.y&&eyes.min.y>2)
  assert(grin.getSize(v()).y>grin.getSize(v()).x)
  assert(bounds('颊红').getSize(v()).x>eyes.getSize(v()).x)
 }else{
  const hat=bounds('高礼帽'),lens=bounds('镜面')
  assert(lens.max.y<hat.min.y&&lens.min.y>1.34)
  assert(hat.getSize(v()).y>.72&&lens.getSize(v()).x<.58)
  assert(bounds('牙齿').getCenter(v()).x>.09)
 }
 const cape=parts.get('紫檀披风')
 a.root.rotation.y=-Math.PI/2
 for(const clip of a.animations){
  const steps=Math.round(clip.duration*30)
  for(let i=0;i<=steps;i++){
   a.sample(clip.name,i/steps)
   a.root.updateMatrixWorld(true)
   if(cape){
    const p=cape.geometry.attributes.position
    for(let k=0;k<p.count;k++){
     cape.getVertexPosition(k,point).applyMatrix4(cape.matrixWorld)
     assert(point.y>0,key+' '+clip.name+' hem at frame '+i+' = '+point.y)
     clearance=Math.min(clearance,point.y)
    }
   }
   if(['Run','Sprint','Walk','Idle'].includes(clip.name)){
    const left=a.model.getObjectByName('ArmL').position
    const right=a.model.getObjectByName('ArmR').position
    assert(right.x-left.x>1.38,clip.name+' shoulders')
   }
   frames++
  }
 }
 a.root.rotation.y=0
}
console.log('PASS',triangles,'shell triangles,',frames,'animation samples, minimum cape clearance',clearance.toFixed(4))
