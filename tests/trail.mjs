import {strict as assert} from 'node:assert'
import {pace,advance,traveller,stars,gates,nearGate,distance,boundary,stones} from '../src/games/trail.js'

const stand={x:0,z:0}
const north={x:0,z:-1}
function walk(p,input,seconds,hz=120,emit){
 for(let i=0;i<Math.round(seconds*hz);i++)advance(p,input,1/hz,emit)
}
const stride=traveller()
walk(stride,north,.15)
assert.equal(stride.speed,pace.run)
walk(stride,{x:0,z:1},.17)
assert(stride.vz>8.8)
const from=stride.z
walk(stride,stand,.13)
assert(Math.abs(from-stride.z)<.4&&stride.speed===0)

for(const g of gates){
 for(const hz of [20,30,60,120]){
  const p=traveller()
  walk(p,{x:g.x,z:g.z,fast:true},1.93,hz)
  assert.equal(nearGate(p),g)
  assert(Math.abs(p.speed-pace.sprint)<.0001)
  walk(p,{x:g.x,z:g.z,fast:true},1,hz)
  assert.equal(nearGate(p),g)
  assert(Math.abs(Math.hypot(p.x,p.z)-boundary)<1e-6)
  assert(p.speed<.001)
 }
}
function jump(hold,flip,hz){
 const p=traveller(),hits=[]
 let h=0
 for(let i=0;i<2*hz;i++){
  advance(p,{...stand,jump:i===0||flip&&i===Math.round(.4*hz),hold},1/hz,k=>hits.push(k))
  h=Math.max(h,p.y)
 }
 assert(p.grounded&&p.y===0)
 assert.deepEqual(hits,flip?['launch','spin','land']:['launch','land'])
 return h
}
for(const hz of [20,30,60,120]){
 const short=jump(false,false,hz),high=jump(true,false,hz),spin=jump(true,true,hz)
 assert(short>1.12&&short<1.25)
 assert(high>2.46&&high<2.55)
 assert(spin>3.86&&spin<4.02)
}
const input=traveller(),launches=[]
for(let i=0;i<120;i++){
 advance(input,{...stand,hold:true,jump:i===0||i===95},1/120,k=>launches.push(k))
}
assert.deepEqual(launches,['launch','land','launch'])
assert(input.y>1)
for(const s of stars){
 const p=traveller(),hits=[]
 let begin=false,again=false
 for(let i=0;i<540;i++){
  const d=distance(p,s),speed=d>.38?1/d:0
  let jump=false
  if(d<8.4&&!begin){begin=jump=true}
  if(p.air>.38&&begin&&!again){again=jump=true}
  advance(p,{x:(s.x-p.x)*speed,z:(s.z-p.z)*speed,jump,hold:true},1/120,k=>hits.push(k))
 }
 assert.equal(p.y,s.top)
 assert.deepEqual([...p.collected],[s.star])
 assert.equal(hits.filter(k=>k==='star').length,1)
 const out={x:s.x,z:s.z}
 while(p.grounded&&distance(p,s)<2.2)advance(p,out,1/120)
 assert(!p.grounded&&p.grace>0)
 advance(p,{...out,jump:true,hold:true},1/60)
 assert(p.airStep&&p.vy>10)
}
for(const [i,s] of stones.entries())if(i%2===0){
 const p=traveller()
 walk(p,{x:s.x,z:s.z},3.2)
 assert(distance(p,s)>s.radius&&p.y<s.top)
}
console.log('PASS eight routes, eight stars, ledges, coyote time, jump buffer, acceleration and braking, 20–120 Hz')
