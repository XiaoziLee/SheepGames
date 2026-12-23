import {Festival} from '../src/games/festival.js'
import {strict as assert} from 'node:assert'
import {athletes} from '../src/games/athletes.js'
import {Track,Rally,Boxing} from '../src/games/rules.js'
const ppl=Object.values(athletes)
const keys=Object.keys(athletes)
const close=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' ≠ '+b)
const listed=new Set()
const pair=(who,i,replacement)=>{
 const ps=[athletes.strong,athletes.strong];ps[i]=replacement||athletes[who]
 return ps
}
function check(match,i,key){
 assert(match.activeUntil[i]>match.time,key+' not triggered')
 listed.add(key+'-'+i)
}
assert.equal(ppl.length,50)
assert.equal(new Set(ppl.map(p=>p.skill)).size,ppl.length)
for(const p of ppl){
 assert.equal(p.stats.length,5)
 assert.equal(p.stats.reduce((s,n)=>s+n),36)
 assert(p.stats.every(v=>v>=1&&v<=10))
}
function shot(who,side,phase,k,replace,kind='bird'){
 const m=new Rally(kind,true,Math.random,pair(who,side,replace))
 m.server=1-side;m.reset()
 m.advance(m.duration);m.advance(phase*m.duration);m.press(side,k)
 return m
}
const next=m=>m.advance(m.duration-m.elapsed)
for(const i of [0,1]){
 const t=new Track(false,true,pair('pleasant',i))
 t.press(i,1);t.advance(3.1);t.press(i,1,false);close(t.runners[i].launch,1.4);check(t,i,'pleasant')
 const b=new Boxing(true,Math.random,pair('strong',i));b.advance(2.61)
 b.press(i,2);close(1-b.people[i].stamina,.32*.75/athletes.strong.drive);check(b,i,'strong')
 const w=new Boxing(true,Math.random,pair('wolf',i));w.advance(2.61);w.press(1-i,2)
 w.advance(.32);w.press(i,1);w.advance(.215);w.press(i,0);w.advance(.24)
 assert.equal(w.scores[1-i],7);assert.equal(w.scores[i],12);check(w,i,'wolf')
 for(const kind of ['volley','bird']){
  const lock=shot('mech',i,.58,0,null,kind)
  assert.equal(lock.keys[i].q,2);check(lock,i,'mech')
  assert.equal(shot('mech',i,.58,0,{...athletes.mech,lock:0},kind).keys[i].q,1)
  const read=shot('elder',i,.34,0,null,kind)
  assert.equal(read.keys[i].q,1);check(read,i,'elder')
  assert.equal(shot('elder',i,.34,0,{...athletes.elder,read:0},kind).keys[i].q,0)
 }
 const mei=shot('mei',i,.74,0);next(mei);check(mei,i,'mei')
 close(mei.fatigue[i],.065*.5/athletes.mei.tank)
 const lazy=shot('lazy',i,.74,2),vanilla=shot('lazy',i,.74,2,{...athletes.lazy,drop:1})
 next(lazy);next(vanilla);close(lazy.duration,.88*vanilla.duration);check(lazy,i,'lazy')
 for(const [key,control] of [['warm',0],['mei',0],['warm',2]]){
  const v=new Rally('volley',true,Math.random,pair(key,i))
  v.server=i;v.reset();next(v)
  const act=(k)=>{v.advance(.72*v.duration);v.press(1-i,k)}
  act(0);next(v);next(v);act(1);v.press(i,control);next(v)
  if(key==='warm'&&control===0){
   assert.equal(v.state,'block');check(v,i,'warm');next(v);assert.equal(v.scores[i],1)
  }else assert.equal(v.state,'dig')
 }
}
// Compare the new athletes with an otherwise identical version without
// their bonus. Both are controlled through the same two-player inputs.
function observe(p,i,a){
 const act=(m,j,k,phase=.72)=>{m.advance(phase*m.duration);m.press(j,k)}
 const ps=pair(p.key,i,a)
 const type=p.perk
 if(type==='stream'){
  const m=new Festival('swim',true,ps)
  m.advance(3.95);m.press(i,0);m.advance(.68);m.press(i,2)
  return [m,m.sideState[i].impulse]
 }
 if(type==='beam'||type==='flip'){
  const m=new Festival('gym',true,ps)
  const cue=m.list[type==='beam'?0:6]
  m.advance(cue.at+2.5+.16*cue.span);m.press(i,cue.k)
  return [m,m.scores[i]]
 }
 if(['saving','launch','meter','burst','recover','speed'].includes(type)){
  const m=new Track(true,true,ps),r=m.runners[i]
  m.press(i,1);m.advance(3.1);m.press(i,1,false)
  if(type==='launch')return [m,r.launch]
  if(type==='burst'){
   for(let j=0;j<24&&!m.canBurst(i);j++){m.press(i,j%2*2);m.advance(.38)}
   m.press(i,1);return [m,r.burst]
  }
  for(let j=0;j<6;j++){m.press(i,j%2*2);m.advance(.34)}
  if(type==='recover')m.advance(.22)
  return [m,type==='meter'?r.meter:type==='speed'?m.speed[i]:r.stamina]
 }
 if(['defense','armor','jab','heavy','counter'].includes(type)){
  const m=new Boxing(true,Math.random,ps);m.advance(2.61)
  if(type==='counter'){
   m.press(1-i,2);m.advance(.32);m.press(i,1);m.advance(.215);m.press(i,0);m.advance(.24)
   return [m,12-m.scores[1-i]]
  }
  if(type==='jab'||type==='heavy')m.press(i,type==='heavy'?2:0)
  else {m.press(i,1);m.press(1-i,2);m.advance(.5)}
  return [m,m.people[i].stamina]
 }
 if(type==='lock'||type==='read'){
  const m=shot(p.key,i,type==='read'?.36:.617-p.aim,0,a)
  return [m,m.keys[i].q]
 }
 if(type==='smash'||type==='block'||type==='serve'){
  const m=new Rally(type==='smash'?'bird':'volley',true,Math.random,ps)
  m.server=i;m.reset();next(m)
  if(type==='serve')return [m,-m.duration]
  act(m,1-i,0);next(m)
  if(type==='smash'){assert(m.high);act(m,i,1);next(m);assert.equal(m.shot,'Smash');return [m,-m.duration]}
  next(m);act(m,1-i,1);m.press(i,0);next(m);return [m,Number(m.state==='block')]
 }
 if(type==='spike'||type==='dig'){
  const m=shot(p.key,i,type==='dig'?.5:.73,2,a,'volley');next(m)
  if(type==='dig')return [m,Number(m.power)]
  next(m);act(m,i,1);next(m);assert.equal(m.shot,'power');return [m,-m.duration]
 }
 assert(['agile','drop'].includes(type))
 const m=shot(p.key,i,.71,type==='drop'?2:0,a);next(m)
 return [m,type==='drop'?-m.duration:-m.fatigue[i]]
}
for(const p of ppl.filter(p=>p.perk))for(const i of [0,1]){
 const [m,v]=observe(p,i,p)
 const [control,n]=observe(p,i,{...p,perk:undefined,launch:1,heavy:1,counter:4,fatigue:1,drop:1,lock:0,read:0,block:false})
 check(m,i,p.key)
 assert(control.activeUntil[i]<control.time,p.name+' control activated')
 assert(v>n+1e-7,p.name+' '+p.perk+' '+v+' vs '+n)
 if(p.perk==='smash')close(v,.9*n)
 if(p.perk==='saving')close(v-n,5*.014*.24/p.paceTank)
}
// Same character on each side under identical input must tie. Compare
// character response at a controlled cadence without random AI input.
const times=[]
for(const p of ppl){
 const result={name:p.name}
 for(const cadence of [.192,.34,.38,.404,.42,.45]){
  const lap=cadence!==.192
  const t=new Track(lap,true,[p,p])
  for(let i=0;i<2;i++)t.press(i,1)
  t.advance(3.10)
  for(let i=0;i<2;i++)t.press(i,1,false)
  for(let j=0;j<250&&!t.done;j++){
   for(let i=0;i<2;i++){
    t.press(i,(j&1)*2)
    if(t.canBurst(i)||t.distance[i]>t.length-5)t.press(i,1)
   }
   t.advance(cadence)
  }
  assert(t.done&&t.winner===-1);close(t.times[0],t.times[1])
  result[lap?'lap'+cadence:'sprint']=+t.times[0].toFixed(3)
 }
 times.push(result)
}
assert.equal(listed.size,keys.length*2)
assert.equal(times.reduce((a,b)=>a.sprint<b.sprint?a:b).name,'喜羊羊')
console.table(times)
for(const k of Object.keys(times[0]).slice(1)){
 const a=times.map(t=>t[k])
 const spread=Math.max(...a)/Math.min(...a)-1
 console.log(k,(100*spread).toFixed(2)+'%')
 assert(spread<.08,k+' equal cadence spread')
}
console.log('PASS 50 abilities, both sides, negative controls, equal inputs')
