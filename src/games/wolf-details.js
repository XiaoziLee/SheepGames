const sides=[-1,1],cream=0xfffaf0,ink=0x291e28,grey=0x7a767c,honey=0xffce49

// Rim and tongue of the buckle share the belt joint. The surface varies
// substantially between the long coat and the shorter training vests.
function buckle({line,bind},color,y,w,h){
 bind('Body','贴面')
 line(color,[[0,y-h,.38],[-w+.4,y-h,.46],[-w,y,.46],[-w+.4,y+h,.46],[w-.4,y+h,.46],[w,y,.46],[w-.4,y-h,.46],[0,y-h,.38]],.63)
 line(color,[[-w,y,.43],[-.7,y,.32],[.6,y,.21]],.73)
}

export const pack={
 redwolf(t){
  const {bind,oval,line,lock,bead,ring}=t
  ring(0xe08822,0,86.25,11.36,2.82,2.22,.42)
  bead(0xb41437,0,86.24,11.6,2.53,2.04,.81)
  bead(0xffb6a4,-.97,87,12.31,.79,.38,.18,.42)
  for(const s of sides){
   // The three lashes belong to the open eye, so they vanish on a blink.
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
  line(0xbe1238,[[-4,45.63,.04],[-1,46.29,.68],[.3,46.14,.7],[1.73,46.5,.61],[4.6,45.73,.03]],.92)
  buckle(t,honey,25,2.85,1.93)
 },
 littlewolf({bind,lock,line,oval}){
  // A soft heart-shaped tuft with one low point and two higher lobes.
  for(const s of sides){
   bind('Head')
   lock(0xaaa5b3,[[s*12,88,9,3.41],[s*8.55,89.41,14.7,5.42],[s*5,86,18.72,6.29],[s*2.44,82.11,21.82,4.41],[s*.33,77.1,23.5,.29]],.82)
   lock(0x9994a4,[[s*12.62,88.34,11,2.51],[s*13.21,85,14.21,3.4],[s*9.92,81.42,19.72,.32]],.82)
   lock(0xc5bfcc,[[s*3.57,86.21,22.71,.1],[s*5.33,87.6,21.56,1.12],[s*6.36,88.11,20.21,.09]])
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
   lock(grey,[[s*18,66,4,4.04],[s*23,64.89,9.6,4.98],[s*27.95,61.5,8.51,2.67],[s*32.91,60.7,6,.12]],.88)
   lock(grey,[[s*20,63,4,3.77],[s*24.11,59.41,9.73,3.43],[s*29.82,56.37,7,.17]],.72)
   bind('Head','贴面')
   for(let i=0;i<3;i++)line(0x524c52,[[s*(19.47+i),80.44-i*.69,.06],[s*(20.55+i),79.28-i*.78,.24],[s*(20.77+i),78.36-i*.69,.07]],.42)
  }
  bind('Body','贴面')
  // Project the belly onto the torso to avoid an intersection between
  // two almost concentric ellipsoids during the breathing cycle.
  patch(0x9e9da0,40,24,(u,v)=>{
   const a=(u-.5)*Math.PI
   const x=16.91*Math.sin(a),y=27.68+18.43*(2*v-1)*Math.cos(a)
   return [x,y,depth(x,y)+.4]
  })
 },
 night({bind,lock,line}){
  const slate=0x85818a
  lock(slate,[[-13,86,10,3.8],[-6,91,17,5.8],[2,90,17,5.28],[5,85.7,20,4.6],[1.62,81.2,24,3.8],[-3.8,81,24,2.79],[-4.61,84.1,23,1.36],[-2.14,85.33,22,.14]],.79)
  for(const s of sides){
   bind('Head')
   lock(0x827f87,[[s*22,71,7,3.77],[s*26.63,62,10,4.6],[s*30.6,59,9.52,3.14],[s*34.1,61.64,6,1.94],[s*34,65,2.78,.17]],.7)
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
  ring(0xe29c21,23.24,87.23,.94,2.48,2.89,.58)
  bead(0xffedab,21.45,89.4,1.41,.75,.37,.21,.79)
  for(const s of sides){
   bind('Head')
   lock(ink,[[s*.54,57.17,22.08,.33],[s*5.96,56.36,22.12,1.46],[s*9.71,54.8,20,1.08],[s*13.4,51.76,16,.13]],.79)
   bind('Head','贴面')
   line(0x543e3d,[[s*9,63,.13],[s*13,62.79,.47],[s*17.14,64.7,.04]])
   bind('Body','贴面')
   line(0xb9afb3,[[s*.47,30,.09],[s*5.38,31,.47],[s*12,35.7,.06]])
  }
 },
 whitewolf(t){
  const {bind,line}=t
  bind('Head','贴面')
  line(0xfffaf1,[[-16.96,77.15,.09],[-14.5,76.51,1.74],[-11.78,74.75,1.42],[-9.81,73.66,.08]],.56)
  bind('Body','贴面')
  for(const s of sides)for(const y of [26.68,31.12,35.55])
   line(0x625967,[[s*1.46,y-.72,.08],[s*4.35,y-1.18,.61],[s*8.74,y+.54,.32],[s*9.18,y+1.18,.09]],.51)
  buckle(t,0xffce34,22.27,3.54,1.48)
 },
 wizard({bind,line,lock,bead,patch}){
  // A rounded turned-back lip with a scalloped opening. Both the lining
  // and the moon embroidery use the same dome as the exterior fabric.
  const hood=(x,v)=>{
   const f=x/27,a=Math.abs(f),bottom=69.73+2.43*Math.sin(f*Math.PI*1.52)**2-12.3*a**4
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
  lock(cream,Array.from({length:13},(_,i)=>{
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
  const {bind,lock,oval}=t
  for(const s of sides){
   bind('Head')
   lock(0x59555a,[[s*19.81,62,10,3.22],[s*26,59,10,3.36],[s*31,55,5,.1]],.74)
   bind('Body','贴面')
   for(const x of [7.5,12.4])oval(0xc9ccd5,s*x,20.92,.97,1.04,0,.63)
  }
  buckle(t,0x9396a2,20.77,3.64,2.02)
 },
 fork({bind,lock,ring,bead,line}){
  bind('Head','贴面')
  line(0x252338,[[-20.33,67.06,.1],[-19,61.74,.51],[-14.3,56.63,.61],[-9.11,56.84,.48],[-6.73,59.23,.08]],.36)
  bind('Body')
  lock(0x5b1723,[[-13,16,10,.39],[-7,23,16,.79],[1.39,27.21,18.42,.94],[8.61,34,15,.43]],.73)
  bead(0x302131,6.21,31,17.42,2.71,2.61,1.32)
  ring(0x643643,6.21,31,18.08,2.45,2.36,.29)
  for(const s of sides)lock(cream,[[5.13,31-s,18.69,.13],[6.21,31,18.93,.24],[7.24,31+s,18.7,.13]])
 }
}
