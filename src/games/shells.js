// Bind-space profiles of the supplied shells. The face patches use the same
// cross sections as the body, including the flatter base and narrow crown.
const {abs,max,min,sign,exp}=Math
const clamp=x=>min(1,max(0,x))
const shape={
 sun: {base:.448,ry:.984,cy:1.387,h:1.029,w:.83,d:.75,taper:.216},
 dark:{base:.456,ry:.844,cy:1.142,h:.923,w:.756,d:.69,taper:.195}
}
function radii(s,t){
 const k=1-s.taper*t-.026*t*t
 return [s.w*k,s.d*k]
}
export function surface(key,x,y){
 const s=shape[key],t=(y-s.cy)/s.h,[w,d]=radii(s,t)
 return d*max(0,1-abs(x/w)**2.08-abs(t)**2.08)**(1/2.08)
}
export function shellContour(key){
 const s=shape[key],dark=key==='dark'
 return (out,k,x,y,z,bone)=>{
  const side=sign(x)
  let X=x,Y=y,Z=z
  if(bone==='Head'){
   const t=(y-s.base)/s.ry-1,[w,d]=radii(s,t)
   X=x*w/.772;Y=s.cy+s.h*t;Z=z*d/.652
  }else if(bone==='Body'){
   X*=.75;Z*=.78;Y=.866+(y-.866)*.7
  }else if(/^(Arm|Elbow|Hand)/.test(bone)){
   // The hands still use the original wrist and racket pivots.
   const wrist=clamp((.968-y)/.556)
   const line=side*(.54+.2*wrist),hand=bone.startsWith('Hand')
   X=line+(x-line)*(hand?1.24:.88)
   Z=.061+(z-.061)*(hand?1.16:.94)
   if(hand)Y=.44+(y-.44)*1.03
  }else if(/^(Shin|Thigh|Foot)/.test(bone)){
   const shoe=bone.startsWith('Foot')
   X=side*.26+(x-side*.26)*(shoe?(dark?.84:.93):.95)
   Z=z*(shoe?.94:1)
   if(shoe)Y=y*(dark?.84:1.02)
  }
  out[k]=X;out[k+1]=Y;out[k+2]=Z
 }
}

// Translate the shoulder, not the wrist vertices. The elbow and hand
// follow a single chain through a full swing. Contact clips retain their
// authored racket, glove and ball alignments.
export function placeArms(animations,key){
 const dark=key==='dark'
 const altered=[]
 for(const clip of animations){
  const still=/^(Idle|Portrait|Show|Flutter)$/.test(clip.name)
  if(!still&&!/^(Breathe|Walk|Ready|Start|Run|Sprint|Bend|Finish|Jump|Victory|Bow|Miss|Tired)$/.test(clip.name))continue
  for(const t of clip.tracks){
   if(!/^Arm[LR]\.position$/.test(t.name))continue
   const side=t.name[3]==='R'?1:-1
   // GLTFLoader can share translation buffers between different clips.
   const a=t.values=t.values.slice()
   for(let i=0;i<a.length;i+=3){
    a[i]+=side*((dark?.708:.781)-(still?.54:.436))
    a[i+1]+=still?.154:.18
   }
   altered.push({clip:clip.name,bone:'Arm.'+t.name[3],values:a})
  }
 }
 return altered
}

// Paint broad colour fields on the original 16-bit shell. The lavender
// reflection rolls around the lower left side, away from the spectacles.
export function glaze(key,name,rgba,points){
 if(!rgba||!shape[key]||!name.includes('杏桃'))return
 const s=shape[key],day=key==='sun'
 const bell=t=>exp(-t*t)
 const base=day?[1,.844,.681]:[.071,.006,.172]
 for(let i=0,k=0;i<rgba.length;i+=4,k+=3){
  const x=points[k]/.772,t=(points[k+1]-s.base)/s.ry-1,z=points[k+2]/.652
  const glow=bell((x+.21)/.7)*bell((t+.12)/.86)*clamp(z*1.32)
  const glint=bell((x+.35)/.28)*bell((t+.25)/.36)*clamp(z*1.4)
  const c=day?
   [base[0],base[1]+.023*glow-.086*clamp(-t),base[2]+.027*glow-.119*clamp(-t)]:
   [base[0]+.064*glow+.17*glint,base[1]+.146*glow+.185*glint,base[2]+.304*glow+.11*glint]
  for(let j=0;j<3;j++)rgba[i+j]=Math.round(clamp(c[j])*65535)
 }
}
