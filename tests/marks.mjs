import assert from 'node:assert/strict'
import {athletes} from '../src/games/athletes.js'
import {Festival,festivalEvents} from '../src/games/festival.js'
function finish(kind,pair,inputs,duo=true){
 let seed=127
 const game=new Festival(kind,duo,pair,()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296))
 for(const c of game.list){
  if(game.done)break
  game.advance(c.at-game.time)
  for(const [i,k] of inputs.entries()){
   if(k===null)continue
   game.press(i,(c.k+k)%3)
   const scores=game.scores.slice(),chain=game.sideState[i].chain
   game.press(i,c.k);game.press(i,c.k,false)
   assert.deepEqual(game.scores,scores)
   assert.equal(game.sideState[i].chain,chain)
  }
 }
 game.advance(40)
 assert(game.done)
 return game
}
const actors=Object.values(athletes)
for(const actor of actors){
 for(const kind of Object.keys(festivalEvents)){
  const pair=[actor,actor],perfect=finish(kind,pair,[0,0])
  assert.equal(perfect.winner,-1)
  const win=finish(kind,pair,[0,1])
  assert.equal(win.winner,0)
  assert.equal(finish(kind,pair,[null,0]).winner,1)
  assert.equal(finish(kind,pair,[0,null],false).winner,0)
  assert.equal(finish(kind,pair,[null,null],false).winner,1)
  if(kind!=='swim')assert.deepEqual(win.scores,[kind==='gym'?120:90,0])
  else assert(win.scores[0]<18&&win.scores[1]>26)
 }
}
const pool=finish('swim',[athletes.swimmer,athletes.pleasant],[0,0])
assert.equal(pool.winner,0)
console.log('PASS 50 athletes × 3 events × 5 finishes, repeated, wrong and missed keys. Swim times',pool.scores)

