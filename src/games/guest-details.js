const sides=[-1,1],milk=0xfffbec,shadow=0x513725,honey=0xf6c547

function crown({bead,ring},y,z,r){
 ring(0xb8771e,0,y,z,r*1.16,r,.39)
 bead(0xbe293a,0,y,z+.17,r,r*.86,.78)
 bead(0xffc6ae,-r*.41,y+r*.32,z+.91,r*.28,.31,.23,.54)
}

// A curved hem with the same scallops on both sides. All layers use the
// same profile, so the bands remain stitched to the moving skirt.
function dress({bind,patch,bead,lock}){
 const pink=0xfaadd7,rose=0xde659e,light=0xffdaef
 const section=(u,v,offset)=>{
  const a=u*2*Math.PI,s=Math.sin(a),c=Math.cos(a)
  const pleat=.72*Math.cos(12*a)*v
  const r=15.87+9.48*Math.sin(v*1.51)+pleat+offset
  return [r*s,43.4-32.79*v+.37*pleat,.8*r*c]
 }
 bind('Body','裙摆')
 patch(pink,60,16,(u,v)=>section(u,v,0))
 for(const [t,width,color] of [[.36,.11,light],[.75,.085,light],[.968,.033,rose]]){
  patch(color,60,3,(u,v)=>{
   const wave=Math.sin(u*Math.PI*2)
   return section(u,t+width*v+(t<.9?.14*Math.abs(wave):0),.24)
  })
 }
 // Roll the edge underneath. Keep the interior open above the knees.
 patch(rose,60,4,(u,v)=>{
  const [x,y,z]=section(u,1,0)
  return [x*(1-v*.175),y+v*v*2.41,z*(1-v*.175)]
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
   bind('Head')
   bind('Eyes','贴面')
   line(0x33201a,[[s*3.86,78.19,.22],[s*8.42,80.11,1.51],[s*14.62,79.76,1.36],[s*17.66,77.06,.16]],1.07)
   bind('Head')
   lock(0xd59569,[[s*26,81,2,.12],[s*33.61,80,3.01,1.97],[s*37.87,72,3.3,2.14],[s*36.8,63.79,3,.99],[s*33.5,61.69,3,.12]],.55)
   bind('Body','贴面')
   line(0x5c8d32,[[s*14.3,46.6,.1],[s*11.8,42,.81],[s*9,34,.17]])
  }
  bind('Head','贴面')
  line(milk,[[1.4,84.81,.1],[.2,83.81,.78],[.21,82.73,1.13],[1,82.02,.58],[2.04,82.12,.06]],.42)
  line(0x976841,[[-2.6,58.4,.04],[1.68,57.7,.52],[5.94,58.5,.09]],.47)
  line(0x885533,[[-2.21,53.7,.09],[1.78,53,.42],[5.6,53.64,.07]],.47)
  oval(0xe3b479,-.73,47.46,2.14,.62,.54,.4)
 },
 duck({bind,lock,line,oval,bead}){
  // The lock over the left lens is longer than the others.
  bead(0xffd7b2,0,90.84,10.48,18.93,8.28,12.47,.14)
  for(const [x,y,h,z] of [[-2,78,9,30],[-7,79.8,8,27.72],[-14.25,74.3,10,28.88],[-20.07,72.82,6,22.7],[6,81.73,5,26.04],[14.43,84,6,21.97]]){
   lock(0xffd8b7,[[5,95.16,14,4.81],[x+6.1,92.21,18.52,h*.69],[x+2.78,(y+93)*.5,z-3,h*.53],[x,y,z,.09]],.86)
  }
  for(const s of sides){
   bind('Head')
   for(let i=0;i<3;i++)lock(0xfff4ca,[[s*15,63-i*3.52,14,2.72],[s*21,63-i*3.43,15.8,4.24],[s*(28.6-i*.61),64-i*3.94,10,.09]],.68)
   lock(0x547952,[[s*19,77,27,1.12],[s*22,78,26,.82],[s*24,81.37,23,.08]])
   // Top edge of each green frame. The bridge sits in front of the beak.
   lock(0x295441,[[s*.8,77.28,29,.44],[s*3,80.43,29.57,.83],[s*12,80.92,29.46,.74],[s*18.69,79.63,29.16,.63],[s*21,75.3,29,.18]])
   bind('Head','贴面')
   oval(0xad6428,s*3.98,64.54,.54,1.03,-s*.55,.26)
   line(0xa0562d,[[s*13.2,59.5,.09],[s*8.63,57.51,.45],[s*.04,57.24,.35]],.53)
   bind('Body','贴面')
   line(0xb44572,[[s*11.3,42.79,.09],[s*9,36,.4],[s*4,31,.07]])
  }
  bind('Body')
  lock(0x2b88c5,[[-1.71,41.27,15,.27],[0,39.41,15.57,1.82],[1,37.84,15.36,.06]],.63)
 },
 rabbit({bind,lock,line,bead,oval}){
  for(const s of sides){
   bind('Head')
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
  bind('Smile')
  for(const s of sides)bead(milk,1.94*s,40.86,21.49,1.79,2.33,1.11)
  bind('Head')
  bead(0xcad4d5,-.71,73.45,23,.97,.47,.25,.41)
  bind('Body','贴面')
  line(0xcb812b,[[-10.5,31.7,.04],[-3.7,29.53,.61],[4.71,29.53,.73],[12.81,32,.09]],.51)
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
   oval(0x453637,s*15.37,61.82,1.05,1.25,0,1.15)
   oval(milk,s*15.37-.33,62.32,.31,.37,0,1.24)
  }
  bind('Smile','贴面')
  line(0x743c25,[[-3.23,41.14,.09],[-2.14,40.49,.37],[.26,40.2,.4],[2.1,40.51,.38],[3.26,41.23,.08]],.61)
 },
 toad(t){
  const {bind,oval,line,bead,lock}=t
  crown(t,89.07,9.21,1.97)
  for(const s of sides){
   bind('Head','贴面')
   for(const [x,y,r] of [[19,70,1.2],[22.17,66,.87],[23.65,61.46,1.33],[20.98,54.76,.73]]){
    oval(0x877938,s*x,y,r,r*1.09,.14*s,.46)
    oval(0xb2a264,s*x-.09,y+.33,r*.91,r*.91,0,.58)
   }
   line(0x7f703c,[[s*3,70.65,.07],[s*6.83,68.84,.44],[s*10.43,69.63,.06]])
   line(0x5a4927,[[s*1.69,67.1,.08],[s*3.48,66.38,.41],[s*3.27,65.23,.1]])
   bind('Focus','眼睑')
   bead(0xa19359,s*6.79,82.3,17.79,6.96,4.28,5.29,.41*s)
   bind('Eyes','眼睑')
   bead(0x9d925b,s*6.96,82.67,16.89,6.58,4.54,5.34,s*.16)
   lock(0x473e25,[[s*.75,79.85,19,.07],[s*5.55,79.34,22.68,.37],[s*10.64,80.3,21.31,.28],[s*13.11,81.56,18.21,.08]],.74)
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
  bind('Head','贴面')
  bind('Head')
  lock(0xffca46,[[1.8,89.33,7,2.67],[4.7,94.33,8,3.81],[9.61,95.36,6,1.91],[12.04,97.61,4,.12]],.69)
  for(const s of sides){
   bind('Head','贴面')
   for(const [x,y] of [[6,58.08],[8.57,59.46],[9.7,57.24]])oval(ink,s*x,y,.34,.37,0,.62)
   for(let j=0;j<2;j++)line(ink,[[s*22,72.54-4*j,.11],[s*19.48,70.46-4*j,1.12],[s*14.11,68.51-4*j,.03]],.61)
   bind('Head')
   lock(milk,[[s*21,64,5,2.43],[s*26,61.45,6,3.08],[s*32.3,62.71,4,.15]],.7)
   bind('Body','贴面')
   line(0xd5c4a2,[[s*3,40,.04],[s*1.75,36,.38],[s*2,32,.09]])
  }
 },
 bull({bind,line}){
  for(const s of sides){
   bind('Head','贴面')
   line(0x242228,[[s*7.7,68.9,.13],[s*10.77,68,.61],[s*12,65.87,.09]],.49)
  }
  bind('Body','贴面')
  line(0xc69367,[[-15,44.7,.13],[-8,39.4,.47],[.48,34.6,.51],[9.91,27.7,.52],[16,23.66,.12]],.68)
 },
 boar({bind,line,lock,oval,patch,depth}){
  for(let j=-3;j<=3;j++){
   const x=j*2.17
   lock(0x191619,[[x,86.44,2,2.42],[x,92.77,6,2.55],[x+2.88,99.88-j*j*.48,3,.08]])
  }
  bind('Head','贴面')
  oval(0xd5a17c,0,61.26,7.38,3.44,0,.52)
  for(const s of sides){
   oval(0x281918,s*3.75,60.95,1.46,1.34,.07*s,1.05)
   line(0xf0b080,[[s*8,60,.08],[s*6.83,63.35,.42],[s*2.39,64.71,.12]],.55)
   // Small star-shaped cuts at the outer corners of the cheeks.
   for(const d of [-1,1]){
    line(0x704128,[[s*(18.39-d*2.91),61.53,.04],[s*18.39,64.62,.86],[s*(18.39+d*2.43),67.38,.04]],.41)
    line(0xd59569,[[s*(18.39-d*2.14),62.46,.04],[s*18.39,64.62,.56],[s*(18.39+d*1.81),66.74,.03]],.56)
   }
  }
  bind('Smile','贴面')
  line(0x381b1b,[[-14.46,55.36,.14],[-9,53.23,.51],[0,52,.55],[9.09,53.14,.46],[14.51,55.36,.14]],.53)
  // Each root follows the real muzzle. Only the tip projects forward.
  // A fixed depth left daylight behind the old tusks in profile.
  for(const s of sides){
   bind('Head','牙齿')
   patch(milk,12,10,(u,v)=>{
    const x=s*(10.45+v*2.06+3.21*(2*u-1)*(1-v)),y=53.39+5.08*v+.89*(u-.5)*(1-v)
    return [x,y,depth(x,y)+.45+v*.88+Math.sin(Math.PI*u)*(1-v)]
   })
  }
  bind('Body','贴面')
  for(const s of sides)line(0x745136,[[s*2.29,18.2,.04],[0,20.24,.46],[-s*2.14,22,.12]])
 },
 hippo({bind,lock,line,oval,patch}){
  // Blunt incisors instead of tapered tusks. Round the four vertical edges.
  const rounded=x=>Math.sign(x)*Math.abs(x)**.52
  for(const s of sides){
   patch(milk,20,10,(u,v)=>{
    const t=(v-.5)*Math.PI,a=u*2*Math.PI,r=rounded(Math.cos(t))
    return [s*10.38+2.47*r*rounded(Math.sin(a)),56.68+2.84*rounded(Math.sin(t)),21.84+2.84*r*rounded(Math.cos(a))]
   })
  }
  lock(0xb52d3a,[[25,87,-5,2.91],[31,88.81,-6,3.96],[36.35,87.1,-9,3.29],[40.6,82,-11,.14]],.57)
  lock(0x92273a,[[27,87,-6,2.11],[31,84,-7,2.96],[33.9,79,-9,.14]],.59)
  for(const s of sides){
   bind('Head','贴面')
   line(0x722436,[[s*.01,87.4,.39],[s*12,87.49,.6],[s*22,87.1,.09]],.64)
   line(0x86989b,[[s*4,71.8,.04],[s*8.31,71.36,.61],[s*10.09,68.89,.09]],.61)
   for(const [x,y,r] of [[20,69,.79],[21.91,70.21,1.05],[19.31,71.46,.67]])oval(0x8f9fa6,s*x,y,r,r*.86)
   oval(0xe0e8e0,s*14.7,67.11,2.3,.84,-.4*s,.37)
   bind('Body','贴面')
   line(0x9a2432,[[s*.1,32,.36],[s*11.2,32.31,.52],[s*22,32.44,.09]],.55)
  }
 },
 rhino({bind,lock,bead,line,patch}){
  lock(0xe8e6e0,[[0,68,29,2.81],[-.24,73.72,33,3.12],[-.32,80.96,34,1.69],[.16,86.75,32,.31]],.69)
  bind('Head','贴面')
  for(const s of sides){
   line(0x878385,[[s*4.56,73.42,.11],[s*7.11,73.67,.42],[s*9.72,72.3,.07]])
  }
  line(0x635453,[[14.41,64.16,.05],[17.61,69.56,.37],[20.23,75.31,.11]],.62)
  for(const y of [68.44,71])line(0x635453,[[14.51,y+1.31,.09],[17.77,y,.36],[20,y-1.51,.07]],.68)
  bind('Smile','唇线')
  line(0x44333b,[[-13.13,59.11,.11],[-8.34,60.51,.48],[0,61.05,.51],[8.34,60.51,.48],[13.13,59.11,.11]],.67)
  bind('Body','贴面')
  for(const s of sides)line(0xd57b10,[[s*17.2,48.23,.22],[s*14,42,.89],[s*10,35,.08]])
  bind('Body')
  // The rolled yellow hood wraps around the neck and rests on the back.
  bead(0xffc510,0,49.41,-14.78,22.37,10.03,12.52)
  lock(0xffcc17,[[-19,48,3,1.91],[-11.73,51.68,14.5,3.01],[0,51.78,19.22,3.23],[11.73,51.68,14.5,3.01],[19,48,3,1.91]])
  for(const s of sides){
   bind(s>0?'ArmR':'ArmL')
   bead(0xc7c6c5,23.83*s,45,2.41,9.14,8.61,8.54)
   bind(s>0?'ArmR':'ArmL','贴面')
   // The three blades are tangent to the outside of the shoulder.
   for(let j=0;j<3;j++)patch(0x767273,12,5,(u,v)=>{
    const a=(2*Math.PI/3)*j+u*1.61-.17
    const r=1.73+u*3.92+(1-u)*v*3.1
    const q=r*Math.cos(a),y=r*Math.sin(a),d=Math.sqrt(1-(r/8.55)**2)*9.25
    return [s*(23.83+.849*d-.528*q),45+y,2.41+.528*d+.849*q]
   })
  }
 },
 frog(t){
  const {bind,oval,bead,line,lock}=t
  crown(t,87.41,10.23,2.13)
  for(const s of sides){
   bind('Head')
   lock(0xeabb45,[[s*1.99,87.5,10.04,.34],[s*7.19,94,6,.69],[s*11.65,97.42,3.54,.37]])
   bead(0xffdb74,s*11.75,97.62,3.64,1.16)
   bind('Head','贴面')
   oval(0xf7bbca,18.76*s,63.29,4.13,2.43,.13*s,.44)
   oval(0xffd5dd,18.47*s,64.11,2.19,.92,.15*s,.58)
   for(const [x,y,r] of [[21.01,68,.74],[23.43,65.83,.67],[22.9,60.46,1.21],[20,59.76,.69],[25.6,62,.61]]){
    oval(0x91bcb2,x*s,y,r,r,.21*s,.52)
    oval(0xbfe6df,x*s,y+.32,r*.95,r*.93,.19*s,.64)
   }
   line(0x4d7f77,[[s*1.31,63.99,.12],[s*2.94,63.61,.46],[s*3.31,62.26,.12]],.51)
   bind('Focus','眼睑')
   bead(0xf2abc1,s*9,79.12,18.82,8.6,4.91,4.41,.38*s)
   lock(0x442a35,[[s*1.37,74.79,20.34,.11],[s*9.11,76.22,22.61,.52],[s*15.72,79.18,20.08,.48],[s*19,81.71,15.42,.07]],.82)
   bind('Eyes','眼睑')
   bead(0xf2b0c3,s*9,79.02,18.52,8.31,4.78,4.03,.21*s)
   lock(0x56323d,[[s*.84,75.64,20.46,.18],[s*8,76.25,22.56,.39],[s*15.77,78.48,20.43,.47],[s*18.84,80.26,16.54,.06]],.73)
   for(const n of [0,1])lock(0x312b30,[[s*(14.45+n),78.61-n,19.61,.31],[s*(17.57+n),80-n*1.41,18.4,.45],[s*(19+n*1.83),82-n*1.66,16.23,.05]],.6)
   bind('Smile')
   bead(0xe5667e,s*1.39,58.98,23.83,2.41,.85,.7,.14*s)
  }
  dress(t)
 }
}
