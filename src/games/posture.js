import {Quaternion,Vector3} from 'three'
import {placeArms} from './shells.js'

// Outward shoulder angle, elbow flexion, forward bend and shoulder lift.
// Only adjust the standing display poses. Contact clips keep the authored
// hand positions shared with the racket, gloves and ball.
const ready={
 pleasant:[.11,.49,.41],
 strong:[.99,1.69,.31],
 lazy:[.86,.48,.05],
 warm:[.43,2.19,1.23],
 prince:[1.61,.32,.1],
 daoyang:[1.56,.33,.12],
 plane:[.57,.66,.34],
 dadi:[.37,1.55,1.23],
 littlewolf:[1.21,.24,.17],
 boxwolf:[-.21,.37,2.29],
 whitewolf:[.44,.61,.41],
 duck:[.78,.27,.21],
 egg:[1.23,-.071,0,.194],
 frog:[.57,.37,.06]
}
const z=new Vector3(0,0,1),x=new Vector3(1,0,0)
export function stylePoses(animations,profile){
 const {key,scale,height}=profile
 if(key==='sun'||key==='dark')return placeArms(animations,key)
 if(!ready[key])return []
 const [spread,flex,reach,rise]=ready[key],changes=[]
 for(const clip of animations){
  if(!/^(Idle|Portrait|Breathe)$/.test(clip.name))continue
  for(const side of ['R','L']){
   const arm='Arm'+side,elbow='Elbow'+side,d=side==='R'?1:-1
   const upper=clip.tracks.find(t=>t.name===arm+'.quaternion')
   const fore=clip.tracks.find(t=>t.name===elbow+'.quaternion')
   const track=(t,bone,path)=>{
    const values=t.values=t.values.slice()
    changes.push({clip:clip.name,bone:bone+'.'+side,path,values})
    return values
   }
   // Evaluate the old shoulder at each elbow key so the bend lives in
   // the torso frame even if their two tracks have different key times.
   const sample=upper.createInterpolant()
   const q=new Quaternion(),base=new Quaternion(),pivot=new Quaternion()
   const wave=side==='R'&&(key==='littlewolf'||key==='duck')
   const turn=new Quaternion().setFromAxisAngle(z,d*(spread+(wave?.17:0)))
   const bend=new Quaternion().setFromAxisAngle(z,d*(flex+(wave?.19:0)))
   bend.premultiply(new Quaternion().setFromAxisAngle(x,-reach))
   if(key==='boxwolf'){
    // Counter-rotate just the wrist. The paw emblem should still face out
    // as the forearm folds up towards the chest.
    const hand=clip.tracks.find(t=>t.name==='Hand'+side+'.quaternion')
    const wrist=track(hand,'Hand','rotation')
    const elbowSample=fore.createInterpolant()
    const counter=turn.clone().multiply(bend).invert()
    for(let i=0;i<hand.times.length;i++){
     const time=hand.times[i]
     base.fromArray(sample.evaluate(time)).multiply(q.fromArray(elbowSample.evaluate(time))).normalize()
     pivot.copy(base).invert().multiply(counter).multiply(base)
     q.fromArray(wrist,4*i).premultiply(pivot).normalize().toArray(wrist,4*i)
    }
   }
   const low=track(fore,'Elbow','rotation')
   for(let i=0;i<fore.times.length;i++){
    base.fromArray(sample.evaluate(fore.times[i])).normalize()
    pivot.copy(base).invert().multiply(bend).multiply(base)
    q.fromArray(low,4*i).premultiply(pivot).normalize().toArray(low,4*i)
   }
   const high=track(upper,'Arm','rotation')
   for(let i=0;i<high.length;i+=4)q.fromArray(high,i).premultiply(turn).normalize().toArray(high,i)
   if(rise){
    const offset=track(clip.tracks.find(t=>t.name===arm+'.position'),'Arm','translation')
    for(let i=1;i<offset.length;i+=3)offset[i]+=rise*2.39*height/(86*scale)
   }
  }
 }
 return changes
}
