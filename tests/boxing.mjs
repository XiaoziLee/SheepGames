import assert from 'node:assert/strict'
import {Boxing} from '../src/games/rules.js'
import {ringside} from '../src/games/ringside.js'
import {sizes} from '../src/games/scale.js'
import {actors,v} from './body.mjs'
import {Group} from 'three'

function fight(duo=true,profiles){
 const m=new Boxing(duo,()=>.75,profiles)
 m.advance(2.61)
 return m
}
const field={height:sizes.ringHeight,flash:new Group(),ballShadow:{},landing:{}}
const pair=actors.slice(8,10)
for(const side of [0,1]){
 for(const step of [[side?-1:1,0],[0,1],[0,-1]]){
  const m=fight(),events=[]
  m.onImpact=e=>events.push(e)
  // Start late enough to stay inside heavy-punch range on a lateral
  // sidestep. A full wind-up of travel now also clears the reach radius.
  m.press(side,2);m.advance(.16);m.steer(1-side,...step);m.advance(.32)
  assert.deepEqual(m.scores,[12,12])
  assert(!m.strike&&events.every(e=>e.type==='step'))
  if(step[1])assert(m.gap<m.reach('Cross'),'lateral miss within reach')
 }
 const m=fight()
 m.steer(side,side?1:-1,0);m.advance(1.5)
 m.steer(side,0,0);m.advance(.3)
 const gap=m.gap
 m.press(side,2);m.advance(.47)
 ringside(m,m.time,field,pair)
 assert(pair[0].root.position.distanceTo(pair[1].root.position)>gap-.4,'miss attracted defender')
 m.advance(.5);m.steer(side,side?-1:1,0);m.advance(1.8)
 assert(Math.abs(m.gap-2.16*m.scale)<.001)
 m.press(side,0);m.advance(.21);assert.equal(m.scores[1-side],11)
}
{
 const m=fight()
 m.steer(1,1,0);m.advance(.094);m.steer(1,0,0);m.advance(.4)
 assert(m.gap>m.reach('Jab')&&m.gap<m.reach('Cross'))
 m.press(0,0);m.advance(.44);assert.equal(m.scores[1],12)
 m.press(0,2);m.advance(.49);assert.equal(m.scores[1],9)
}
{
 const m=fight(false)
 m.steer(0,-1,0);m.advance(1);m.steer(0,0,0);m.advance(3)
 assert(m.people[1].x<0&&m.scores[0]<12,'computer failed to follow player')
}
{
 const m=fight()
 m.steer(0,0,-1);m.advance(.96);m.steer(0,1,0);m.advance(1.71)
 m.steer(0,0,1);m.advance(.96);m.stop()
 assert(m.people[0].x>m.people[1].x,'failed to circle past opponent')
 m.press(1,0);m.advance(.21);assert.equal(m.scores[0],11)
}
let frames=0
for(const [i,actor] of actors.entries()){
 const players=[actor,actors[(i+1)%actors.length]]
 const m=fight(true,players.map(a=>a.profile)),a=m.people[0]
 const feet=['FootL','FootR'].map(k=>actor.model.getObjectByName(k))
 const maxLift=[0,0],minLift=[Infinity,Infinity]
 const lengths=feet.map(f=>f.position.length())
 m.steer(0,-1,-1)
 for(let k=0;k<60;k++){
  m.advance(1/90);ringside(m,m.time,field,players)
  for(const [j,f] of feet.entries()){
   const y=f.getWorldPosition(v()).y
   minLift[j]=Math.min(minLift[j],y)
   maxLift[j]=Math.max(maxLift[j],y)
   assert(Math.abs(f.position.length()-lengths[j])<.0001)
  }
  frames++
 }
 for(const j of [0,1])assert(maxLift[j]-minLift[j]>.075,actor.name+' foot '+j)
 m.steer(1,1,1);m.advance(3)
 for(const f of m.people)assert(Math.abs(f.x)<=f.limit&&Math.abs(f.z)<=f.limit)
 m.steer(0,1,1);m.steer(1,-1,-1)
 for(let k=0;k<330;k++){
  m.advance(1/120)
  assert(m.gap>=2.16*m.scale-.0001)
 }
 m.stop()
 const x=a.x,z=a.z
 m.advance(.25);assert.equal(a.x,x);assert.equal(a.z,z)
}
console.log('PASS boxing distance, missed punches, side steps, circling, pursuit, ropes and',frames,'animated poses on',actors.length,'athletes')
