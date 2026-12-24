import {Quaternion,Vector3} from 'three'
import {placeArms} from './shells.js'

// Shoulder spread, elbow flexion, wrist reach, lift, shoulder pitch and width.
// Pitch brings both upper arms forward for a clasp or a cheering gesture.
// Contact clips keep the authored positions shared with the equipment.
const ready={
 pleasant:[.11,.49,.41],
 strong:[.99,1.69,.31],
 lazy:[.86,.48,.05],
 warm:[.43,2.19,1.23],
 coach:[.64,-1.99,.63,0,.21],
 suo:[.09,-1.03,1.23,0,.68],
 ying:[.18,-1.22,1.37,0,.83],
 banana:[.19,-.82,.49,0,.36],
 prince:[1.61,.32,.1],
 daoyang:[1.56,.33,.12],
 plane:[.57,.66,.34],
 dadi:[.37,1.55,1.23],
 littlewolf:[1.21,.24,.17],
 boxwolf:[-.21,.37,2.29],
 whitewolf:[.44,.61,.41],
 duck:[.78,.27,.21],
 egg:[1.22,-.14,0,.194,0,.072],
 toad:[-.12,-1.44,.92,0,1.27],
 boar:[.13,-.56,.45,0,.67,.028],
 rhino:[.16,-.79,.86,0,.46],
 frog:[.37,-.51,.35,0,.61]
}
const z=new Vector3(0,0,1),x=new Vector3(1,0,0)
// Refit both segments to the recorded wrist path. In the boar's bind
// frame the upper arm and forearm are .308 and .256 units long. The
// elbow bends out and back, so the arm can pass beside the round belly.
function boarSwing(upper,fore,side,position,times,glove,shift){
 const anchor=position.createInterpolant(),shoulder=new Vector3(),palm=new Quaternion()
 const a=.308,b=.256
 const arm=new Quaternion(),wrist=new Quaternion(),turn=new Quaternion()
 const hand=new Vector3(),elbow=new Vector3(),tip=new Vector3()
 const out=new Vector3(side,0,0),down=new Vector3(0,-1,0)
 const pole=new Vector3(side,-.42,-1.55)
 const base=new Quaternion().setFromAxisAngle(x,Math.PI)
 const rest=new Quaternion().setFromUnitVectors(down,out).multiply(base)
 for(let i=0;i<upper.length;i+=4){
  arm.fromArray(upper,i)
  wrist.fromArray(fore,i).premultiply(arm)
  hand.set(0,a,0).applyQuaternion(arm).add(tip.set(0,b,0).applyQuaternion(wrist))
  if(glove)palm.fromArray(glove,i).premultiply(wrist)
  shoulder.fromArray(anchor.evaluate(times[i/4]))
  hand.add(shoulder).sub(shift)
  const rim=.759-1.26*hand.z**2-.75*Math.max(0,hand.y-.04)**2
  hand.x=side*Math.max(rim,side*hand.x)
  hand.sub(shoulder)
  const length=Math.min(a+b-.003,Math.max(a-b+.003,hand.length()))
  const along=(a*a-b*b+length*length)/(2*length)
  hand.normalize()
  elbow.copy(pole).addScaledVector(hand,-pole.dot(hand)).setLength(Math.sqrt(a*a-along*along))
  elbow.addScaledVector(hand,along)
  tip.copy(hand).multiplyScalar(length).sub(elbow)
  arm.setFromUnitVectors(out,elbow.normalize()).multiply(rest)
  wrist.setFromUnitVectors(down,tip.normalize()).multiply(base)
  // Running clips contain a counter-rotation at each wrist key. Preserve
  // its net orientation after replacing the two upstream rotations.
  if(glove)palm.premultiply(turn.copy(wrist).invert()).normalize().toArray(glove,i)
  arm.toArray(upper,i)
  wrist.premultiply(arm.invert()).normalize().toArray(fore,i)
 }
}
export function stylePoses(animations,profile){
 const {key,scale,height}=profile
 if(key==='sun'||key==='dark')return placeArms(animations,key)
 if(!ready[key])return []
 const changes=[]
 for(const clip of animations){
  // During locomotion the egg's round shell extends well beyond its rig.
  // Move both shoulders to the rim while retaining the recorded arm swing.
  const swing=key==='egg'&&/^(Walk|Run|Sprint|Jump|Finish|Start|Bend)$/.test(clip.name)
  const stride=key==='boar'&&/^(Walk|Run|Sprint|Jump|Finish|Start|Bend|Victory|Ready)$/.test(clip.name)
  if(!swing&&!stride&&!/^(Idle|Portrait|Breathe)$/.test(clip.name))continue
  const bendLean=swing&&clip.name==='Bend'
  const [spread,flex,reach,rise,pitch,width=0]=stride?[0,0,0,-.018,0,.036]:swing?[0,0,0,.107,0,bendLean?.164:.192]:ready[key]
  for(const side of ['R','L']){
   const arm='Arm'+side,elbow='Elbow'+side,d=side==='R'?1:-1
   const upper=clip.tracks.find(t=>t.name===arm+'.quaternion')
   const fore=clip.tracks.find(t=>t.name===elbow+'.quaternion')
   const track=(t,bone,path)=>{
    const values=t.values=t.values.slice()
    changes.push({clip:clip.name,bone:bone+'.'+side,path,values})
    return values
   }
   if(rise||width){
    const position=clip.tracks.find(t=>t.name===arm+'.position')
    const offset=track(position,'Arm','translation')
    const unit=2.39*height/(86*scale)
    // Counter the torso's lateral lean in the bend. The inside
    // shoulder would otherwise detach as the outside palm sank in.
    const shift=(d*width-(bendLean?.035:0))*unit
    for(let i=0;i<offset.length;i+=3){
     offset[i]+=shift
     offset[i+1]+=rise*unit
    }
    if(stride){
     const palm=clip.tracks.find(t=>t.name==='Hand'+side+'.quaternion')
     const glove=/^(Run|Sprint|Start|Bend|Finish)$/.test(clip.name)?track(palm,'Hand','rotation'):null
     boarSwing(track(upper,'Arm','rotation'),track(fore,'Elbow','rotation'),d,
      position,upper.times,glove,new Vector3(shift,rise*unit,0))
    }
   }
   if(swing||stride)continue
   // Evaluate the old shoulder at each elbow key so the bend lives in
   // the torso frame even if their two tracks have different key times.
   const sample=upper.createInterpolant()
   const q=new Quaternion(),base=new Quaternion(),pivot=new Quaternion()
   const wave=side==='R'&&(key==='littlewolf'||key==='duck')
   const turn=new Quaternion().setFromAxisAngle(z,d*(spread+(wave?.17:0)))
   if(pitch)turn.premultiply(new Quaternion().setFromAxisAngle(x,-pitch))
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
  }
 }
 return changes
}
