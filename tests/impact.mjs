import assert from 'node:assert/strict'
import {Boxing,Track,Rally} from '../src/games/rules.js'
import {Festival} from '../src/games/festival.js'
import {flight,recoil} from '../src/games/impact.js'
const listen=m=>{
 const hits=[]
 m.onImpact=event=>hits.push(event)
 return hits
}
const near=(a,b)=>assert(Math.abs(a-b)<.00001,[a,b])
const next=m=>m.advance(m.duration-m.elapsed)
function action(m,k,q=.72,i=m.side){
 m.advance(m.duration*q-m.elapsed)
 const old=m.strike
 m.press(i,k)
 assert.equal(m.strike,old,'selecting a return must never make a contact')
}
function trajectory(m){
 let prev=0,wait=0
 for(let n=0;n<=1000;n++){
  const p=n/1000
  const u=flight({state:m.state,phase:p,elapsed:m.duration*p,duration:m.duration,strike:m.strike})
  assert(u>=prev&&u<=1,[m.state,m.strike.type,p,u])
  if(u===0)wait=p*m.duration
  if(p>=.34)near(u,p)
  prev=u
 }
 assert(Math.abs(wait-m.strike.hold)<.002)
}
for(const [k,want] of [[2,'drop'],[0,'clear'],[1,'smash']]){
 const m=new Rally('bird',true),hits=listen(m)
 next(m)
 if(k===1){action(m,0);next(m);assert(m.high)}
 const n=hits.length
 action(m,k)
 m.advance(m.duration-m.elapsed-.001)
 assert.equal(hits.length,n)
 m.advance(.0011)
 assert.equal(m.strike.type,want)
 assert(m.strike.perfect)
 near(m.strike.at,m.time-.0001)
 trajectory(m)
}
for(const q of [.15,.73]){
 const m=new Rally('bird',true),hits=listen(m)
 next(m);action(m,0,q)
 if(q>.7)m.strain=2
 next(m)
 assert.equal(m.state,'point');assert.deepEqual(hits.map(x=>x.type),['serve'])
}
for(const block of [false,true]){
 const m=new Rally('volley',true),hits=listen(m)
 next(m);action(m,0);next(m)
 assert.equal(m.strike.type,'receive')
 next(m);assert.equal(m.strike.type,'toss')
 action(m,block?0:1)
 if(block)m.press(1-m.side,0)
 next(m)
 assert.equal(m.strike.type,block?'spike':'slam');trajectory(m)
 if(block){
  next(m);assert.equal(m.strike.type,'block')
  near(hits.at(-1).at-hits.at(-2).at,.31)
  m.advance(.42);assert.equal(m.strike.type,'bounce')
 }
}
for(const [k,defense,expected] of [[0,'open','jab'],[2,'open','heavy'],[2,'cover','guard'],[0,'cover','guard'],[2,'dodge',null]]){
 const m=new Boxing(true),hits=listen(m)
 m.advance(2.72)
 if(defense==='cover')m.press(1,1)
 m.press(0,k)
 const t=m.people[0].impact
 m.advance(t-m.time-.11)
 if(defense==='dodge')m.press(1,1)
 m.advance(.109)
 assert.equal(hits.length,0)
 m.advance(.003)
 assert.equal(hits[0]?.type??null,expected)
 if(expected)assert(Math.abs(hits[0].at-t)<.009)
 if(defense==='dodge'){
  m.press(1,1,false);m.advance(.1);m.press(1,0);m.advance(.24)
  assert.equal(m.strike.type,'counter')
 }
 m.advance(.32)
 assert(!recoil(m))
}
for(const lap of [false,true]){
 const m=new Track(lap,true),hits=listen(m)
 m.advance(2);m.press(0,1);m.advance(1.08);m.press(0,1,false)
 assert.equal(hits[0].type,'boost')
 m.advance(1.6)
 assert(hits.some(h=>h.type==='step'))
}
for(const kind of ['swim','dive','gym']){
 const m=new Festival(kind,true),hits=listen(m)
 for(const cue of m.list){
  if(m.done)break
  m.advance(cue.at-m.time)
  m.press(0,cue.k)
 }
 m.advance(20)
 if(kind==='dive')assert.deepEqual(hits.filter(e=>e.type==='splash').map(e=>[e.at,e.perfect]),[[4.21,true],[10.21,true],[16.21,true]])
 if(kind==='gym'){
  near(hits.find(e=>e.type==='land').at,10.68)
  near(hits.find(e=>e.type==='catch').at,16.68)
 }
 if(kind==='swim')assert(hits.some(h=>h.type==='stroke')&&hits.some(h=>h.type==='surge'))
}
console.log('PASS contact timing in all eight events, swings, misses, guards, counters, block, ball trajectories')
