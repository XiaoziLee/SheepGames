// The two eye sockets project past the forehead. Fit white, iris, eyelid
// and lashes to the same curved surface, including the half-closed pose.
const sides=[-1,1],ink=0x241a22
const span=x=>Math.sqrt(Math.max(0,1-x*x))

export function raisedEyes({bind,patch,bead,lock},princess){
 const [cx,cy,w,h]=princess?[9.33,75.54,8.85,8.77]:[6.88,79.73,6.61,8.07]
 const rim=princess?0xbce9de:0xa39859
 for(const s of sides){
  bind('Head','眼缘')
  bead(rim,s*cx,cy+.49,10.51,w+2.03,h+2.42,11.93)
  bead(rim,s*cx,cy-.46,16.72,w+1.12,h+1.36,7.28)
  // Local coordinates are relative to the white of this eye.
  function lens(x,y,d){
   const z=20.22-.58*s*x-2.73*y+5.22*span(Math.hypot(x,y))
   return [s*cx+x*w,cy+y*h,z+d]
  }
  function disk(type,color,dx,dy,r,d){
   bind('Eyes',type)
   patch(color,22,14,(u,v)=>{
    const t=Math.sin((u-.5)*Math.PI)
    return lens(dx+r*t,dy+r*span(t)*(2*v-1),d)
   })
  }
  for(const bone of ['Eyes','Focus','Blink']){
   const sharp=bone==='Focus',blink=bone==='Blink'
   const lid=sharp?x=>span(x)*(.077+.38*s*x):blink?x=>-.24*span(x):x=>span(x)*(princess?.73+.19*s*x:1)
   function field(type,color,lo,hi,d,rows){
    bind(bone,type)
    patch(color,32,rows,(u,v)=>{
     const x=Math.sin((u-.5)*Math.PI)
     return lens(x,lo(x)*(1-v)+hi(x)*v,d)
    })
   }
   if(!blink)field('眼白',0xfffdf9,x=>-span(x),lid,.06,21)
   if(sharp||blink||princess){
    field('眼睑',princess?0xf3b1c4:rim,blink?x=>-span(x):lid,span,.13,17)
    field('眼线',ink,x=>lid(x)-.045*span(x),x=>lid(x)+.038*span(x),.31,3)
   }
   if(princess){
    bind(bone,'眼线')
    for(let j=0;j<2;j++){
     const k=.76+.11*j,x=s*k,y=lid(x)
     const [X,Y,Z]=lens(x,y,.28)
     lock(ink,[[X,Y,Z,.38],[X+2.23*s,Y+.61,Z-1,.52],[X+s*(3.85+j),Y+3.21-.61*j,Z-3,.09]],.67)
    }
    bind(bone,'眉睫')
    const lift=sharp?-1.7:0
    lock(ink,[[s*4.76,85.05+lift,15,.07],[s*9.32,87.21+lift*.51,14,.38],[s*14.2,86.76,13.09,.32],[s*17.1,85.13,12,.06]],.75)
   }
   if(sharp){
    bind('Focus','瞳孔')
    patch(ink,16,9,(u,v)=>{
     const t=Math.sin((u-.5)*Math.PI)
     return lens(-s*.13+.235*t,-.32+.24*span(t)*(2*v-1),.36)
    })
   }
  }
  if(princess){
   disk('瞳孔',0x211a25,-s*.08,-.11,.624,.37)
   for(const [x,y,r] of [[-.21,.17,.208],[.248,-.026,.133],[-.167,-.36,.116]])
    disk('眼神光 · 雪白',0xfffefe,x-.08*s,y,r,.59)
  }else{
   disk('瞳孔',0x1b151a,-s*.21,-.21,.247,.35)
   disk('眼神光 · 雪白',0xfffef9,-s*.21-.08,-.11,.057,.57)
  }
 }
}

export function tiara({bind,bead,patch,lock},princess){
 const gold=princess?0xffdd63:0xf7cd47,shade=princess?0xd4932f:0x9e6227
 bind('Head','王冠')
 const base=princess?82:84
 const band=(u,v,extra=0)=>{
  const a=u*Math.PI*2,r=10.23+.9*v+extra
  return [r*Math.sin(a),base+v*5.16,1.5+.92*r*Math.cos(a)]
 }
 patch(gold,48,4,(u,v)=>band(u,v))
 for(const y of [.42,1.71,3.28])patch(shade,48,2,(u,v)=>band(u,v*.06+y/5.16,.14))
 if(princess){
  for(const i of [-2,-1,0,1,2]){
   const x=i*4.67,top=98.96-.77*i*i,z=10.79-1.94*i*i
   lock(gold,[[x*.94,85,z,2.52],[x,89,z+.46,1.78],[x*1.29,top,z+1.65,.52]],.63)
   bead(0xffe361,x*1.29,top,z+1.65,1.04)
  }
  return
 }
 for(const i of [-1,0,1]){
  const tip=100-3.45*i*i
  const mid=v=>i*(6.32+v*4.51)
  const at=(v,x=0)=>[mid(v)+x,86+(tip-86)*v,8.7-i*i*1.61-v*3.21]
  patch(gold,18,11,(u,v)=>{
   const [x,y,z]=at(v),a=u*2*Math.PI,r=4.52*(1-v)+.08
   return [x+r*Math.sin(a),y,z+r*.44*Math.cos(a)]
  })
  for(const d of [-1,1])for(const v of [.24,.46,.67]){
   const vein=(t,x)=>{const [X,Y,Z]=at(t,x);return [X,Y,Z+2.11*(1-t),.13]}
   lock(shade,[vein(v,0),vein(v+.055,d*.91*(1-v)),vein(v+.12,d*2.74*(1-v))],.87)
  }
 }
 bead(0x9d5528,0,87.54,11.77,2.38,2.62,.82)
 bead(0xc32930,0,87.54,12.39,2.11,2.31,.97)
 bead(0xffe0b7,-.71,88.29,13.27,.53,.6,.14)
}
