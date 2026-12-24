import {practiceRows,preview} from '../src/games/routines.js'
import {strict as assert} from 'node:assert'
import {actors,v} from './body.mjs'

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
