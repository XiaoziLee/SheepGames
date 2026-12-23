import {swimPose,divePose,gymPose,practiceRows,preview} from '../src/games/routines.js'
import {athletes} from '../src/games/athletes.js'
import fs from 'node:fs'
import {strict as assert} from 'node:assert'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import * as T from 'three'
import {boxingRig} from '../src/games/ringside.js'
import {sizes} from '../src/games/scale.js'
const v=(...a)=>new T.Vector3(...a)
const rows=JSON.parse(fs.readFileSync(new URL('../src/village/motions.json',import.meta.url)))
const models=JSON.parse(fs.readFileSync(new URL('../assets/athletes/manifest.json',import.meta.url)))
const actors=[]
for(const [i,{key,name}] of Object.values(athletes).entries()){
 const b=fs.readFileSync(new URL('../assets/athletes/'+models[key],import.meta.url))
 const {scene:model,animations}=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')
 const mixer=new T.AnimationMixer(model),info=Object.fromEntries(rows.map(o=>[o.id,o])),root=new T.Group()
 root.add(model);model.rotation.y=Math.PI*.5;const profile=Object.values(athletes)[i]
 assert.equal(profile.name,name)
 model.scale.setScalar(sizes.model*profile.scale)
 const clips=Object.fromEntries(animations.map(c=>[c.name,mixer.clipAction(c)]))
 const rig=boxingRig(model)
 const sample=(key,f)=>{
  rig.reset();mixer.stopAllAction()
  const a=clips[key]
  a.play();a.time=a.getClip().duration*f;mixer.update(0)
 }
 const play=(key,t,r)=>sample(key,t*30*r/info[key].frames%1)
 const point=v()
 function bounds(test){
  const box=new T.Box3()
  root.updateMatrixWorld(true)
  model.traverse(o=>{
   if(!o.isSkinnedMesh)return
   const {skinIndex,position}=o.geometry.attributes
   for(let k=0;k<position.count;k++){
    if(test&&!test.test(o.skeleton.bones[skinIndex.getX(k)].name))continue
    box.expandByPoint(o.getVertexPosition(k,point).applyMatrix4(o.matrixWorld))
   }
  })
  return box
 }
 actors.push({profile,name,root,model,rig,info,sample,play,bounds})
}


let checks=0
for(const a of actors){
 a.key=a.profile.key
 for(const row of practiceRows){
  for(let i=0;i<=32;i++){
   a.root.position.set(0,.035,11.45)
   preview(a,row.id,i/32)
   a.root.updateMatrixWorld(true)
   a.model.traverse(j=>{
    if(j.isBone){
     assert(j.matrixWorld.elements.every(Number.isFinite),a.name+' / '+row.id)
     assert(j.getWorldPosition(v()).distanceTo(a.root.position)<6.2,a.name+' / '+row.id+' / '+j.name)
    }
   })
   checks++
  }
 }
 const q=a.model.getObjectByName('Head')
 a.sample('Idle',0)
 const normal=q.quaternion.clone()
 for(let j=0;j<6;j++){
  a.rig.save(q);q.rotateX(.11)
  a.rig.save(q);q.rotateY(.28);a.rig.reset()
  assert(q.quaternion.equals(normal))
 }
 assert(a.rest.Body.j.position.toArray().every(Number.isFinite))
}
console.log('PASS',checks,'poses on',actors.length,'models')
