const wool=0xfffdf9,blue=0x247ec0,shadow=0xa7c9dc,gold=0xffc244,ivory=0xfff2cf
export const village={
 pleasant({bind,lock,bead,ring,line}){
  // The lock folds down from the crown, then flicks to the left.
  lock(wool,[[6,89,17,3.8],[7,85,23,6],[4.7,80,26,6.1],[-1,79,27,4.4],[-4,82,27,2.8],[-2,84,28,.08]],.78)
  lock(shadow,[[10.4,81,27,.08],[8,77,29,.46],[3.2,75,29.5,.39],[.2,76,29.1,.05]],.73)
  for(const s of [-1,1])lock(wool,[[s*24,67,12,3.7],[s*23.2,57,15,5],[s*21,50,15,5.51],[s*18.5,48.3,15.8,1.4]],.96)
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
   line(0x79432d,[[s*14,61,.04],[s*16,61.4,.39],[s*17.8,62.2,.03]])
   bind(s>0?'ArmR':'ArmL')
   lock(0x1356b6,[[s*23,35,3,1.7],[s*28,33,7,2.45],[s*30.7,29.1,7,1.85],[s*32,26.8,6,.1]],.46)
   lock(0x226bc9,[[s*24,35,3,1],[s*28,34,7,1.9],[s*33.2,31,7,.07]],.46)
   bind('Head')
  }
 },
 wolf({bind,line,lock}){
  bind('Head','贴面')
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
   line(0xeeffda,[[s*5,68,.1],[s*10,69.2,.61],[s*16,67.9,.13]],.43)
   oval(0x719353,s*10.48,58.89,1.48,1.64,0,.88)
   oval(0xeffad1,s*16.8,54,.79,.76,0,.42)
  }
  bind('Head')
  ring(0x676975,0,73,33.6,3.51,3.51,.4)
  bead(0xfff4ad,-1.17,73.85,34.89,.57,.4,.2,.35)
 },
 mei({bind,line,oval,bead,lock}){
  for(const s of [-1,1]){
   bind('Head')
   bind(s>0?'FootR':'FootL')
   for(const d of [-1,1])bead(0xff87ac,s*7.9+d*1.53,6.21,9,1.91,1.41,.89,.35*d)
   bead(0xffbdd3,s*7.9,6.15,9.84,1.23,1.17,.74)
   bind('Eyes','眉睫')
   for(let i=0;i<3;i++){
    const x=s*(13.43+i*1.65),y=60.1-.88*i
    line(0x392339,[[x,y,.47],[x+s*1.24,y+1.48,.36],[x+s*(1.7+i*.66),y+2.79,.04]],.76)
   }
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
  // A continuous tapered coil, tucked into the crown at its base.
  lock(wool,[[-11,84,11,4.4],[-5,85.3,15.5,4.82],[5,86,14,3.7],[7,88,9,3.16],[2,90,7,3.7],[-7,90,9,4.29],[-7.5,92,13,3.85],[0,94,13.1,3.43],[2,97,9,1.77],[-2,99.5,6,.06]],.84,46)
  lock(0xe2c799,[[-10,84,17,.05],[-6,82,17.8,.4],[.2,82.64,17,.42],[6,85,16,.04]],.67)
  lock(0xeacc9b,[[-10,89,16,.05],[-6,88.1,16.5,.46],[.5,88.9,15.4,.49],[4.5,90.4,13.7,.04]],.73)
  for(const s of [-1,1]){
   bind('Head','贴面')
   line(0xfe9e9e,[[s*13.1,54.29,.08],[s*15.58,54.37,1.22],[s*18.6,54.86,.08]],.41)
  }
  bind('Body','贴面')
  line(0xfff1b8,[[-12,24,.12],[-9,19,.69],[-4,16.8,.74],[1,16,.74],[9,18.8,.69],[12,23,.1]],.48)
  line(0xce821b,[[-10.5,20,.06],[-4,15.5,.39],[2,15,.41],[10.1,19.6,.07]],.44)
 },
 warm({bind,oval,line,bead,lock}){
  bind('Head','贴面')
  for(const s of [-1,1]){
   bind('Head')
   lock(wool,[[s*2,86,17,4.41],[s*4.1,81.83,22.4,4.9],[s*7.46,78.38,24.23,3.2],[s*11,76.01,24.56,.08]],.62)
   bind('Head','贴面')
   oval(0xff9e91,s*16.2,59.91,3.61,1.49,s*.13)
   line(0xffcec0,[[s*15.6,59.7,.1],[s*16.6,60.6,.35],[s*17.2,60.9,.1]],.5)
  }
  bind('Body')
  // Emboss the two halves of the heart clasp over the existing satchel.
  for(const s of [-1,1])bead(0xec4076,s*1.52,34.5,22.44,2.23,3.75,1.21,-.55*s)
  for(const s of [-1,1])bead(0xff92ae,-13.3+s*2.57,21.74,20.11,3.3,4.41,1.28,-s*.68)
  bead(0xffebee,-16.61,23.6,21.42,1.18,.62,.29,.41)
  bind('Body','贴面')
  line(0xffc1d2,[[-21,23,.09],[-18,19,.71],[-13,17.6,.75],[-8,20,.42],[-7,22,.05]],.55)
 },
 elder({bind,bead,lock,line}){
  for(const s of [-1,1]){
   bind('Head')
   lock(wool,[[s*.24,53.2,30.4,.8],[s*4.5,52.6,29.65,2.4],[s*8.5,49,29,3.17],[s*10.3,44.1,27,.18]],.61)
   bind('Head','贴面')
   line(shadow,[[s*6.5,42,.1],[s*7.5,37,.34],[s*6.7,33,.41],[s*4.9,30,.04]])
  }
  bind('Head')
  for(const s of [-1,1]){
   lock(wool,[[s*1.56,54.1,31.95,1.88],[s*5.94,52.34,31.65,3.45],[s*9.74,48.76,30.3,2.74],[s*12.9,44.28,28.43,.1]],.82)
   lock(wool,[[s*6.8,52.13,31.58,1.23],[s*7.1,49.8,31.38,1.65],[s*9,45.63,29.65,.07]],.64)
  }
  bind('Cane')
  bead(0xb97a49,-32.6,32.6,20.9,2.74,2.29,1.83,.17)
  bead(0xffd392,-33.45,33.41,22.51,1,.39,.26,.3)
 }
}
