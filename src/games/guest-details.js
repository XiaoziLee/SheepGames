import {boar} from './boar.js'
import {raisedEyes,tiara} from './pond.js'
const sides=[-1,1],milk=0xfffbec

// A curved hem with the same scallops on both sides. All layers use the
// same profile, so the bands remain stitched to the moving skirt.
function dress({bind,patch,bead,lock}){
 const pink=0xffc2dd,rose=0xe980af,light=0xfff7fb
 const section=(u,v,offset)=>{
  const a=u*2*Math.PI,s=Math.sin(a),c=Math.cos(a)
  const pleat=.72*Math.cos(12*a)*v
  const r=15.87+9.48*Math.sin(v*1.51)+pleat+offset
  return [r*s,43.4-32.79*v+.37*pleat,.8*r*c]
 }
 bind('Body','裙摆')
 patch(pink,60,16,(u,v)=>section(u,v,0))
 for(const [t,width,color] of [[.395,.093,light],[.765,.092,light],[.968,.033,rose]]){
  patch(color,60,3,(u,v)=>{
   const wave=Math.sin(u*Math.PI*2)
   return section(u,t+width*v+(t<.9?.101*Math.abs(wave)+.021*Math.cos(u*32*Math.PI):0),.24)
  })
 }
 // Roll the edge underneath. Keep the interior open above the knees.
 patch(rose,60,4,(u,v)=>{
  const [x,y,z]=section(u,1,0)
  return [x*(1-v*.175),y+v*v*2.41,z*(1-v*.175)]
 })
 // Ruffled collar stands clear of the jaw when she turns her head.
 for(const color of [rose,light])patch(color,96,6,(u,v)=>{
  const a=u*Math.PI*2,t=Math.cos(16*a),r=14.34+(4.61+.85*t)*v
  return [r*Math.sin(a),41.24+v*(5.71+t)-(color===rose?1.02:0),.89*r*Math.cos(a)]
 })
 for(const s of sides){
  bind('Body','蝴蝶结')
  lock(rose,[[s*1.1,37,17,2.6],[s*8.32,34.56,17.32,3.47],[s*11.7,29.45,16.74,.24]],.32)
  bead(rose,7.17*s,38.41,16.36,6.85,5.44,3.1,.25*s)
  bead(0xffbce4,6.99*s,38.86,16.81,6.5,4.91,3.16,.25*s)
  lock(0xe87cb8,[[2.7*s,38.6,19.42,.87],[5*s,38.71,20,.54],[9*s,39.2,19.93,.06]],.36)
  bind(s>0?'ArmR':'ArmL','泡袖')
  bead(0xffc5e2,16.95*s,35.39,1,7.62,7.84,7.56)
  for(let i=0;i<10;i++){
   const a=i*Math.PI/5,d=5.54*Math.cos(a)
   bead(0xed86bc,(18.05+d)*s,31.35+.37*d,1.75+5.55*Math.sin(a),1.66,1.81,1.65)
  }
 }
 bind('Body','蝴蝶结')
 bead(0xf48fc6,0,38.34,19.61,3.27,4.11,2.65)
 bead(light,-.97,40,22,.74,1.42,.31,-.19)
}

export const guests={
 elephant({bind,line,lock,oval}){
  // Broad inner ears behind the tusks. The trunk itself is part of Head.
  for(const s of sides){
   bind('Eyes','贴面')
   line(0x20191c,[[s*2.3,80.58,.24],[s*4.88,80.03,1.73],[s*11.25,80.76,1.75],[s*16.56,83.24,1.06],[s*16.8,85.56,.07]],.83)
   bind('Head')
   lock(0xb28768,[[s*26,81,2,.12],[s*33.61,80,3.01,1.97],[s*37.87,72,3.3,2.14],[s*36.8,63.79,3,.99],[s*33.5,61.69,3,.12]],.55)
   bind('Body','贴面')
   line(0x5c8d32,[[s*14.3,46.6,.1],[s*11.8,42,.81],[s*9,34,.17]])
  }
  bind('Head','贴面')
  line(milk,[[1.4,84.81,.1],[.2,83.81,.78],[.21,82.73,1.13],[1,82.02,.58],[2.04,82.12,.06]],.42)
  line(0x976841,[[-2.6,58.4,.04],[1.68,57.7,.52],[5.94,58.5,.09]],.47)
  line(0x896444,[[-3.3,61.22,.12],[.03,60.68,.38],[5.64,61.45,.14]],.56)
  line(0x885533,[[-2.21,53.7,.09],[1.78,53,.42],[5.6,53.64,.07]],.47)
  oval(0xe3b479,-.73,47.46,2.14,.62,.54,.4)
 },
 duck({bind,lock,line,oval,bead}){
  // The lock over the left lens is longer than the others.
  bead(0xfff5b8,0,90.84,10.48,18.93,8.28,12.47,.14)
  for(const [x,y,h,z] of [[-4.68,67.71,9,32.76],[-8.17,76.63,8,31.54],[-15.61,73.71,9,30.14],[-22.13,72.82,7,24.67],[4.3,79.73,7,28.04],[14.43,83,8,21.97]]){
   lock(0xfff7bb,[[5,95.16,14,4.81],[x+6.1,92.21,18.52,h*.69],[x+2.78,(y+93)*.5,z-3,h*.53],[x,y,z,.09]],.86)
  }
  for(const s of sides){
   bind('Head')
   for(let i=0;i<3;i++)lock(0xfff4ca,[[s*15,63-i*3.52,14,2.72],[s*21,63-i*3.43,15.8,4.24],[s*(28.6-i*.61),64-i*3.94,10,.09]],.68)
   lock(0xffb925,[[s*11.27,60.15,27.43,2.29],[s*15.91,60.24,23.34,2.73],[s*19.49,61.42,20.23,1.96],[s*20.33,62,18.43,.24]],.92)
   lock(0x547952,[[s*19,77,27,1.12],[s*22,78,26,.82],[s*24,81.37,23,.08]])
   // Top edge of each green frame. The bridge sits in front of the beak.
   lock(0x295441,[[s*.8,77.28,29,.44],[s*3,80.43,29.57,.83],[s*12,80.92,29.46,.74],[s*18.69,79.63,29.16,.63],[s*21,75.3,29,.18]])
   bind('Head','贴面')
   oval(0xad6428,s*3.98,64.54,.54,1.03,-s*.55,.26)
   line(0xa0562d,[[s*15.3,59.78,.17],[s*8.63,57.61,.63],[s*.04,57.24,.43]],.53)
   bind('Body','贴面')
   line(0xb44572,[[s*11.3,42.79,.09],[s*9,36,.4],[s*4,31,.07]])
  }
  bind('Body')
  lock(0x2b88c5,[[-1.71,41.27,15,.27],[0,39.41,15.57,1.82],[1,37.84,15.36,.06]],.63)
 },
 rabbit({bind,lock,line,bead,oval}){
  for(const s of sides){
   bind('Head','贴面')
   oval(0x245261,s*10.81,63.39,9.81,7.97,-s*.03,.31)
   bind('Head')
   lock(0x697f90,[[s*4.29,64.73,21.64,.26],[s*6.26,69.89,21.2,.62],[s*11,71.02,20,.74],[s*15.6,69.68,20.92,.43],[s*17.6,67.41,21,.11]])
   bind('Head','贴面')
   line(0x0e2634,[[s*21,69,.09],[s*24.19,65.6,.83],[s*25,54,.97],[s*24,45.54,.04]])
   for(let i=0;i<3;i++)oval(0x91abb7,s*24.17,53.1+i*2.93,2.17,.51,-s*.26,.52)
  }
  bind('Head')
  lock(0x254b5e,[[-21,48,15,.61],[-17,55,19,2.6],[-11.9,56.36,22.4,2.9],[0,57.3,24.16,3.05],[11.9,56.36,22.4,2.9],[17,55,19,2.6],[21,48,15,.61]],.79)
  bead(0x1f1a27,0,53.53,24.97,4.74,2.26,2.77)
  bead(0xfff8ea,-1.67,54.27,27.51,1.02,.59,.33,.26)
  bead(0xcad4d5,-.71,73.45,23,.97,.47,.25,.41)
  bind('Body','贴面')
  line(0xcb812b,[[-10.5,31.7,.04],[-3.7,29.53,.61],[4.71,29.53,.73],[12.81,32,.09]],.51)
  line(0xef792b,[[0,29.74,1.19],[-.23,28.48,1.87],[0,25.73,1.14],[.43,23.74,.07]],.98)
  for(const s of sides)line(0x578b37,[[0,30.22,.29],[s*.83,31.23,.87],[s*1.96,32.01,.13]],1.27)
 },
 egg({bind,oval,line}){
  bind('Head','贴面')
  // Hand-lettered strokes follow the actual curvature of the blue headband.
  const strokes=[
   [[-8,83],[-5.21,83],[-5.39,80.33],[-6.17,79.43],[-6.71,79.9]],
   [[-6.79,84.67],[-7.19,81.27],[-8.32,79.3]],
   [[-3.81,79.74],[-3.87,83.34],[-1.34,83.34],[-1.34,79.74],[-3.81,79.74]],
   [[.79,84.31],[1.94,83.69]],[[.54,82.9],[1.61,82.31]],[[.91,79.21],[2.06,81.41]],
   [[3.39,79.55],[3.39,83.46],[7.85,83.46],[7.85,79.55],[3.39,79.55]],
   [[3.46,81.43],[7.68,81.43]],[[5.56,84.81],[5.56,79.62]]
  ]
  for(const stroke of strokes)line(0xb32838,stroke.map(([x,y])=>[x*1.14+.11*(y-82),82.1+(y-82)*.91,.33]),.71)
  for(const s of sides){
   line(0x55daff,[[s*11.9,84.26,.05],[s*17.33,84.08,.39],[s*21.32,83.51,.18]],.51)
   line(0x1395da,[[s*12.39,79.72,.02],[s*18.6,79.86,.59],[s*21.9,80.45,.07]],.48)
  }
  // Leave a white margin between the headband and the yolk.
  line(0xcaf5ff,[[-21,79.03,.12],[-12,78.96,.52],[0,78.69,.63],[12,78.96,.52],[21,79.03,.12]],.53)
  line(0xfff682,[[-22,46,.12],[-20.26,41.18,.92],[-15.67,37.12,1.1],[-10.25,35.29,.08]],.49)
  oval(0xfffbd2,-19,50,2.53,1.24,.97,.44)
  // The dot eyes and smile use the same expression bones as the base mesh.
  bind('Eyes','贴面')
  for(const s of sides){
   oval(0x201b1b,s*16.26,58.88,1.04,1.38,0,.63)
   oval(milk,s*16.26-.32,59.36,.32,.43,0,.82)
   bind('Focus','贴面')
   oval(0x1e1418,s*16.26,58.88,1.1,1.31,0,.67)
   line(0x533528,[[s*14.13,60.17,.18],[s*16.33,60.83,.32],[s*17.68,61.9,.12]],.69)
   bind('Blink','贴面')
   line(0x553427,[[s*14.41,58.91,.16],[s*16.29,58.21,.29],[s*18.2,59.01,.11]],.66)
   bind('Eyes','贴面')
  }
 },
 toad(t){
  const {bind,oval,line,bead,lock}=t
  tiara(t,false)
  raisedEyes(t,false)
  bind('Body')
  bead(0xa69959,0,43.31,0,23.9,17.86,17.32)
  for(const s of sides){
   bind('Head','贴面')
   for(const [x,y,r] of [[19,70,1.2],[22.17,66,.87],[23.65,61.46,1.33],[20.98,54.76,.73]]){
    oval(0x877938,s*x,y,r,r*1.09,.14*s,.46)
    oval(0xb2a264,s*x-.09,y+.33,r*.91,r*.91,0,.58)
   }
   for(const j of [0,1]){
    const y=70.03-j*1.68
    line(0x766532,[[s*2.51,y,.07],[s*6.7,y-1.24,.29],[s*(12.41-j*1.6),y+.49,.04]],.49)
   }
   oval(0x2c201b,s*2.07,64.73,.69,.63,.34*s,.42)
   line(0x5a4927,[[s*3.16,66.4,.08],[s*4.23,64.99,.32],[s*3.94,63.55,.09]],.49)
   bind('Body','贴面')
   for(const [x,y] of [[19,31],[18.65,27],[20.33,32.85]]){
    oval(0x8b7a45,s*x,y,1.11,1.44,0,.48)
    oval(0xb2a161,s*x,y+.48,.97,1.03,.11,.64)
   }
   bind(s>0?'FootR':'FootL')
   for(const d of [-1,0,1]){
    lock(0x9e8d52,[[s*(13.45+4.4*d),4.1,7.33,2.11],[s*(13.45+5.94*d),3.02,12.49,2.51],[s*(13.45+8.89*d),1.46,18.86-2.87*d*d,.19]],.86)
   }
  }
 },
 tiger({bind,line,oval,lock}){
  const ink=0x362420
  bind('Head')
  lock(0xffca46,[[1.8,89.33,7,2.67],[4.7,94.33,8,3.81],[9.61,95.36,6,1.91],[12.04,97.61,4,.12]],.69)
  for(const s of sides){
   bind('Head','贴面')
   for(const [x,y] of [[6,58.08],[8.57,59.46],[9.7,57.24]])oval(ink,s*x,y,.34,.37,0,.62)
   for(let j=0;j<2;j++)line(ink,[[s*22,72.54-4*j,.11],[s*19.48,70.46-4*j,1.12],[s*14.11,68.51-4*j,.03]],.61)
   bind('Head')
   // Stagger the tufts so their pointed tips remain visible from the side.
   for(let j=0;j<3;j++)lock(milk,[[s*19,67-j*4.52,11.33,3.35],[s*(24+j*.34),66.61-j*4.32,11.64,3.61],[s*(32.18+j*.82),70.63-j*5.41,6.49,.17]],.81)
   lock(0xffd04b,[[s*1.36,90,6,2.92],[s*1.49,94.49,6.32,2.44],[s*3.77,98.91,6.74,.07]],.61)
   bind('Body','贴面')
   line(0xd5c4a2,[[s*3,40,.04],[s*1.75,36,.38],[s*2,32,.09]])
  }
 },
 bull({bind,line,lock}){
  for(const s of sides){
   bind('Head','贴面')
   line(0x242228,[[s*7.7,68.9,.13],[s*10.77,68,.61],[s*12,65.87,.09]],.49)
   bind('Head')
   lock(0x524e51,[[s*17.73,69.13,7.02,2.86],[s*23.04,68.63,6.73,2.97],[s*30.47,66.91,4.51,.1]],.87)
  }
  bind('Body','贴面')
  line(0xc69367,[[-15,44.7,.13],[-8,39.4,.47],[.48,34.6,.51],[9.91,27.7,.52],[16,23.66,.12]],.68)
 },
 boar,
 hippo({bind,lock,line,oval,patch}){
  // Blunt incisors instead of tapered tusks. Round the four vertical edges.
  const rounded=x=>Math.sign(x)*Math.abs(x)**.52
  for(const s of sides){
   patch(milk,20,10,(u,v)=>{
    const t=(v-.5)*Math.PI,a=u*2*Math.PI,r=rounded(Math.cos(t))
    return [s*9.41+2.29*r*rounded(Math.sin(a)),57.06+2.36*rounded(Math.sin(t)),22.11+2.57*r*rounded(Math.cos(a))]
   })
  }
  lock(0xb52d3a,[[25,87,-5,2.91],[31,88.81,-6,3.96],[36.35,87.1,-9,3.29],[40.6,82,-11,.14]],.57)
  lock(0x92273a,[[27,87,-6,2.11],[31,84,-7,2.96],[33.9,79,-9,.14]],.59)
  for(const s of sides){
   bind('Head','贴面')
   line(0x722436,[[s*.01,87.4,.39],[s*12,87.49,.6],[s*22,87.1,.09]],.64)
   line(0x86989b,[[s*3.43,71.2,.07],[s*6.01,71.46,.43],[s*8.56,70.26,.09]],.61)
   for(const [x,y,r] of [[20,69,.79],[21.91,70.21,1.05],[19.31,71.46,.67]])oval(0x8f9fa6,s*x,y,r,r*.86)
   oval(0xe0e8e0,s*14.7,67.11,2.3,.84,-.4*s,.37)
   bind('Body','贴面')
   line(0x9a2432,[[s*.1,32,.36],[s*11.2,32.31,.52],[s*22,32.44,.09]],.55)
  }
 },
 rhino({bind,lock,bead,line,patch}){
  // One broad horn set into the bridge. Both nostrils sit below its base.
  bind('Head','角质')
  lock(0xe0dfda,[[0,65,21,3.41],[0,68.36,24.59,5.26],[0,75.19,27.18,3.95],[0,84.61,29.34,1.43],[0,86.38,29.52,.09]],1,25)
  lock(0xf3f3e9,[[-2.12,68.63,29,.15],[-1.93,71.7,30.46,.44],[-.65,82.31,30.84,.06]],.76)
  for(const s of sides){
   bind('Head','造型')
   bead(0x271820,s*5.36,66.53,23.12,1.76,3.21,1.17,s*.56)
   lock(0xcccace,[[s*19.5,89.67,0,3.23],[s*24.61,92.51,0,4.65],[s*28.5,95.93,-.53,3.53],[s*31.94,99.36,-1.51,.16]],.76)
   lock(0xaba7a9,[[s*22,90.64,2,.34],[s*25,92.93,3.01,2.13],[s*28.13,95.27,2,.91],[s*30.67,98,0,.15]],.52)
  }
  bind('Head','贴面')
  line(0x756563,[[19.21,66.12,.12],[22.35,72.98,.44],[24.81,78.73,.1]],.51)
  for(const y of [71.35,74.26])line(0x756563,[[19.82,y+1.51,.11],[22.32,y,.39],[25.16,y-1.23,.08]],.61)
  bind('Body','贴面')
  for(const s of sides)line(0xd57b10,[[s*17.2,48.23,.22],[s*14,42,.89],[s*10,35,.08]])
  bind('Body')
  // The rolled yellow hood wraps around the neck and rests on the back.
  bead(0xffc510,0,49.41,-14.78,22.37,10.03,12.52)
  lock(0xffcc17,[[-19,48,3,1.91],[-11.73,51.68,14.5,3.01],[0,51.78,19.22,3.23],[11.73,51.68,14.5,3.01],[19,48,3,1.91]])
  for(const s of sides){
   bind(s>0?'ArmR':'ArmL')
   bead(0xc9c8c7,23.83*s,45,2.41,10.04,9.75,9.54)
   bind(s>0?'ArmR':'ArmL','贴面')
   // The three blades are tangent to the outside of the shoulder.
   for(let j=0;j<3;j++)patch(0x767273,12,5,(u,v)=>{
    const a=(2*Math.PI/3)*j+u*1.61-.17
    const r=1.73+u*3.92+(1-u)*v*3.1
    const q=r*Math.cos(a),y=r*Math.sin(a),d=Math.sqrt(1-(r/9.63)**2)*10.16
    return [s*(23.83+.849*d-.528*q),45+y,2.41+.528*d+.849*q]
   })
  }
 },
 frog(t){
  const {bind,oval,line}=t
  tiara(t,true)
  raisedEyes(t,true)
  for(const s of sides){
   bind('Head','贴面')
   for(const j of [0,1]){
    const x=20.31+2.49*j,y=65.83-3.21*j
    line(0x62b2a9,[[s*(x-2.77),y-1.51,.32],[s*x,y,1.16],[s*(x+2.75),y+1.84,.46]],.43)
   }
   oval(0xffb0bd,14.61*s,61.67,4.22,1.84,.06*s,.39)
   oval(0xffeaea,14.43*s-.54,62.19,1.34,.53,.08*s,.59)
   oval(0x386960,s*1.37,63.36,.51,.76,.35*s,.45)
  }
  dress(t)
 }
}
