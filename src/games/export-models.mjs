// Portable GLBs with the same bind-space mesh as the game, for 3D editors.
// Clip keys, joint hierarchy, skin weights, materials and accessors are retained.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {athletes} from './athletes.js'
import {sculptPrimitive} from './forms.js'
import manifest from '../../assets/athletes/manifest.json' with {type:'json'}
const root=new URL('../../',import.meta.url)
const output=new URL('dist/SheepGames-Models/',root)
fs.mkdirSync(output,{recursive:true})
let vertices=0
for(const [key,filename] of Object.entries(manifest)){
 const source=fs.readFileSync(new URL('assets/athletes/'+filename,root))
 const size=source.readUInt32LE(12),g=JSON.parse(source.subarray(20,20+size))
 const binary=source.subarray(28+size)
 const names=g.skins[0].joints.map(i=>g.nodes[i].name)
 const data=id=>{
  const a=g.accessors[id],view=g.bufferViews[a.bufferView]
  const type={5121:Uint8Array,5123:Uint16Array,5126:Float32Array}[a.componentType]
  assert(type&&!view.byteStride&&!a.sparse)
  return new type(binary.buffer,binary.byteOffset+(view.byteOffset||0)+(a.byteOffset||0),a.count*(a.type==='VEC4'?4:3))
 }
 const seen=new Set()
 let changed=0
 for(const m of g.meshes)for(const {attributes:a,material} of m.primitives){
  if(seen.has(a.POSITION))continue
  seen.add(a.POSITION)
  const points=data(a.POSITION)
  const n=sculptPrimitive(athletes[key],names,points,data(a.NORMAL),data(a.JOINTS_0),
   g.materials[material].name,a.COLOR_0===undefined?null:data(a.COLOR_0))
  if(!n)continue
  changed+=n
  const bounds=g.accessors[a.POSITION]
  bounds.min=[Infinity,Infinity,Infinity];bounds.max=bounds.min.map(x=>-x)
  for(let j=0;j<points.length;j++){
   bounds.min[j%3]=Math.min(bounds.min[j%3],points[j])
   bounds.max[j%3]=Math.max(bounds.max[j%3],points[j])
  }
 }
 assert(changed>0&&g.animations.length===33)
 vertices+=changed
 const json=Buffer.from(JSON.stringify(g)),padding=Buffer.alloc((4-json.length%4)%4,32)
 const bytes=Buffer.concat([source.subarray(0,20),json,padding,source.subarray(20+size)])
 bytes.writeUInt32LE(bytes.length,8);bytes.writeUInt32LE(json.length+padding.length,12)
 fs.writeFileSync(new URL(filename,output),bytes)
}
console.log('PASS',Object.keys(manifest).length,'rigged GLBs,',vertices,'vertices processed')
