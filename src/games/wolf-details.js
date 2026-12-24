const sides=[-1,1],cream=0xfffaf0,ink=0x291e28,grey=0x7a767c,honey=0xffce49

// Rim and tongue of the buckle share the belt joint. The surface varies
// substantially between the long coat and the shorter training vests.
function buckle({line,bind},color,y,w,h){
 bind('Body','贴面')
 line(color,[[0,y-h,.38],[-w+.4,y-h,.46],[-w,y,.46],[-w+.4,y+h,.46],[w-.4,y+h,.46],[w,y,.46],[w-.4,y-h,.46],[0,y-h,.38]],.63)
 line(color,[[-w,y,.43],[-.7,y,.32],[.6,y,.21]],.73)
}

// Trace each diagonal from the upper cheek to the opposite brow. Keep
// the narrow notches on the face when the two eyelids alternate.
function cheekScar({bind,line},key){
 bind('Head','贴面')
 const width=key==='fork'?1.18:1
 const tone=key==='fork'?0xeab084:0xffbe87
 line(0x543c3d,[[-12.3,56.28,.06],[-6,59.44,1.54*width],[-.14,63.12,1.69*width],[6.04,69.75,1.29*width],[13.52,78.23,.05]],.38)
 line(tone,[[-12.21,56.28,.04],[-6,59.44,1.31*width],[-.14,63.12,1.52*width],[6.04,69.75,1.14*width],[13.43,78.14,.03]],.65)
 for(const [x,y] of [[-6.1,59.45],[-2.7,61.48],[1,64.44],[4.08,67.65],[7.76,71.63],[10.06,74.19]])
  line(tone,[[x-1.47,y+1.91,.04],[x,y,.85],[x+1.57,y-1.17,.06]],.85)
}

export const pack={
 redwolf(t){
  const {bind,oval,line,lock,bead,ring}=t
  ring(0xe08822,0,86.25,11.36,2.82,2.22,.42)
  bead(0xb41437,0,86.24,11.6,2.53,2.04,.81)
  bead(0xffb6a4,-.97,87,12.31,.79,.38,.18,.42)
  for(const s of sides){
   // The three lashes belong to the open eye, so they vanish on a blink.
   bind('Eyes','贴面')
   line(0x9b3bbb,[[s*4,63.8,.09],[s*7.39,66.52,.89],[s*11.71,67.27,1.12],[s*15.38,65.43,.62],[s*17.2,64.33,.02]],.76)
   bind('Eyes')
   for(let j=0;j<3;j++){
    const x=s*(14.6+j),y=67.12-j*1.33,z=20.34-j*.57
    lock(0x27121d,[[x,y,z,.59],[x+s*2,y+1.16,z-.47,.66],[x+s*(3.6+j*.47),y+3.4-j*.62,z-1.62,.05]])
   }
   bind('Body')
   for(let i=0;i<4;i++){
    const x=5.71+i*2.09,z=12.64-i*1.61
    lock(cream,[[s*(x-2),36,z-.51,1.37],[s*x,37.4,z,1.62],[s*(x+4.4),39.6-i*.48,z,.14]],.84)
   }
   lock(cream,[[s*11,40,3,1.7],[s*9,37.75,9,2.4],[s*6.3,36.67,11.84,2.62],[s*.12,36,12.62,2]],.77)
  }
  bind('Head','贴面')
  oval(ink,19.78,56.32,.86,.91)
  bind('Smile','贴面')
  line(0xbe1238,[[-6.21,46.66,.04],[-3,45.47,.41],[.3,45.14,.65],[3.73,45.55,.49],[6.4,47.08,.04]],.92)
  buckle(t,honey,25,2.85,1.93)
 },
 littlewolf({bind,lock,line,oval}){
  // A soft heart-shaped tuft with one low point and two higher lobes.
  for(const s of sides){
   bind('Head')
   lock(0xaaa5b3,[[s*12,88,9,3.41],[s*8.55,89.41,14.7,5.42],[s*5,86,18.72,6.29],[s*2.44,82.11,21.82,4.41],[s*.33,77.1,23.5,.29]],.82)
   lock(0x9994a4,[[s*12.62,88.34,11,2.51],[s*13.21,85,14.21,3.4],[s*9.92,81.42,19.72,.32]],.82)
   lock(0xc5bfcc,[[s*3.57,86.21,22.71,.1],[s*5.33,87.6,21.56,1.12],[s*6.36,88.11,20.21,.09]])
   lock(0xb5aebc,[[s*3,90,15,2.05],[s*6,86,21.08,2.81],[s*4.11,81.14,23.08,1.98],[s*2.72,79.54,23.81,.09]],.55)
   bind('Body','贴面')
   for(let i=0;i<3;i++){
    const x=s*(1.24+i*2.09)
    line(0xc2dcf9,[[x-.66,20.94,.14],[x,20.78,.25],[x+.66,20.7,.14]],.65)
   }
   bind('Head')
   lock(0x908e94,[[s*28,92,1,4.57],[s*34.9,90.39,4,5.37],[s*38.8,84,7.2,3.04],[s*37.66,80.17,9,.11]],.63)
   bind('Head','贴面')
   oval(0xf39093,s*19.11,55.87,3.19,1.31,.1*s)
   oval(0xffd9cd,s*19.36,56.24,.82,.39,.19*s,.48)
   bind('Body','贴面')
   oval(0xffdf82,s*7.7,24.16,1.17,1.11,0,.75)
   line(0x8ed1fc,[[s*7.74,19.4,.09],[s*6.55,14.69,.41],[s*3.29,12.82,.44],[0,12.35,.33]],.47)
  }
 },
 banana(t){
  const {bind,line,lock,patch,depth}=t
  for(const s of sides){
   bind('Head')
   // Short notches at the widest point of a continuous cheek.
   const fur=0x737275
   lock(fur,[[s*17,64,4,6.11],[s*22.8,63,6,5.15],[s*26.7,60.83,6.13,2.68],[s*28.41,59.75,5,.09]],1)
   lock(fur,[[s*19,61,4,4.23],[s*23.71,58.64,7,2.79],[s*26.83,57.16,5.84,.12]],.85)
  }
  bind('Body','贴面')
  // Project the belly onto the torso to avoid an intersection between
  // two almost concentric ellipsoids during the breathing cycle.
  patch(0x949396,40,24,(u,v)=>{
   const a=(u-.5)*Math.PI
   const x=15.55*Math.sin(a),y=27.68+18.91*(2*v-1)*Math.cos(a)
   return [x,y,depth(x,y)+.4]
  })
 },
 night({bind,lock,line}){
  const slate=0x85818a
  lock(slate,[[-13,86,10,3.8],[-6,91,17,5.8],[2,90,17,5.28],[5,85.7,20,4.6],[1.62,81.2,24,3.8],[-3.8,81,24,2.79],[-4.61,84.1,23,1.36],[-2.14,85.33,22,.14]],.79)
  for(const s of sides){
   bind('Head')
   lock(0x827f87,[[s*22,71,7,3.77],[s*29.23,62,12,5.1],[s*33.6,59,11.52,3.84],[s*37.1,61.64,10,2.18],[s*37,66,8.78,.17]],.7)
   lock(0x807d84,[[s*22.1,61.49,13.81,4.76],[s*27.61,55.12,14.72,3.86],[s*34.27,54.91,11.42,2.46],[s*38.22,58.11,9.38,.08]],.74)
   lock(0x77747a,[[s*21,59,12,3.79],[s*23.3,52.79,12.23,3.44],[s*27.43,49.26,10.31,2.09],[s*32.14,51.41,6.35,.05]],.63)
   bind('Body','贴面')
   line(0xe2ab70,[[s*15.39,38.7,.11],[s*10.75,37.51,2.56],[s*7.36,34.22,2.11],[s*4.07,29.13,.09]],.51)
   line(0x583427,[[s*8,24,.12],[s*11,23.7,.51],[s*14,24,.07]],.37)
  }
 },
 uncle({bind,line,oval}){
  bind('Head','贴面')
  for(const t of [-1,1]){
   line(0x574550,[[10+t*1.17,78.7,.09],[10.75+t*1.23,81,.31],[11.74+t*1.24,83.39,.07]])
   line(0x574550,[[8.7,82.14+t,.06],[11.29,81+t,.32],[13.87,79.78+t,.09]])
  }
  for(const s of sides){
   bind('Head','贴面')
   line(0x302832,[[s*6.43,61.18,.04],[s*9.36,56.11,.37],[s*14.43,53.58,.26],[s*17.47,53.15,.07]],1.02)
   for(let i=0;i<4;i++){
    const x=s*(8.81+i*1.94),y=58.84-i*1.66+i*i*.17
    line(0x291f2c,[[x-.44*s,y-.97,.06],[x,y,.25],[x+.61*s,y+1.03,.04]],1.24)
   }
   for(let i=0;i<3;i++){
    const x=s*(10.1+i*1.73),y=52+i*.62
    line(0x38333c,[[x-.34*s,y-.61,.06],[x,y,.18],[x+.6*s,y+1.02,.06]],.68)
   }
   bind('Body','贴面')
   for(const y of [26.42,31.17,36.1])line(0x90522f,[[s*15.46,y+1.76,.05],[s*11.82,y,1.21],[s*6.84,y-1.47,.09]],.42)
   line(0x6c401d,[[s*16.5,37,.07],[s*13.4,36,.65],[s*7,30,.05]])
   oval(0xe8b367,s*10.21,24.54,.89,.87,0,.49)
  }
 },
 boxwolf({bind,lock,line,ring,bead}){
  ring(0xffc42c,23.24,87.23,1.41,2.87,3.29,.76)
  bead(0xffedab,21.45,89.4,1.41,.75,.37,.21,.79)
  for(const s of sides){
   bind('Head')
   lock(ink,[[s*.54,57.17,22.08,.33],[s*5.96,56.36,22.12,1.46],[s*9.71,54.8,20,1.08],[s*13.4,51.76,16,.13]],.79)
   bind('Head','贴面')
   line(0x201721,[[s*.5,56.31,.16],[s*4.51,55.86,1.51],[s*9.12,54.62,1.64],[s*12.47,53.17,.13]],.88)
   for(let j=0;j<3;j++)line(0x786871,[[s*(2.86+j*1.21),56.83-.28*j,.1],[s*(3.17+j*1.21),55.17-.26*j,.19]],1.21)
   line(0x543e3d,[[s*9,63,.13],[s*13,62.79,.47],[s*17.14,64.7,.04]])
   bind('Body','贴面')
   line(0xb9afb3,[[s*.47,30,.09],[s*5.38,31,.47],[s*12,35.7,.06]])
  }
 },
 whitewolf(t){
  const {bind,line}=t
  bind('Head','贴面')
  line(0xfffef1,[[-16.96,77.15,.09],[-14.5,76.51,1.74],[-11.78,74.75,1.42],[-9.81,73.66,.08]],.56)
  bind('Body','贴面')
  for(const s of sides)for(const y of [26.68,31.12,35.55])
   line(0x625967,[[s*1.46,y-.72,.08],[s*4.35,y-1.18,.61],[s*8.74,y+.54,.32],[s*9.18,y+1.18,.09]],.51)
  buckle(t,0xffce34,22.27,3.54,1.48)
 },
 wizard({bind,line,lock,bead,patch}){
  // A rounded turned-back lip with a scalloped opening. Both the lining
  // and the moon embroidery use the same dome as the exterior fabric.
  const hood=(x,v)=>{
   const f=x/27,a=Math.abs(f),bottom=71.51+2.43*Math.sin(f*Math.PI*1.52)**2-12.3*a**4
   return [x,bottom+(97-13*f*f-bottom)*v,28.4-13.8*f*f-10.81*v*v]
  }
  patch(0x663765,54,19,(u,v)=>hood(54*u-27,v))
  patch(0x422242,54,8,(u,v)=>{
   const [x,y,z]=hood(54*u-27,0)
   return [x,y-1.64*Math.sin(v*Math.PI),z+1-6.6*v]
  })
  for(const s of sides){
   lock(0x623360,[[s*23,90,5,3],[s*26,82,14,6.61],[s*26,75,16,5.6],[s*25,66,16,5.71],[s*24,58,16,4.32],[s*22.06,53,16,.2]],.78)
   lock(0x663765,[[s*18,88,15,5.6],[s*17,94,13.62,5.27],[s*23.4,98.47,10,.26]],.82)
  }
  bind('Head','贴面')
  const moon=(x,t,w)=>{
   const [a,y,z]=hood(x,t)
   return [a,y,z+1.21,w]
  }
  lock(0xfff5f0,Array.from({length:13},(_,i)=>{
   const f=(i-6)/6
   return moon(f*13.83,.512+.28*f*f,1.04-.34*f*f)
  }))
  for(const s of sides){
   for(const [a,t,w,h] of [[4.53,.69,2.91,1.59],[9.13,.793,1.91,1.14]]){
    const [x,y,z]=moon(s*a,t)
    bead(cream,x,y,z,w,h,.69,.17*s)
   }
  }
  bead(cream,...moon(0,.856).slice(0,3),4.31,1.19,.74)
  for(const s of sides){
   bind('Body')
   lock(0x4b294e,[[s*13.6,35,3,2.3],[s*10.3,33.7,9,2.42],[s*3.93,31.06,14,2.67],[0,30,14,2.65]],.83)
   bind('Body','贴面')
   line(0x412448,[[s*1,26,.05],[s*5.77,17.41,.62],[s*7.31,12.8,.12]])
  }
 },
 knives(t){
  const {bind,lock,oval,line}=t
  cheekScar(t,'knives')
  for(const s of sides){
   bind('Head')
   lock(0x59555a,[[s*19.81,62,10,3.22],[s*26,59,10,3.36],[s*31,55,5,.1]],.74)
   bind('Body','贴面')
   // The crossed red vest sits behind the studded belt.
   line(0x9d1d39,[[s*8.02,37.27,1.67],[s*8.47,33.22,3.23],[s*8.74,28.26,3.41],[s*8.07,23.91,2.27]],.71)
   line(0xb2213c,[[s*7.98,37.65,1.43],[s*6.12,33.03,3.54],[s*3.66,29.95,3.67],[s*.21,25.68,2.02]],.86)
   for(const x of [7.5,12.4])oval(0xc9ccd5,s*x,20.92,.97,1.04,0,.63)
  }
  buckle(t,0x9396a2,20.77,3.64,2.02)
 },
 fork(t){
  const {bind,lock,ring,bead,line}=t
  cheekScar(t,'fork')
  bind('Head','贴面')
  line(0x252338,[[-20.33,67.06,.1],[-19,61.74,.51],[-14.3,56.63,.61],[-9.11,56.84,.48],[-6.73,59.23,.08]],.36)
  bind('Body')
  lock(0x5b1723,[[-13,16,10,.39],[-7,23,16,.79],[1.39,27.21,18.42,.94],[8.61,34,15,.43]],.73)
  bead(0x302131,6.21,31,17.42,2.71,2.61,1.32)
  ring(0x643643,6.21,31,18.08,2.45,2.36,.29)
  for(const s of sides)lock(cream,[[5.13,31-s,18.69,.13],[6.21,31,18.93,.24],[7.24,31+s,18.7,.13]])
 }
}
