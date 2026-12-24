import {athletes} from '../src/games/athletes.js'
import fs from 'node:fs'
import {strict as assert} from 'node:assert'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import * as T from 'three'
import {boxingRig} from '../src/games/ringside.js'
import {sizes} from '../src/games/scale.js'
import {sculptModel} from '../src/games/forms.js'
import {placeArms} from '../src/games/shells.js'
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
 assert(sculptModel(model,profile)>0)
 if(key==='sun'||key==='dark')placeArms(animations,key)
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
 actors.push({profile,name,root,model,rig,info,sample,play,bounds,animations})
}

const bodies=actors.map(a=>{
 a.root.rotation.y=-Math.PI*.5
 a.sample('Idle',.31)
 const full=a.bounds(/^(?!Glove|Shuttle|Ball|Racket)/),head=a.bounds(/^Head$/)
 const arm=s=>a.model.getObjectByName('Arm'+s).getWorldPosition(v())
 const height=Math.round(full.max.y/2.39*100)
 if(process.argv.includes('--measure'))console.log(a.name,full.max.y/a.profile.scale,full.min.y)
 else assert.equal(height,a.profile.height,a.name)
 assert(Math.abs(full.min.y)<.015,a.name+' '+full.min.y)
 const p={name:a.name,height,worldHeight:full.max.y,headWidth:head.max.x-head.min.x,shoulders:arm('R').distanceTo(arm('L'))}
 a.root.rotation.y=0
 return p
})
assert(bodies[6].worldHeight>bodies[5].worldHeight*1.35)
assert(bodies[1].shoulders>bodies[4].shoulders*1.7)
fs.mkdirSync(new URL('../checks/framing/',import.meta.url),{recursive:true})
fs.writeFileSync(new URL('../checks/framing/bodies.json',import.meta.url),JSON.stringify(bodies,null,2))
console.log('PASS',bodies.map(b=>b.name+' '+b.height).join(' · '))
export {actors,v,rows}
