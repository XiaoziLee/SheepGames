// Portable GLBs with the same bind-space mesh as the game, for 3D editors.
// The original skeleton and all clip keys stay intact.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {athletes} from './athletes.js'
import {sculptModel} from './forms.js'
import {stylePoses} from './posture.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Box3} from 'three'
import manifest from '../../assets/athletes/manifest.json' with {type:'json'}
const root=new URL('../../',import.meta.url)
const output=new URL('dist/SheepGames-Models/',root)
fs.mkdirSync(output,{recursive:true})
let vertices=0

// Rebuild the mesh tail after all the same edits used in the live game.
// Original bone indices and animation samplers stay in their original order.
async function modelBuffers(source,g,binary,key){
 const {scene,animations}=await new GLTFLoader().parseAsync(source.buffer.slice(source.byteOffset,source.byteOffset+source.length),'')
 sculptModel(scene,athletes[key])
 const root=g.nodes[g.scenes[0].nodes[0]],first=g.nodes.findIndex(n=>n.mesh!==undefined)
 const start=Math.min(...g.meshes.flatMap(m=>m.primitives.flatMap(p=>[p.indices,...Object.values(p.attributes)])))
 assert(g.nodes.slice(first).every(n=>n.skin===0)&&g.skins[0].joints.every(i=>i<first))
 assert(g.accessors.every((a,i)=>a.bufferView===i)&&g.skins[0].inverseBindMatrices<start)
 assert(g.animations.every(a=>a.samplers.every(s=>s.input<start&&s.output<start)&&a.channels.every(c=>c.target.node<first)))
 let offset=g.bufferViews[start].byteOffset
 const blocks=[binary.subarray(0,offset)],materials=g.materials
 g.accessors.length=g.bufferViews.length=start
 root.children=root.children.filter(i=>i<first)
 g.nodes.length=first
 g.meshes=[];g.materials=[]
 function store(a,bounds,animation=false){
  const {array,count,itemSize,normalized}=a
  const componentType={Uint8Array:5121,Uint16Array:5123,Uint32Array:5125,Float32Array:5126}[array.constructor.name]
  assert(componentType&&array.every(Number.isFinite))
  const bytes=Buffer.from(array.buffer,array.byteOffset,array.byteLength),padding=Buffer.alloc((-bytes.length)&3)
  const view={buffer:0,byteOffset:offset,byteLength:bytes.length}
  if(!animation)view.target=itemSize===1?34963:34962
  const bufferView=g.bufferViews.push(view)-1
  blocks.push(bytes,padding);offset+=bytes.length+padding.length
  const aOut={bufferView,componentType,count,type:itemSize===1?'SCALAR':'VEC'+itemSize}
  if(normalized)aOut.normalized=true
  if(bounds){aOut.min=bounds.min.toArray();aOut.max=bounds.max.toArray()}
  return g.accessors.push(aOut)-1
 }
 for(const {clip,bone,values,path='translation'} of stylePoses(animations,athletes[key])){
  const itemSize=path==='rotation'?4:3
  const a=g.animations.find(a=>a.name===clip)
  const channel=a.channels.find(c=>g.nodes[c.target.node].name===bone&&c.target.path===path)
  const sampler=a.samplers[channel.sampler]
  assert.equal(g.accessors[sampler.output].count,values.length/itemSize)
  sampler.output=store({array:values,itemSize,count:values.length/itemSize},null,true)
 }
 scene.traverse(o=>{
  if(!o.isSkinnedMesh)return
  const m=o.material,name=m.name,geo=o.geometry
  geo.computeBoundingBox()
  const attributes={}
  for(const [k,id] of Object.entries({position:'POSITION',normal:'NORMAL',skinIndex:'JOINTS_0',skinWeight:'WEIGHTS_0',color:'COLOR_0'})){
   if(geo.attributes[k])attributes[id]=store(geo.attributes[k],k==='position'?geo.boundingBox:null)
  }
  const mat=materials.find(a=>a.name===name)||{name,doubleSided:true,pbrMetallicRoughness:{
   baseColorFactor:[...m.color.toArray(),1],metallicFactor:m.metalness,roughnessFactor:m.roughness}}
  if(m.userData.recolored)mat.pbrMetallicRoughness.baseColorFactor=[...m.color.toArray(),1]
  const material=g.materials.push(mat)-1
  const primitive={attributes,indices:store(geo.index),material}
  const mesh=g.meshes.push({name,primitives:[primitive]})-1
  const {position,normal}=geo.morphAttributes
  if(position){
   assert(geo.morphTargetsRelative&&position.length===normal.length)
   primitive.targets=position.map((p,i)=>({
    POSITION:store(p,new Box3().setFromBufferAttribute(p)),
    NORMAL:store(normal[i])
   }))
   g.meshes[mesh].extras={targetNames:position.map(p=>p.name)}
  }
  root.children.push(g.nodes.push({name,skin:0,mesh})-1)
  vertices+=geo.attributes.position.count
 })
 g.buffers[0].byteLength=offset
 return Buffer.concat(blocks)
}
for(const [key,filename] of Object.entries(manifest)){
 const source=fs.readFileSync(new URL('assets/athletes/'+filename,root))
 const size=source.readUInt32LE(12),g=JSON.parse(source.subarray(20,20+size))
 const binary=await modelBuffers(source,g,source.subarray(28+size),key)
 assert.equal(g.animations.length,33)
 const json=Buffer.from(JSON.stringify(g)),padding=Buffer.alloc((4-json.length%4)%4,32)
 const chunk=source.subarray(20+size,28+size)
 chunk.writeUInt32LE(binary.length,0)
 const bytes=Buffer.concat([source.subarray(0,20),json,padding,chunk,binary])
 bytes.writeUInt32LE(bytes.length,8);bytes.writeUInt32LE(json.length+padding.length,12)
 fs.writeFileSync(new URL(filename,output),bytes)
}
console.log('PASS',Object.keys(manifest).length,'rigged GLBs,',vertices,'vertices processed')
