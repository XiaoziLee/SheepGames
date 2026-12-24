const snow=0xfffef9,blueGrey=0xb3ccd7,honey=0xffce5e,sun=0xffeb9d
const sides=[-1,1]

// Narrow bezel and a small bevel on the inset. Leave the tines exposed.
function jewel({bead,ring},y,z,r){
 ring(0xb9672a,0,y,z,r*1.12,r,.34)
 bead(0xc82445,0,y,z+.14,r,r*.94,.69)
 bead(0xff88a3,-r*.35,y+r*.37,z+.72,r*.37,r*.2,.18,.48)
}

function ramRidges({bind,line},x,y,r,color,count,turn){
 bind('Head','贴面')
 for(const s of sides)for(let j=0;j<count;j++){
  const a=turn+j*.37,b=Math.cos(a),c=Math.sin(a)
  const point=(d,t,w)=>[s*(x+d*Math.cos(a+t)),y+d*Math.sin(a+t),w]
  line(color,[point(r-4,-.13,.04),[s*(x+r*b),y+r*c,.67],point(r+4.5,.08,.04)],.41)
 }
}

export const teams={
 swimmer({bind,oval,line,lock,ring}){
  bind('Head','贴面')
  for(const s of sides){
   const x=10.3*s
   // Lower reflections on the two blue lenses follow the curved glass.
   line(0x8ae8ff,[[x-4,73,.05],[x-1.8,71.7,.39],[x+.9,71.6,.63],[x+4.1,73.4,.04]],.35)
   oval(0xe9fdff,x+3.6,74.75,.84,.48,.74,.42)
   for(const [dx,y,r] of [[14.3,47.5,.42],[16.3,48.2,.53],[17.1,46.3,.38]])
    oval(0xae734c,s*dx,y,r,r*.85)
  }
  bind('Smile')
  lock(0x99d158,[[-12.7,42.3,21.54,.14],[-15,43.8,21.71,.66],[-16.5,45.6,21.5,.03]],.56)
  bind('Body')
  ring(0xf2ac30,0,25.74,17.47,4.51,4.52,.29)
  lock(sun,[[-3.6,26.53,17.9,.05],[-2.9,28.2,18,.39],[-1.38,29,17.9,.08]])
 },
 prince(t){
  const {bind,lock,line}=t
  // Long diagonal fringe clears the eye on the lower side of the part.
  lock(snow,[[12,75,14,4],[6,72,21,6],[-2,68,24,5.2],[-11,65,23.7,2.1],[-16,66,21,.16]],.72)
  jewel(t,89,19,1.86)
  bind('Head','贴面')
  line(blueGrey,[[-14,65.7,.08],[-12.2,64,.32],[-9.6,64.4,.02]])
  bind('Body','贴面')
  for(const s of sides)line(0xef9a19,[[s*10,33.7,.14],[s*7,32,.54],[s*2,30.4,.1]])
  line(0xffed9c,[[-2.3,26,.08],[0,25.45,.49],[2.4,26,.05]],.5)
 },
 princess(t){
  const {bind,lock,line,oval}=t
  jewel(t,86.7,19.92,2.03)
  for(const s of sides){
   bind('Head')
   lock(snow,[[s*20,64,12,5],[s*24,56,16,4.9],[s*23.2,50,17.1,3.8],[s*19.2,48,18.3,2.47],[s*18.7,51.4,18.52,1.41],[s*21,52.5,18.7,.08]],.81)
   bind('Head','贴面')
   oval(0xea8b86,s*13.5,44.5,2.51,.98,s*.19)
   line(0xffcdba,[[s*12.2,44.3,.04],[s*13.6,44.9,.31],[s*14.8,45.1,.04]],.44)
   bind('Body','贴面')
   line(0xd6b7fc,[[s*2,24,.06],[s*4,20,.33],[s*7.3,16.1,.12]])
  }
 },
 xiaodao({bind,lock,oval,line}){
  lock(snow,[[-7,78,11,4],[.8,82,14,6.8],[6.2,88,9,4.4],[5.7,93,6,1.89],[3.5,96,2,.06]],.78)
  bind('Head','贴面')
  // Three separate threads twisted through the brow band.
  const colors=[0xdb3946,0x338856,0x33509c]
  for(let i=-4;i<5;i++){
   const x=4.06*i
   line(colors[(i+4)%3],[[x-2.44,66,.14],[x,67.19,1.45],[x+2.4,68.45,.1]],.42)
  }
  bind('Body','贴面')
  for(const x of [-9,-6,-3,0,3,6,9])oval(0xe0bad8,x-.5,26.7+x*x*.043,.57,.33,.39,.56)
 },
 daoyang({bind,lock,line,bead}){
  for(const s of sides){
   lock(snow,[[s*.56,46.61,23,.92],[s*4.7,45.7,24,2.82],[s*10,43,22,2.77],[s*16,40.1,17,1.87],[s*18.6,37,14,.08]],.8)
   lock(snow,[[s*5,43,20,2.21],[s*6,39,17.1,2.47],[s*7,33,17,2.36],[s*4,28,16,.17]],.87)
  }
  bead(honey,0,96.33,5.31,1.67,1.72,1.12)
  bind('Head','贴面')
  line(0x86472d,[[8,47,.05],[12,49.8,.61],[15.6,52,.08]],.36)
  line(0x86472d,[[11,53.5,.1],[12.2,49.5,.56],[14.6,46,.03]],.38)
  line(0xfff4c6,[[-13,71,.12],[-3,70.72,.29],[7,70.8,.33],[15,71.1,.13]])
 },
 coach({bind,lock,ring,line,bead}){
  for(const s of sides){
   lock(0x341f25,[[.5*s,44.5,23.8,.26],[s*5,43.2,23.7,1.29],[s*10,43.7,22,1.05],[s*11.1,46.6,21.84,.82],[s*9.5,48,22,.6],[s*8.1,46.75,22,.08]],.71)
   bind('Body','贴面')
   line(0x703249,[[s*7,34.4,.13],[s*4.8,32,.55],[s*1,28.36,.31]])
   bind('Head')
  }
  lock(snow,[[-4,82,4,3.5],[0,89,5,4.41],[3,94,5,2.3],[8.5,97,3,.06]])
  bind('Body')
  ring(0x134e7b,0,25.55,14.7,1.58,1.81,.34)
  bead(0x99e6fc,-.38,26.5,15.23,.76,.37,.18,.72)
 },
 ben({lock,bind,line}){
  for(const [x,y,w] of [[-14,69,3.85],[-7.2,71.2,4.5],[1,67.24,5.33],[9,70.61,4.76],[15.3,68.3,3.8]]){
   const z=23-Math.abs(x)*.21
   lock(snow,[[x-4,81,z-7,w*.7],[x-2,76.5,z-1.13,w],[x,y+2,z,w*.48],[x+1.3,y,z+.23,.05]],.77)
  }
  bind('Head','贴面')
  for(const s of sides)line(0x482f30,[[s*4.1,62,.09],[s*9.4,64.9,.9],[s*16,65.8,.08]],.33)
  bind('Body')
  lock(0xc3343b,[[-5,36,9,2],[-12,36,10,3.1],[-17,35,6,3],[-22,31,1,.16]],.55)
 },
 huyou({lock,bind,line}){
  for(const s of sides){
   bind('Head')
   lock(snow,[[s*3.5,75,20,4.5],[s*7,68,25,7.1],[s*12,59,25,5.5],[s*17,53,21,3.7],[s*22,51.4,17,.12]],.7)
   lock(snow,[[s*12.8,39.87,20.4,1.6],[s*13.4,36.2,20,2.93],[s*10.86,32.6,19,.13]],.7)
   lock(0x2086a6,[[s*10.1,40,20,.41],[s*12.32,39.5,21,1.09],[s*14.55,39.9,20,.49]])
   bind('Head','贴面')
   line(blueGrey,[[s*2,64,.06],[s*1.8,59,.43],[s*5,53,.05]],.33)
  }
 },
 blackgoat({bind,line,bead,depth,lock}){
  // Brow slits hug the wooden visor, preserving the eyes below its edge.
  for(const s of sides){
   bind('Head')
   for(const x of [7.8,16.8,24.3]){
    const z=depth(s*x,65.4)
    bead(0xc08d55,s*x,65.4,z,1.04,1.04,.66)
    bead(sun,s*x-.29,65.72,z+.59,.21)
   }
   bind('Head','贴面')
   line(0x392a27,[[s*5,80.1,.13],[s*10.3,82.7,.79],[s*15.6,84.1,.08]],.34)
   line(0xffd27d,[[s*6.3,62.4,.06],[s*11,62.54,.34],[s*23,62.7,.04]],.53)
   bind('Body')
   lock(0xb87b26,[[s*1.4,24.6,18.4,.41],[s*7,24.63,17.86,.52],[s*17.5,24.5,12,.22]])
  }
 },
 ramchief(t){
  const {bind,lock,line}=t
  ramRidges(t,29.5,80.4,10.02,0x573b2c,5,.12)
  for(const s of sides){
   bind('Head')
   lock(snow,[[s*1.5,70.36,22.52,.2],[s*7,72.47,23.04,2.73],[s*13,72.19,21.36,2.35],[s*18.8,69.8,17.22,.14]],.73)
   lock(snow,[[s*.1,51,25,.27],[s*5,50.72,24.76,2.67],[s*10.8,48.6,23,1.47],[s*14.6,48.1,21,.11]],.73)
   bind('Body','贴面')
   line(0x838bbe,[[s*10.6,37,.16],[s*6.6,29,.48],[s*6.7,19.81,.19]])
  }
 },
 ramplayer(t){
  const {bind,lock,line}=t
  ramRidges(t,29.3,77,12.45,0x633923,6,-.46)
  for(const s of sides){
   bind('Head')
   lock(snow,[[s*2,84,13,4],[s*6.7,80.5,20,6],[s*12,74,20,3.24],[s*14,69,19,.16]],.78)
   bind('Body','贴面')
   line(0x5eba79,[[s*2,37,.08],[s*8.7,38.72,.61],[s*15.68,42.17,.09]],.47)
  }
 },
 mechlead(t){
  const {bind,line,oval,ring}=t
  jewel(t,73,30.6,2.61)
  for(const s of sides){
   const x=11.58*s
   bind('Head')
   ring(0x8f282c,x,61,27.5,9.23,9.24,.28)
   bind('Head','贴面')
   line(0xffd8dc,[[x-6.4,62,.16],[x-4.7,65.4,.62],[x-1.9,67.8,.82],[x+1,68.4,.06]],.38)
   line(0x941735,[[x-6,57.9,.03],[x,57,.64],[x+7,59.6,.07]],.3)
   oval(sun,x+5.1,57.36,.82,.43,.7,.46)
  }
 },
 flower({bead,bind,lock,oval}){
  for(const s of sides){
   bind('Head')
   const x=24.04*s,y=87.5
   for(let k=0;k<7;k++){
    const a=k*Math.PI*2/7
    bead(0xffcade,x+4.27*Math.sin(a),y+4.27*Math.cos(a),16.35,1.21,2.12,.72,-a)
   }
   bead(sun,x-.73,y+1.24,19.31,1.46,.69,.56,.27)
   bind('Head','贴面')
   oval(0xf19b92,s*16.5,54.12,3,1.11,.15*s)
  }
  bind('Body')
  lock(0xd9628b,[[-14.2,22,14,.15],[-12.85,19.5,15,.43],[-9,18,15.6,.52],[-5,20,15,.08]])
  bead(honey,-9.39,19.26,15.91,.91,.84,.36)
 },
 angel({bind,lock,bead}){
  for(const s of sides){
   bind('Head')
   lock(snow,[[.2*s,47.1,24.28,.52],[s*5,46,23.71,2.88],[s*8,44.66,22,1.83],[s*12.1,46.2,20,.11]],.7)
   bind('Body')
   // Layer the feathers towards the back so they turn with the torso.
   for(let j=0;j<3;j++)lock(j===1?0xe6f3fa:snow,[[s*14,34,-9,3],[s*(22+j),33+j*2,-10,3.25],[s*(31+3*j),31+j*6.3,-11,.13]],.64)
  }
  bead(sun,-.81,24.5,16.89,1.22,.41,.28,.63)
  bind('Head')
  lock(sun,[[-8,98.88,13.74,.04],[0,99.26,15.12,.39],[7,99,14.31,.07]])
 },
 plane({lock,bead,line,bind}){
  for(const s of sides){
   lock(0xffb72e,[[s*.91,98.9,2,1.02],[s*8.6,98.74,2.5,1.02],[s*14.4,98.63,2,1.14],[s*17,98.7,1.9,.09]],1)
   bind('Body','贴面')
   line(0xff7972,[[s*10,34.6,.05],[s*5,31,.48],[s*.9,30,.05]],.4)
   bind('Head')
  }
  bead(0xd86b24,0,98.21,3.84,1.84,1.42,1.11)
  bind('Head','贴面')
  line(0x809bd2,[[-12,85.29,.05],[-7,84.72,.41],[0,84.69,.4],[9,85.65,.11]],.52)
 },
 slim({lock,bind,line,oval}){
  bind('Head','贴面')
  line(0x236437,[[-4,98,.12],[-4,92.6,.44],[-2.7,86.9,.57],[-3.6,84.8,.06]],.46)
  oval(0xa2ce84,4.6,91.6,2.6,.74,.79,.45)
  bind('Head')
  lock(snow,[[-4,80,18,2],[-8,78.96,21,3.1],[-9.7,74.1,20,1.83],[-9,71.02,21,.06]],.82)
  bind('Body')
  lock(0x498749,[[2,36,10,1.52],[8,36.41,10,2.62],[12,32,8,2.61],[14.2,26,5,.09]],.47)
 },
 dadi({lock,bead,bind,line}){
  for(const s of sides){
   bind('Head')
   lock(snow,[[s*22,60,7,3],[s*25.94,52,5,4.24],[s*26,46,4,2.13],[s*29,41,2,.15]],.94)
   bead(0xe06b8f,s*27,45.87,2.3,3.42,1.29,2.54,.18*s)
   bind('Head','贴面')
   line(0xc5cfd8,[[s*10,84,.07],[s*10.77,79,.48],[s*11,74.3,.06]])
  }
  bind('Head')
  bead(0xffceda,-19.73,86.17,25.94,1.46,.81,.45,.95)
  lock(0xdb4374,[[-21.6,82,24.6,.19],[-18,79.77,25.24,.53],[-13.76,83.54,24.82,.06]])
 },
 suo({lock,bind,line,ring,bead}){
  for(const s of sides){
   bind('Head')
   lock(snow,[[s*9,81,14,3.42],[s*13,78,19,4.91],[s*19,74.77,17,3.87],[s*22,76.6,12,.13]],.83)
   bind('Body','贴面')
   line(0x692f4b,[[s*11,39.1,.07],[s*7.6,34.6,.79],[s*.48,30.72,.13]],.46)
   line(0xff8991,[[s*16,16,.12],[s*7.11,14.5,.64],[s*.07,14.1,.53]])
  }
  bind('Body')
  ring(honey,0,24.49,20.39,3.43,3.37,.46)
  bead(sun,-1.2,25.63,21.12,.83,.44,.2,.46)
 },
 ying(t){
  const {bind,lock,line}=t
  ramRidges(t,28.14,80.74,10.9,0x775037,4,.36)
  for(const s of sides){
   bind('Head')
   lock(snow,[[s*.36,52.48,25.48,.16],[s*5,51.4,25.11,2.52],[s*11,50,24,2.39],[s*14.62,51.88,22,.08]],.57)
   lock(snow,[[s*3,50.47,23.49,1.12],[s*6,48.24,23,1.9],[s*9.2,46,22.5,.07]],.69)
   bind('Body','贴面')
   line(0xa27b52,[[s*8,36.43,.06],[s*7.3,32,.49],[s*10.36,27,.11]])
  }
 }
}
