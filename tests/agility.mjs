import assert from 'node:assert/strict'
import {Boxing} from '../src/games/rules.js'
import {approach,runWeight} from '../src/games/sports.js'
import {actors,v} from './body.mjs'
const near=(x,y,tol=.00001)=>assert(Math.abs(x-y)<tol,[x,y])
const match=()=>{
 const m=new Boxing(true);m.advance(2.61)
 return m
}
const tap=(m,i,x,z)=>{m.steer(i,x,z);m.steer(i,0,0)}
function dash(m,i,x,z){tap(m,i,x,z);m.advance(.09);tap(m,i,x,z)}
// A preparatory tap distinguishes a dash from ordinary movement at the same instant.
for(const side of [0,1])for(const useDash of [false,true]){
 const m=match(),hits=[]
 m.onImpact=e=>hits.push(e)
 m.press(1-side,2);m.advance(.217)
 if(useDash)tap(m,side,0,1)
 m.advance(.09)
 m.steer(side,0,1);m.advance(.17)
 assert.equal(m.scores[side],useDash?12:9)
 assert.equal(hits.some(e=>e.type==='heavy'),!useDash)
 assert.equal(hits.filter(e=>e.type==='dash').length,Number(useDash))
 assert(m.gap<m.reach('Cross'))
}
for(const rate of [15,30,60,120,144]){
 const m=match(),a=m.people[0],x=a.x
 dash(m,0,-1,0)
 for(let j=0;j<Math.ceil(.21*rate);j++)m.advance(1/rate)
 near(x-a.x,1.14)
 assert(a.stamina<.92)
 dash(m,0,-1,0);m.advance(.3);near(x-a.x,1.14)
 m.advance(.2);dash(m,0,-1,0);m.advance(.3);near(x-a.x,2.28)
 dash(m,1,-1,0);m.stop();m.advance(.4);near(m.people[1].x,1.26)
}
{
 const m=match(),a=m.people[0]
 for(const v of [.72,.54,.65,.59,.68]){m.steer(0,0,v);m.advance(.035)}
 assert(a.dash<0,'stick noise caused an extra step')
 m.stop();a.stamina=.07;dash(m,0,0,-1);assert(a.dash<0)
 a.stamina=1;m.press(0,1);dash(m,0,1,0);assert(a.dash<0)
}
{
 const m=match()
 m.press(1,2);m.advance(.29);dash(m,0,1,0);m.advance(.105)
 assert.equal(m.scores[0],9,'stepping into a live punch is not safe')
 assert(m.gap>=2.16-1e-8)
}
{
 const m=match()
 m.steer(0,0,-1);m.advance(.25)
 const a=m.people[0],z=a.z
 m.steer(0,0,1);m.advance(.06)
 assert(a.vz>2&&a.z>z&&a.plant>.35)
 m.steer(0,0,0);m.advance(.05)
 assert(a.plant>.12&&a.vz<.55)
 m.advance(.41);assert(a.plant<.01)
 m.steer(0,0,-1);m.advance(.3);assert(a.plant<.01)
 m.steer(0,0,0);m.advance(.05);assert(a.plant>.35)
}
for(const input of [{q:0,when:.21},{q:1,when:.435},{q:2,when:.67},{q:1,when:.96}]){
 let previous=0
 for(let i=0;i<=1000;i++){
  const p=i/1000,x=approach(p,.02,.92,input)
  assert(x>=previous&&x<=1)
  if(p<=input.when||!input.q)near(x,approach(p,.02,.92))
  previous=x
 }
 near(previous,1)
}
assert(approach(.63,.02,.92,{q:2,when:.51})>approach(.63,.02,.92))
const runner={charge:null,launch:0,burst:0,foot:-1}
// Test camera-relative footwork on every build and keep the second input
// across the recovery window without shortening the first contact.
for(const {profile:p} of actors){
 const m=new Boxing(true,Math.random,[p,p]);m.advance(2.61)
 const a=m.people[0],d=m.gap
 m.steer(0,0,1,true);m.advance(.13)
 assert(Math.hypot(a.vx,a.vz)>4.3&&m.gap>d+.4,p.name)
 m.steer(0,0,-1,true);m.advance(.15)
 assert(m.gap<d+.13,p.name)
 m.steer(0,1,0,true);m.advance(.13)
 assert(a.z>.32,p.name)
 m.stop();m.press(0,0);m.advance(.293);m.press(0,2)
 assert.equal(a.move,'Jab')
 m.advance(.08)
 assert(['Cross','Hook'].includes(a.move),p.name)
}
const bank=runWeight(2,runner,Math.PI*.5,true,9)
assert(bank.x<-.13&&Math.abs(bank.z)<.001)
near(runWeight(1,runner,0,false,10).x,0)
const launch=runWeight(.04,{...runner,launch:1},0,false,2)
assert(launch.x>.14)
let n=0
for(const a of actors){
 const joints=['Body','Head','ThighL','ShinL','FootL','ThighR','ShinR','FootR','Racket','GloveL'].map(k=>a.model.getObjectByName(k))
 for(const pose of ['Ready','Start','Run','Bend','Sprint','Guard','Forehand','Smash','Spike','Block','Dig']){
  a.sample(pose,.16)
  const initial=joints.map(j=>j.getWorldPosition(v()))
  const s=a.profile.scale
  a.rig.balance(.132,-.062,.061*s)
  const final=joints.map(j=>j.getWorldPosition(v()))
  near(initial[0].y-final[0].y,.061*s)
  assert(final[1].x>initial[1].x,a.name+pose)
  for(const idx of [2,3,5,6])near(final[idx].distanceTo(final[idx+1]),initial[idx].distanceTo(initial[idx+1]))
  for(const idx of [4,7])assert(final[idx].distanceTo(initial[idx])<.045*s,a.name+pose+' drift '+final[idx].distanceTo(initial[idx]))
  a.rig.reset()
  for(const [i,j] of joints.entries())near(j.getWorldPosition(v()).distanceTo(initial[i]),0)
  n++
 }
}
console.log('PASS dash timing, stamina, collision, input reversal, court approach, bend and push-off,',n,'skeletal poses with foot and reset checks')
