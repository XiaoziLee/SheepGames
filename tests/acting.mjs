import fs from 'node:fs'
import assert from 'node:assert/strict'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {actors,v} from './body.mjs'
import {acting,attachMotion,cues} from '../src/games/acting.js'
import {Boxing,Track} from '../src/games/rules.js'
import manifest from '../assets/athletes/manifest.json' with {type:'json'}

const modelCheck=process.argv.includes('--models')
const loader=new GLTFLoader()
const meshes=model=>{
 const list=[]
 model.traverse(o=>{if(o.isSkinnedMesh)list.push(o)})
 return list
}
async function checkExport(model,file,clips){
 const bytes=fs.readFileSync(new URL('../dist/SheepGames-Models/'+file,import.meta.url))
 const {scene,animations}=await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
 assert.equal(animations.length,33,file)
 for(const [i,clip] of animations.entries()){
  assert.equal(clip.name,clips[i].name)
  for(const [j,t] of clip.tracks.entries()){
   const live=clips[i].tracks[j]
   assert.equal(t.name,live.name)
   assert.deepEqual(t.times,live.times)
   assert.deepEqual(t.values,live.values,file+' '+clip.name+' '+t.name)
  }
 }
 const cooked=meshes(scene),live=meshes(model)
 assert.equal(cooked.length,live.length,file)
 for(const [index,mesh] of cooked.entries()){
  const original=live[index]
  assert.equal(mesh.material.name,original.material.name,file+' material')
  const targets=original.geometry.morphAttributes
  assert.deepEqual(Object.keys(mesh.geometry.morphAttributes).sort(),Object.keys(targets).sort())
  for(const key of Object.keys(targets)){
   assert(mesh.geometry.morphTargetsRelative)
   assert.deepEqual(mesh.geometry.morphAttributes[key][0].array,targets[key][0].array)
   assert.equal(mesh.morphTargetDictionary.Cheer,0)
  }
  assert(mesh.material.color.equals(original.material.color),file+' colour')
  assert.deepEqual(mesh.geometry.index.array,original.geometry.index.array,file+' triangles')
  assert.deepEqual(mesh.skeleton.bones.map(b=>b.name),original.skeleton.bones.map(b=>b.name))
  for(const k of ['position','normal','skinIndex','skinWeight','color']){
   if(!mesh.geometry.attributes[k]&&!original.geometry.attributes[k])continue
   const a=mesh.geometry.attributes[k].array,b=original.geometry.attributes[k].array
   assert(a.length===b.length&&a.every((v,i)=>v===b[i]&&Number.isFinite(v)),file+' '+k)
  }
 }
}
let blink=0,focus=0,contacts=0
for(const [id,{model,profile,sample,rig,info}] of actors.entries()){
 if(modelCheck)await checkExport(model,manifest[profile.key],actors[id].animations)
 const p=acting(model,rig,profile)
 attachMotion(model,p)
 assert(meshes(model).some(o=>o.geometry.getAttribute('aMotion')?.normalized))
 const bone=n=>model.getObjectByName(n)
 const head=bone('Head'),arm=bone('ArmL')
 const count=names=>names.filter(n=>bone(n)?.scale.x>.01).length
 const m=new Boxing(true,Math.random,[profile,profile])
 function pose(key,phase,t,practice=false){
  sample(key,phase)
  const row=info[key]
  m.time=t
  const state=p.act({key,phase,beat:row.beat/row.frames,t,match:practice?{time:t}:m,i:0,id,owner:m,target:v(2,1,2),practice})
  for(const u of [p.face,p.body,p.expression])assert(u.toArray().every(Number.isFinite))
  assert.equal(count(['Eyes','Focus','Blink']),Number(!!bone('Eyes')),profile.key)
  assert.equal(count(['Smile','Effort','Breath']),1,profile.key)
  const {x,y,z}=head.scale
  assert(Math.abs(x*y*z-1)<.0001,profile.key+' head volume')
  return state
 }
 if(profile.key==='dadi'){
  const smile=bone('细节 · 笑弧 · dadi'),g=smile.geometry
  for(const attr of ['position','normal']){
   const target=g.morphAttributes[attr][0]
   assert.equal(target.count,g.attributes[attr].count)
   assert(target.array.every(Number.isFinite))
  }
  const openness=()=>smile.morphTargetInfluences[0]
  pose('Victory',.5,0,true);assert.equal(openness(),1)
  pose('Clap',.25,0,true);assert(openness()>0&&openness()<1)
  pose('Idle',.5,0,true);assert.equal(openness(),0)
 }
 pose('Guard',.1,0)
 const initial=arm.quaternion.clone()
 assert.equal(pose('Jab',.06,.02).mix,1)
 assert(arm.quaternion.angleTo(initial)<.002)
 const mid=pose('Jab',.17,.055)
 assert(mid.mix>0&&mid.mix<1)
 // A second input interrupts the first blend. It must start at the displayed pose.
 const part=arm.quaternion.clone()
 assert.equal(pose('Guard',.5,.067).mix,1)
 assert(arm.quaternion.angleTo(part)<.002)
 for(const [k,row] of Object.entries(info)){
  if(!['排球','羽毛球','拳击'].includes(row.category)||k==='Guard')continue
  const hit=pose(k,row.beat/row.frames,m.time+.016)
  assert.equal(hit.mix,0,k)
  assert(hit.squeeze<0&&hit.tension>0,k)
  if(bone('Focus'))assert.equal(hit.eye,'Focus')
  contacts++
 }
 if(bone('Focus'))focus++
 Object.assign(m,{attacker:1,damage:3,impact:1,strike:{hold:.06}})
 const hurt=pose('Guard',.2,1.05)
 assert.equal(hurt.mix,0)
 assert(hurt.squeeze>0)
 assert.equal(hurt.mouth,'Breath')
 if(bone('Blink')){assert.equal(hurt.eye,'Blink');blink++}
 const back=pose('Guard',.2,1.39)
 assert(Math.abs(back.squeeze)<1e-9)
 assert.equal(back.mix,0)
 const exact=pose('Idle',.3,1.40,true)
 assert.equal(exact.squeeze,0)
 assert.equal(exact.mix,0)
 assert.equal(p.body.length()+p.face.length()+p.expression.length(),0)
 const still=head.quaternion.clone()
 pose('Idle',.3,9.25,true)
 assert(head.quaternion.angleTo(still)<.002)
 const scrub=u=>{
  const state=pose('Jab',u,u*info.Jab.frames/30,true)
  return [state,...head.quaternion.toArray(),...p.body.toArray(),...p.face.toArray()]
 }
 const frame=scrub(.375)
 assert(frame[0].squeeze<0)
 scrub(.88);scrub(.07)
 assert.deepEqual(scrub(.375),frame)
}
const race=new Track()
race.runners[0].charge=-.35
const start=t=>cues(t<0?'Ready':'Start',t,0,0,race,0,0)
assert(start(-.01).squeeze>0&&start(.15).squeeze<0)
const aerial=local=>cues('Idle',6+local,0,0,{festival:true,kind:'gym',round:1,local},0,0)
assert(aerial(4.8).squeeze>.08&&aerial(5.01).squeeze<0)
const dive=cues('Idle',4.21,0,0,{festival:true,kind:'dive',local:4.21},0,0)
assert.equal(dive.eye,'Blink')
assert.equal(blink,48)
assert.equal(focus,46)
console.log('PASS',actors.length,'athletes,',blink,'blink rigs,',focus,'focus rigs,',contacts,'locked poses, interrupted blends, takeoff, landing, stills',modelCheck?'and GLB parity':'')
