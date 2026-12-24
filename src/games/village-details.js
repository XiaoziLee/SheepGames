const wool=0xfffdf9,blue=0x247ec0,shadow=0xa7c9dc,gold=0xffc244,ivory=0xfff2cf
export const village={
 pleasant({bind,lock,bead,ring,line}){
  // The lock folds down from the crown, then flicks to the left.
  lock(wool,[[9,89,17,4],[8,86,21,6.8],[4,81,24,6.3],[-3,78.6,25,4],[-8,80,25.7,.05]],.76)
  bind('Head','贴面')
  for(const s of [-1,1]){
   line(0xffaa87,[[s*14.9,54,.08],[s*16.4,54.8,.34],[s*17,55.3,.05]])
   line(0xb7d1de,[[s*20,82.6,.03],[s*22,81,.39],[s*24,81.6,.04]])
  }
  bind('Bell')
  ring(0xb66a21,0,33.61,18,5.23,5.23,.27)
  bead(ivory,-2.33,36.36,21.79,1.2,.49,.33,.61)
  bead(gold,-3.1,34.74,22.03,.31)
  bind('Body')
  for(const s of [-1,1])lock(blue,[[s*.7,38,15,1],[s*4.6,38.8,15.5,1.4],[s*11.3,41,11,.18]],.73)
 },
 strong({bind,line,lock}){
  // Short, parted fleece above the two thick brows. The two trailing
  // ends of the band stay on the arm even when the athlete raises a fist.
  for(const s of [-1,1]){
   lock(wool,[[s*4,88,17,4.6],[s*10,84,20,6.3],[s*15,81,19,5.6],[s*21,81,16,.05]],.8)
   bind('Head','贴面')
   line(0x582d1b,[[s*3.9,69,.04],[s*7,70.6,.67],[s*12,71.6,1.04],[s*16,72,.02]])
   line(0x79432d,[[s*14,61,.04],[s*16,61.4,.39],[s*17.8,62.2,.03]])
   bind(s>0?'ArmR':'ArmL')
   lock(0x1356b6,[[s*23,35,3,1.7],[s*27,34,4,2.45],[s*31,30.1,3,1.15],[s*32,29.2,2,.08]],.46)
   lock(0x226bc9,[[s*24,35,3,1],[s*27.6,36,3.8,1.9],[s*32.3,35.6,3,.07]],.46)
   bind('Head')
  }
 },
 wolf({bind,line,oval,lock}){
  bind('Head','贴面')
  // The cheek seam sits outside the moving mouth and follows the jowl.
  line(0x42303a,[[-20.6,60.5,.1],[-17,55,.6],[-13,51.5,.46],[-10.7,50,.07]])
  for(let i=0;i<3;i++){
   const x=-19.3+2.22*i,y=57.6-2.23*i
   line(0x372b34,[[x-1.05,y-1,.11],[x+.1,y,.37],[x+1.7,y+1.08,.09]])
  }
  oval(0xfff0e2,2.62,58.41,1.34,.47,.36,.32)
  for(const s of [-1,1])for(let j=0;j<3;j++){
   const x=s*(6.9-.7*j),y=91+2*j
   line(0x824632,[[x-1,y-.46,.1],[x,y,.39],[x+.9,y+.6,.09]])
  }
  bind('Body')
  lock(0xf6753c,[[4,35,10,2.5],[9,34,10,3.7],[13,31,7,2],[15,28,5,.06]],.48)
 },
 mech({bind,line,oval,ring,bead}){
  bind('Head','贴面')
  for(const s of [-1,1]){
   line(0xffdf94,[[s*5,68,.1],[s*10,69.2,.61],[s*16,67.9,.13]],.43)
   line(0x2c1824,[[s*4.6,58,.18],[s*10,59.5,1.06],[s*15.4,61.7,.22]],.47)
   oval(0xfff7bc,s*16.8,54,.79,.76,0,.42)
   line(0xa5b5e8,[[s*6,63,.08],[s*8.6,65,.64],[s*11,66.1,.09]],.5)
  }
  bind('Head')
  ring(0xf3ce74,0,73,33.6,3.51,3.51,.33)
  bead(0xfff4ad,-1.17,73.85,34.89,.57,.4,.2,.35)
 },
 mei({bind,line,oval,bead,lock}){
  for(const s of [-1,1]){
   bind('Head')
   const x=s*22.4
   // Pinched bow centre, with a contrasting folded edge on either side.
   bead(0xc63c71,x,87.6,21.9,3.5,4.31,2.08,-.16*s)
   bead(0xf689a8,x-.4,88.26,22.36,2.99,3.7,2,-.16*s)
   bind('Head','贴面')
   lock(0xc34b76,[[x,87.4,22.2,.09],[x+s*2,89.9,22.14,.47],[x+s*4,93,21.9,.04]])
   lock(0xc34b76,[[x,86.7,22.2,.08],[x+s*3,84.8,22.33,.39],[x+s*6.6,83,21.15,.08]])
   oval(0xff9d96,s*16.2,48.35,2.68,1.09,.11*s)
   bind('Head')
   lock(wool,[[s*4,75.7,17,2],[s*7,71.6,20,4.59],[s*11.3,69.3,21,3.28],[s*14,71.2,21,.05]],.86)
  }
 },
 lazy({bind,line,lock}){
  // Sweep back into the spiral instead of stacking another sphere above it.
  lock(wool,[[-9,86,9,6],[-10,91,13,7.16],[-4,94.2,13,5.29],[3,95,12,3.3],[7,98,10,.04]],.83)
  bind('Head','贴面')
  line(0xeddbbd,[[-9.5,85.5,.03],[-6,83.5,.56],[.2,84,.58],[3.5,86.6,.48],[2.3,89,.33],[-1,88.7,.02]])
  bind('Body','贴面')
  line(0xfff1b8,[[-12,24,.12],[-9,19,.69],[-4,16.8,.74],[1,16,.74],[9,18.8,.69],[12,23,.1]],.48)
  line(0xce821b,[[-10.5,20,.06],[-4,15.5,.39],[2,15,.41],[10.1,19.6,.07]],.44)
 },
 warm({bind,oval,line,bead}){
  bind('Head','贴面')
  for(const s of [-1,1]){
   oval(0xff9e91,s*17.2,59.91,2.85,1.25,s*.13)
   line(0xffcec0,[[s*15.6,59.7,.1],[s*16.6,60.6,.35],[s*17.2,60.9,.1]],.5)
  }
  bind('Body')
  // Emboss the two halves of the heart clasp over the existing satchel.
  for(const s of [-1,1])bead(0xec4076,s*1.52,34.5,22.44,2.23,3.75,1.21,-.55*s)
  bind('Body','贴面')
  line(0xffc1d2,[[-21,23,.09],[-18,19,.71],[-13,17.6,.75],[-8,20,.42],[-7,22,.05]],.55)
 },
 elder({bind,bead,lock,line}){
  for(const s of [-1,1]){
   bind('Head')
   lock(wool,[[s*3,74.7,29.7,.12],[s*7,76.1,28.4,1.95],[s*12.5,76,26,1.69],[s*17.3,74.8,23,.05]],.62)
   lock(wool,[[s*.24,53.2,30.4,.8],[s*4.5,52.6,29.65,2.4],[s*10.1,50,27.5,2.03],[s*14.3,50.7,24.5,.07]],.61)
   bind('Head','贴面')
   line(shadow,[[s*6.5,42,.1],[s*7.5,37,.34],[s*6.7,33,.41],[s*4.9,30,.04]])
  }
  bind('Cane')
  bead(0xb97a49,-32.6,32.6,20.9,2.74,2.29,1.83,.17)
  bead(0xffd392,-33.45,33.41,22.51,1,.39,.26,.3)
 }
}
