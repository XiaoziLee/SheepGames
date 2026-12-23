import {actors,v,rows} from './body.mjs'
import fs from 'node:fs'
import {strict as assert} from 'node:assert'
import * as T from 'three'
import {ringside} from '../src/games/ringside.js'
import {Boxing} from '../src/games/rules.js'
import {sizes,jumpLift} from '../src/games/scale.js'
const range=a=>[Math.min(...a),Math.max(...a)].map(n=>+n.toFixed(3))
const results=[]
fs.mkdirSync(new URL('../checks/guests/',import.meta.url),{recursive:true})
const field={height:sizes.ringHeight,flash:new T.Group(),ballShadow:{},landing:{}}
// A punch can translate the root and head without rotating the head mesh.
// Cache the exact width projected onto world X for each rigid head orientation.
const headMap=new WeakMap()
function headEdge(a,side){
 const bone=a.model.getObjectByName('Head')
 const x=bone.getWorldPosition(v()).x
 const f=bone.matrixWorld.elements,key=[f[0],f[4],f[8]].map(n=>n.toFixed(8)).join()
 if(!headMap.has(a))headMap.set(a,new Map())
 const map=headMap.get(a)
 if(!map.has(key)){
  const box=a.bounds(/^Head$/)
  map.set(key,{max:box.max.x-x,min:box.min.x-x})
 }
 return map.get(key)[side]+x
}
for(const a of actors)for(const b of actors)if(a!==b){
 for(const guard of [0,.26,.45,.72])for(const who of [0,1])for(const [move,span,peak] of [['Jab',.425,.195],['Cross',.83,.47],['Hook',.83,.47],['Counter',.58,.23]]){
  const m=new Boxing(true,Math.random,[a.profile,b.profile]),people=m.people
  Object.assign(people[who],{move,since:0,span,impact:peak})
  Object.assign(m,{impact:peak,time:peak,attacker:who,finish:null,damage:1})
  people[1-who].blocking=guard===.45
  ringside(m,guard*a.info.Guard.frames/(30*1.02),field,[a,b])
  const q=[a,b].map((p,i)=>p.rig.center(i===who?Number(move!=='Jab'):i?0:1))
  const gap=q[0].distanceTo(q[1])
  const spacing=b.root.position.x-a.root.position.x
  const heads=headEdge(b,'min')-headEdge(a,'max')
  results.push({guard,left:a.name,right:b.name,move,who,gap,spacing,heads,padding:.197*(a.profile.scale+b.profile.scale)})
 }
}
for(const k of ['gap','spacing','heads']){
 results.sort((a,b)=>a[k]-b[k])
 console.log(k,range(results.map(r=>r[k])),JSON.stringify([results[0],results.at(-1)]))
}
fs.writeFileSync(new URL('../checks/guests/boxing-errors.json',import.meta.url),JSON.stringify(results.filter(r=>r.heads<=.045||Math.abs(r.gap-r.padding)>=.012).slice(0,300)))
assert.equal(results.length,actors.length*(actors.length-1)*32)
for(const r of results){
 assert(r.heads>.045,'head clearance '+JSON.stringify(r))
 assert(Math.abs(r.gap-r.padding)<.012,'glove contact '+JSON.stringify(r))
}
const track=[]
for(const a of actors){
 a.root.position.set(0,0,0);a.root.rotation.y=0;a.model.scale.setScalar(sizes.runner*a.profile.scale)
 for(const k of ['Ready','Start','Run','Sprint','Bend','Finish','Victory','Tired']){
  for(const t of [.08,.31,.55,.77]){
   a.sample(k,t)
   const b=a.bounds(/^(?!Glove|Shuttle|Ball|Racket)/)
   track.push({name:a.name,key:k,t,width:b.max.z-b.min.z,height:b.max.y,extent:Math.max(b.max.z,-b.min.z)})
  }
 }
}
for(const k of ['width','height','extent']){
 track.sort((a,b)=>a[k]-b[k])
 console.log('race',k,range(track.map(r=>r[k])),track.at(-1))
}
for(const r of track)assert(r.extent<sizes.lane*.5,JSON.stringify(r))
const court=[]
for(const a of actors){
 a.root.rotation.y=-.51;a.model.scale.setScalar(sizes.model*a.profile.scale)
 for(const row of rows.filter(r=>['羽毛球','排球'].includes(r.category))){
  a.sample(row.id,row.beat/row.frames)
  const d=a.model.getObjectByName(row.category==='羽毛球'?'Shuttle':'Ball')
  const p=d.getWorldPosition(v())
  const lift=jumpLift(row.id,p.y)
  if(row.id==='Spike'||row.id==='Block')assert(p.y+lift>sizes.volleyNet+.32)
  court.push({name:a.name,k:row.id,x:p.x,y:p.y,z:p.z,lift})
 }
}
for(const k of new Set(court.map(r=>r.k))){
 const shots=court.filter(r=>r.k===k)
 console.log(k,'x y z',...['x','y','z'].map(axis=>range(shots.map(r=>r[axis]))))
}
fs.writeFileSync(new URL('../checks/framing/measurements.json',import.meta.url),JSON.stringify({results,track,court},null,1))
console.log('样本',results.length,track.length,court.length)
