import {BufferAttribute} from 'three'

// These curves sit on the supplied face. Each expression stays attached
// to its own GLB pose joint, so blink, gaze, effort and breath can alternate.
const gaze={
 // half-spacing, eye line, white radii, pupil radius, gaze x/y, upper lid, inclination
 swimmer:[9.8,59.4,6.9,5.83,1.98,1.24,1.12,.34,.16],
 coach:[11.49,55.49,5.02,4.21,1.06,0,-1.39,.041,.46],
 ramchief:[8.44,60.8,4.43,4.74,1.94,-.2,.1],
 flower:[10.62,60.35,7.6,8.03,5.57,.13,-.09],
 angel:[8.24,57,6.24,6.44,2.14,-1.2,-.8],
 plane:[10.25,56.22,5.88,6.28,1.38,-2.31,.72],
 slim:[9.72,59.6,6.14,6.87,1.87,.28,.34],
 dadi:[10.71,60.71,7.06,7.16,2.2,.09,.16],
 night:[10.97,66.02,6.63,5.5,2.66,0,.08,.37,1.37],
 uncle:[10.57,68,6.99,5.21,2.19,-.25,-.17,.19,1.58],
 boxwolf:[10.49,67.64,6.51,5.74,2.73,0,-.11,.37,2.52],
 whitewolf:[11,67.86,6.18,6.57,2.68,0,-1.01],
 bull:[10.55,75.38,6.39,4.86,2.1,.4,.08,.22,1.86],
 boar:[9.69,73.27,5.16,1.63,.91,0,-.07,1,0],
 tiger:[10.52,74,6.43,6.69,3.74,.14,.18],
 rabbit:[11.2,64.57,5.52,5.31,2.29,.17,-.3,.18,2.1]
}
const closed=new Set(['daoyang','banana','suo','ying','hippo','blackgoat','wizard'])
const mouths=new Set(['swimmer','princess','daoyang','coach','ramchief','mechlead','flower','angel','plane','slim','dadi','littlewolf','banana','night','uncle','boxwolf','whitewolf','wizard','knives','fork','rabbit','egg','hippo','boar','toad','rhino','suo','ying','frog'])
const sides=[-1,1],ink=0x261b24,fur=0x513529,snow=0xfffdfa
const squint=new Set(['wizard','banana','hippo','blackgoat'])
// Closed, clenched and panting mouths are sized to each muzzle. The last
// value controls the depth of the exposed tooth line.
const exertion={
 swimmer:[44.95,6.1,2.46,.64],coach:[39.12,4.43,1.83,.21],
 ramchief:[45.63,5.34,1.9,1.03],plane:[42.72,3.42,1.88,.25],
 littlewolf:[50.83,7.77,3.26,1.28],banana:[51.15,10.21,2.48,.18],
 night:[52.55,4.29,2.65,.8],uncle:[51.78,5.82,1.89,.71],
 boxwolf:[52.06,9.24,3.57,3.88],whitewolf:[52.81,8.86,2.92,1.32],
 wizard:[51.93,10.71,2.71,.82],fork:[51.48,7.47,2.25,.92],
 knives:[51.81,4.54,2.54,.28],rabbit:[43.01,8.84,1.56,.19],
 egg:[36.98,4.08,3.55,0],blackgoat:[51.79,9.44,2.14,1.4],toad:[57.28,15.24,3.74,3.74],frog:[55.76,8.24,3.42,.1],
 redwolf:[45.93,3.82,1.33,.06],slim:[46.63,4.03,2.83,.11]
}

// Source GLBs group parts by paint. Filter by rigid joint, preserving the
// vertex correspondence used by the baked occlusion channel on shared parts.
export function prepare(model,key,height){
 const meshes=[]
 model.traverse(o=>{if(o.isSkinnedMesh)meshes.push(o)})
 for(const o of meshes){
  const g=o.geometry,n=o.material.name,bones=o.skeleton.bones.map(b=>b.name)
  const j=g.attributes.skinIndex
  const keep=b=>{
   if((key==='frog'||key==='toad'||key==='rhino')&&/^(Eyes|Focus|Blink)$/.test(b))return false
   if(key==='rhino'&&(b==='Breath'||b==='Effort'))return false
   if((key==='suo'||key==='ying'||key==='coach'||key==='egg')&&/^(Focus|Blink)$/.test(b))return false
   if(key==='suo'&&b==='Body'&&n.startsWith('铃铛'))return false
   if(b==='Eyes'&&(gaze[key]||closed.has(key)||key==='egg'))return false
   if(b==='Focus'&&(gaze[key]||squint.has(key)))return false
   if(b==='Blink'&&(squint.has(key)||key==='boar'))return false
   if((b==='Effort'||b==='Breath')&&(exertion[key]||key==='boar'))return false
   if(b==='Smile'&&mouths.has(key)){
    if(key==='swimmer'&&/碧草绿|角质/.test(n))return true
    if(key==='egg'&&n.startsWith('湖蓝'))return true
    return false
   }
   if(key==='coach'&&b==='Body'&&n.startsWith('石榴红'))return false
   if(key==='banana'&&b==='Body'&&/靛蓝|胸腹绒/.test(n))return false
   if(key==='rhino'&&b==='Body'&&/眉睫|靛蓝/.test(n))return false
   if(b!=='Head')return true
   if(key==='coach'&&n.startsWith('铃铛'))return false
   if(key==='ying'&&/角质|生长纹/.test(n))return false
   if((key==='toad'||key==='frog')&&/^(王冠|铃铛|石榴红|角质|斑纹|暖杏|趾垫|眉睫)/.test(n))return false
   if(key==='rhino'&&/^(眉睫|白瓷|吻部|暖杏)/.test(n))return false
   if(key==='egg'&&n.startsWith('王冠'))return false
   if(key==='duck'&&n.startsWith('云白'))return false
   if(key==='rabbit'&&/鼻头|眼神光|眼白/.test(n))return false
   if(key==='hippo'&&n.startsWith('白瓷'))return false
   if(key==='boar'&&/^(白瓷|眉睫|暖杏|吻部|角质)/.test(n))return false
   if((key==='coach'||key==='knives')&&n.startsWith('眉睫'))return false
   if(key==='uncle'&&/眉睫|精钢/.test(n))return false
   if(key==='wizard'&&n.startsWith('云白'))return false
   return true
  }
  const mask=bones.map(keep),indices=g.index.array
  // The ear lining and the diagonal face stripe share a paint and a joint.
  // Keep whole triangles of the ears. The stripe belongs to other wolves.
  const split=key==='uncle'&&n.startsWith('内耳')
  const include=i=>mask[j.getX(i)]&&(!split||bones[j.getX(i)]!=='Head'||g.attributes.position.getZ(i)<height*.045)
  if(indices.every(include))continue
  const index=[],remap=new Map()
  for(let i=0;i<indices.length;i+=3){
   if(!include(indices[i]))continue
   for(let c=0;c<3;c++){
    const v=indices[i+c]
    if(!remap.has(v))remap.set(v,remap.size)
    index.push(remap.get(v))
   }
  }
  if(!index.length){o.removeFromParent();continue}
  if(index.length%3)throw Error('Mixed anchors in '+n)
  for(const [attr,data] of Object.entries(g.attributes)){
   const size=data.itemSize,values=new data.array.constructor(remap.size*size)
   for(const [old,id] of remap)values.set(data.array.subarray(old*size,old*size+size),id*size)
   g.setAttribute(attr,new BufferAttribute(values,size,data.normalized))
  }
  g.userData.sourcePoints=[...remap.keys()]
  g.setIndex(index)
  g.computeBoundingBox();g.computeBoundingSphere()
 }
}

const {sqrt,max,min,cos,sin,PI,abs}=Math
const arch=t=>sqrt(max(0,1-t*t))
function painter(t){
 const {bind,skin,patch}=t
 // A single unbroken envelope for a curved lid, a lip or a row of teeth.
 function region(bone,type,color,x,y,w,low,high,d,steps=26,left=-1,right=1,rows=8){
  bind(bone,type)
  patch(color,steps,rows,(u,v)=>{
   const f=left+(right-left)*(.5+.5*sin(PI*(u-.5))),X=x+w*f,Y=y+low(f)*(1-v)+high(f)*v
   return [X,Y,skin(X,Y)+d]
  })
 }
 function dot(bone,type,color,x,y,w,h,d){
  region(bone,type,color,x,y,w,k=>-h*arch(k),k=>h*arch(k),d,18)
 }
 function mark(bone,type,color,x,y,w,path,thickness,d=.38){
  const radius=k=>thickness*(.08+.92*arch(k))
  region(bone,type,color,x,y,w,k=>path(k)-radius(k),k=>path(k)+radius(k),d)
 }
 function eye(key,s,params,b='Eyes'){
  let [cx,y,w,h,r,gx,gy,cap=1,tilt=0]=params
  if(key==='whitewolf'&&s===-1){cap=.19;tilt=1.6;gy=-.43}
  if(b==='Focus'){
   cap=min(cap,.49)
   tilt+=key==='swimmer'?.79:.57
   gx*=.47
   gy=min(gy,.09)
  }
  const x=s*cx,px=x+gx,py=y+gy,base=key==='whitewolf'?1.26:.37
  const lid=X=>y+h*cap+(X-x)/w*tilt*s
  function disc(kind,color,X,Y,a,hh,d){
   const low=k=>-hh*arch(k),top=k=>max(low(k),min(hh*arch(k),lid(X+a*k)-Y))
   // Trim the parameter interval to the actual intersections with the
   // eyelid. An overhanging lid can hide the outer end of an entire disc.
   function limit(dir){
    const gap=k=>lid(X+a*k)-Y-low(k)
    if(gap(dir)>=0)return dir
    let l=0,r=dir
    for(let i=0;i<24;i++){
     const m=(l+r)*.5
     if(gap(m)>0)l=m
     else r=m
    }
    return r
   }
   region(b,kind,color,X,Y,a,low,top,base+d,26,limit(-1),limit(1))
  }
  if(key==='coach'){
   region(b,'眼睑',0x8c5949,x,y-.51,w+1.81,k=>-h*1.39*arch(k),k=>.86*arch(k)+s*k*tilt,.19)
  }
  disc('眼缘',key==='flower'||key==='dadi'?0x6c394e:0x503532,x,y,w+.25,h+.29,0)
  disc('眼白',snow,x,y,w,h,.09)
  disc('虹膜',key==='flower'?0x663453:0x443442,px,py,r,r*1.03,.26)
  disc('瞳孔',key==='flower'?0x29132a:0x160f1b,px,py+.14*r,r*.84,r*.82,.37)
  if(key==='boar')dot(b,'眼神光 · 雪白',snow,px-.28,py+.32,.32,.37,base+.53)
  if(r>1.52){
   const gy=min(py+r*.47,lid(px-r*.4)-r*.26)
   dot(b,'眼神光 · 雪白',snow,px-r*.4,gy,r*.277,r*.29,base+.55)
   if(r>3.2)dot(b,'眼神光 · 雪白',0xf5f6fa,px+.39*r,py-.51*r,r*.112,r*.11,base+.56)
  }
  if(cap<1)mark(b,'眼线',ink,x,y+h*cap,w*1.07,k=>s*tilt*k*1.07,.41,base+.71)
 }
 function smile(y,w,rise=.9,weight=.35,color=fur){
  mark('Smile','唇线',color,0,y,w,k=>k*k*rise,weight)
 }
 function laugh(y,w,h,tooth=0,color=0x64242d,d=0){
  const bottom=k=>-h*arch(k),upper=k=>h*(.19+.11*k*k)*arch(k)
  region('Smile','口腔',0x49202b,0,y,w,k=>bottom(k)-.32*arch(k),k=>upper(k)+.32*arch(k),d+.36)
  region('Smile','口腔',color,0,y,w*.958,bottom,upper,d+.46)
  region('Smile','舌尖',0xf78781,0,y,w*.69,k=>bottom(k*.69)+.12,k=>bottom(k*.69)+.12+arch(k)*h*.43,d+.58)
  if(tooth)region('Smile','牙齿',snow,0,y,w*.91,k=>upper(k*.91)-tooth*arch(k),k=>upper(k*.91),d+.64)
 }
 return {region,mark,dot,eye,smile,laugh}
}

function brows(p,key,s,e='Eyes'){
 const {mark,dot}=p,b='眉睫'
 const brow=(x,y,w,thick,rise,tilt,paint=ink)=>mark(e,b,paint,s*x,y,w,k=>tilt*s*k+rise*(1-k*k),thick)
 switch(key){
  case 'coach':
   p.region(e,b,0x1b0d17,s*10.76,59.43,4.89,k=>2.8*k*s+.55-k*k-1.13,k=>2.8*k*s+.55-k*k+1.26,.54);break
  case 'ramchief':brow(8.4,69,4.67,1.55,-.63,1.24,snow);break
  case 'daoyang':
   brow(10.1,56.4,4.67,.62,1.36,.23,0x6c4733)
   brow(10.2,63.5,6.44,1.29,2.17,.17,snow);break
  case 'flower':case 'dadi':{
   brow(10.47,70.55,5.51,.37,key==='flower'?1.76:-1.3,key==='flower'?-.16:-1.5,0x542c40)
   for(let i=0;i<3;i++)brow(15.4+i*1.02,66.87-1.32*i,1.1,.26,-.3,1.26,0x4c2342)
   break
  }
  case 'angel':
   for(let k=0;k<3;k++)dot(e,b,snow,s*(4+k*3.52),66.52-k*.36,2.42,2.28,.47)
   break
  case 'plane':
   for(let i=0;i<5;i++)dot(e,b,0xa86c51,s*(6.17+1.58*i),66.81-.44*i,.31,.16,.38)
   break
  case 'slim':
   brow(9.33,68.41,5.51,1.34,.48,-.41)
   for(let i=0;i<3;i++)brow(13.55+i,54.5+i*.52,.45,.14,-.05,.61)
   break
  case 'suo':
   brow(9.97,59.45,2.97,.64,1.09,-.12,0x58333c)
   brow(10,66.3,3.26,.24,-.63,-1.09,0x9d5f62)
   dot(e,'贴面',0xfba695,s*15.3,56.46,2.99,1.32,.42)
   dot(e,'贴面',0xffdcce,s*15.71-.75,56.91,.79,.37,.61);break
  case 'ying':{
   brow(9.49,60.07,2.72,.45,1.39,-.08)
   const arch=k=>-1.23*s*k-.59*(1-k*k)
   p.region(e,b,snow,s*9.52,67.45,5.19,k=>arch(k)-1.43,k=>arch(k)+1.39,.51)
   break
  }
  case 'wizard':
   mark(e,b,0x392d40,s*10.46,65.59,5.36,k=>1.71*s*k-.63*arch(k),1.26,.51)
   dot(e,b,0x190f1e,s*10.12,65.66,1.51,1.18,.68)
   break
  case 'banana':
   dot(e,'瞳孔',0x120f12,s*3.63,68.55,.93,1.04,.45)
   if(s>0)mark(e,b,ink,0,70.13,7.8,k=>k*k*.53,.21,.48)
   break
  case 'night':
   mark(e,b,ink,s*10.51,74.72,6.53,k=>s*k*2.76,1.87,.5);break
  case 'uncle':
   mark(e,b,0x2a2232,s*11,76.11,8.3,k=>s*k*2.47+1.16*sin(s*k*PI),1.43,.52);break
  case 'boxwolf':
   mark(e,b,ink,s*10.48,74.29,7.75,k=>3.21*k*s+.77*cos(k*PI*2),1.56,.5);break
  case 'tiger':brow(11.9,82.49,7.32,1.68,s>0?3:-1.89,-s*.2);break
  case 'bull':brow(10,78.11,6.89,1.44,.27,2.42,0x3a2925);break
  case 'hippo':
   brow(10.3,81,6.63,.78,-1.27,1.31,0x59676c)
   brow(10.3,78.43,6.21,.28,-.8,1.14,0x859493);break
 }
}

function movement(t,p,key){
 const {mark,dot,region}=p
 for(const s of sides){
  if(gaze[key]){
   p.eye(key,s,gaze[key],'Focus')
   brows(p,key,s,'Focus')
  }
  if(key==='suo'||key==='ying'){
   const x=9.64*s
   p.eye(key,s,[9.64,60.24,4.29,4.39,2.33,-.37,.19,.92,.1],'Focus')
   if(key==='ying'){
    for(const b of ['Focus','Blink'])mark(b,'眉睫',snow,x,67.3,4.79,k=>-.78*arch(k)+(b==='Focus'?1.28:-1.26)*k*s,1.48,.57)
   }else{
    mark('Focus','眉睫',0x965755,x,66.3,3.49,k=>.97*k*s+.77*arch(k),.39)
    mark('Blink','眉睫',0x965755,x,66.3,3.49,k=>-.81*k*s-.77*arch(k),.31)
   }
   mark('Blink','眼线',ink,x,59.58,2.82,k=>-.53*arch(k),.35)
  }
  if(key==='coach'){
   brows(p,key,s,'Blink')
   mark('Blink','眼线',0x251713,11.45*s,54,4.94,k=>-1.57*arch(k)+s*k*.47,.42)
  }
  if(!squint.has(key))continue
  if(key==='blackgoat'){
   t.bind('Focus','贴面')
   t.oval(0xffefa4,10.28*s,71.33,4.98,1.49,.27*s,1.08)
   t.oval(0x2d1823,9.55*s,71.31,1.22,1.17,0,1.51)
   t.bind('Blink','贴面')
   t.line(0xaa8477,[[6*s,70.26,.06],[10*s,70.97,.38],[15*s,71.88,.04]],.86)
   continue
  }
  if(key==='banana'){
   dot('Focus','瞳孔',ink,s*4.56,68.6,1.41,1.23,.41)
   mark('Focus','眉睫',ink,s*5.13,70.54,4.08,k=>1.17*k*s,.73)
   mark('Blink','眼线',ink,s*4.58,68.49,2.16,k=>-.48*arch(k),.38)
   continue
  }
  const shade=key==='wizard',x=s*10.1,y=shade?65.41:79.66
  const dark=shade?0x1c1628:0x52565b
  mark('Focus','眼线',dark,x,y,5.9,k=>s*1.46*k-.81*arch(k),.87,.56)
  mark('Focus','眉睫',dark,x,y+2.1,6.73,k=>s*1.39*k,.64,.52)
  dot('Focus','瞳孔',ink,x,y-.78,1.7,1.24,.77)
  mark('Blink','眼线',dark,x,y,5.51,k=>-.89*arch(k),.46,.44)
 }
 if(!exertion[key])return
 const [y,w,h,teeth]=exertion[key]
 for(const b of ['Effort','Breath']){
  const pant=b==='Breath',height=h*(pant?1:.48)
  const slope=key==='whitewolf'?2.91:key==='fork'?-.51:0
  const at=k=>slope*k+(pant?.63:-.81)*k*k
  const hi=k=>at(k)+height*.6*arch(k),lo=k=>at(k)-height*arch(k)
  const d=key==='uncle'?1.01:key==='egg'?.85:.48
  region(b,'口腔',key==='redwolf'?0x9a1431:0x401824,0,y,w,lo,hi,d)
  if(pant&&teeth<h)region(b,'舌尖',0xec8a81,0,y,w*.73,k=>lo(k*.73)+.14,k=>lo(k*.73)+.14+height*.52*arch(k),d+.21)
  if(teeth>.22)region(b,'牙齿',snow,0,y,w*.9,k=>hi(k*.9)-.14-min(teeth,height*1.32)*arch(k),k=>hi(k*.9)-.14,d+.31)
  if(key==='banana')for(const s of sides)
   region(b,'牙齿',snow,s*w*.92,y+.26,1.04,k=>at(s*.92),k=>at(s*.92)+2.5*(1-abs(k)),d+.33)
 }
}

function rhinoFace({region,mark,dot}){
 // The upper stroke is the lid. It swings down towards the nose when the
 // athlete bears down. Lift the outer hook without adding a second brow.
 for(const s of sides){
  for(const b of ['Eyes','Focus']){
   const tense=b==='Focus',x=s*12.38,y=79.4,w=7.33
   const edge=k=>s*k*(tense?3.76:2.88)+.66-1.31*arch(k)
   const lower=k=>edge(k)-(tense?4.86:6.19)*arch(k)
   if(tense)region(b,'眼睑',0xde7a70,x,y,w,edge,k=>edge(k)+3.66*arch(k),.25)
   region(b,'眼缘',0x654a4b,x,y,w,k=>lower(k)-.33*arch(k),edge,.28)
   region(b,'眼白',0xfffdf7,x,y,w,lower,edge,.43)
   dot(b,'瞳孔',0x1c1319,s*10.41,tense?75.81:75.43,1.42,1.58,.61)
   mark(b,'眼线',0x201218,x,y,w*1.09,edge,.73,.69)
   mark(b,'眼线',0x201218,19.72*s,y+(tense?3.84:3.11),1.37,k=>.91*s*k+.27*k*k,.28,.7)
  }
  mark('Blink','眼线',ink,12.11*s,76.81,6.99,k=>2.48*s*k-2.21*arch(k),.62,.48)
 }
 mark('Smile','唇线',ink,0,60.08,19.54,k=>-1.63*k*k,.47,.56)
 mark('Smile','唇线',0x726467,0,57.87,4.71,k=>.39*arch(k),.24,.49)
 const top=k=>1.24-1.92*k*k
 const low=k=>top(k)-4.04*arch(k)
 region('Effort','口腔',ink,0,61.35,18.82,k=>low(k)-.65*arch(k),k=>top(k)+.62*arch(k),.32)
 region('Effort','牙齿',snow,0,61.35,18.36,low,top,.53)
 for(let i=-3;i<=3;i++){
  const x=i*4.39,t=x/18.36
  region('Effort','牙缝',0x866f71,x,61.35,.13,()=>low(t),()=>top(t),.76,4)
 }
 region('Breath','口腔',0x4e2330,0,60.43,12.76,k=>-3.4*arch(k),k=>2.22*arch(k),.52)
 region('Breath','舌尖',0xe89488,0,60.43,8.61,k=>-3.25*arch(k*.68),k=>-3.25*arch(k*.68)+1.68*arch(k),.72)
}

export function drawExpression(t,key){
 const p=painter(t),{mark,dot,region,smile,laugh}=p
 movement(t,p,key)
 for(const s of sides){
  if(gaze[key])p.eye(key,s,gaze[key])
  brows(p,key,s)
 }
 switch(key){
  case 'egg':
   // Dense rows around the yolk keep the lower edge flush on the curved shell.
   region('Head','贴面',0xffd22f,0,48.65,24.15,k=>-23.68*arch(k),k=>23.68*arch(k),.21,48,-1,1,30)
   region('Head','贴面',0xffe644,0,49.36,23.94,k=>-22.63*arch(k),k=>22.63*arch(k),.33,48,-1,1,30)
   for(const s of sides)mark('Head','贴面',0x604933,s*16.29,69.29,2.6,k=>1.76*(1-k*k)-.44*s*k,.23,.63)
   laugh(36.94,3.7,3.41,0,0x974c41,.34)
   break
  case 'swimmer':smile(44.1,9.45,.71,.27);break
  case 'princess':smile(40.02,3.35,.44,.32,0xbb5668);break
  case 'daoyang':laugh(43.48,5.78,3.93);break
  case 'coach':
   smile(37.34,4.67,-.53,.23,0x683d32)
   for(const s of sides){
    for(const [x,y] of [[8.23,38.71],[9.9,39.66],[11.39,38.88],[12.77,40.29],[7.02,37.44],[5.6,38.73],[3.5,36.6]])
     dot('Head','贴面',0x824e36,s*x,y,.19,.21,.36)
   }
   region('Head','贴面',0xa7786e,16.14,48.93,5.92,k=>2.74*k*k+1.13*k-1.68*arch(k),k=>2.74*k*k+1.13*k+1.96*arch(k),.27)
   break
  case 'suo':
   laugh(46.68,4.46,3.47,0,0x943d48);break
  case 'ying':
   laugh(47.12,6.12,4.07,0,0x893838);break
  case 'rhino':rhinoFace(p);break
  case 'toad':
   smile(57.32,18.23,-.94,.34,0x342a1c)
   for(const s of sides)mark('Smile','唇线',0x514329,18.16*s,56.29,.56,k=>3.01*k*s,.31)
   mark('Smile','唇线',0x665133,0,54.61,5.36,k=>-.22*(1-k*k),.23)
   break
  case 'frog':{
   const bottom=k=>-7.79*(1-k*k)
   const upper=k=>1.18*(1-k*k)
   region('Smile','唇线',0xd95673,0,57.43,18.89,k=>bottom(k)-.97*arch(k),k=>upper(k)+.94*arch(k),.42)
   region('Smile','口腔',0x892c47,0,57.43,18.62,bottom,upper,.56)
   region('Smile','舌尖',0xff9b8a,0,57.43,12.17,k=>bottom(k*.65)+.19,k=>bottom(k*.65)+.19+4.63*arch(k),.77)
   for(const s of sides){
    dot('Smile','唇线',0xe95c7a,1.43*s,59.11,2.23,.93,.67)
    mark('Smile','唇线',0x96324c,18.71*s,57.28,.76,k=>1.48*k*s+.3*arch(k),.28,.54)
   }
   break
  }
  case 'ramchief':smile(45,6.61,-.65,.33);break
  case 'mechlead':smile(46.33,5.33,-.12,.35);break
  case 'flower':laugh(48.38,10.13,6.94,1.03);break
  case 'angel':laugh(45.41,2.42,4.51);break
  case 'plane':smile(42.76,7.42,-.86,.29,0x844835);break
  case 'slim':laugh(47.69,5.97,5.75,0,0xa22f36);break
  case 'dadi':laugh(48.32,4.94,7.14,1.51);break
  case 'littlewolf':laugh(51.03,10.98,6.74);break
  case 'banana':
   smile(50.92,13.18,-.87,.27,0x372b33)
   for(const s of sides)region('Smile','牙齿',snow,10.96*s,50.34,1.13,k=>k*s*.22,k=>k*s*.22+3.42*(1-abs(k)),.72)
   break
  case 'night':laugh(52.71,3.53,4.37);break
  case 'uncle':
   region('Head','贴面',0x514d57,0,55,20.26,k=>-10.06*arch(k),k=>6.81*arch(k),.32)
   mark('Smile','唇线',0x362834,0,52,6.44,k=>-1.52*k*k,.39,.77)
   break
  case 'boxwolf':
   region('Smile','口腔',ink,0,52.62,10.3,k=>-5.23*arch(k),k=>3.21*arch(k),.46)
   region('Smile','牙齿',snow,0,52.62,9.42,k=>-4.32*arch(k),k=>1.61*arch(k),.68);break
  case 'whitewolf':{
   const edge=k=>4.21*k-1.04*arch(k)
   region('Smile','口腔',ink,0,54,11.61,k=>edge(k)-5.3*arch(k),k=>edge(k)+3.2*arch(k),.67)
   region('Smile','舌尖',0xff9189,0,54,9.8,k=>edge(k*.84)-4.88*arch(k*.84),k=>edge(k*.84)-4.88*arch(k*.84)+2.29*arch(k),.88)
   region('Smile','牙齿',snow,0,54,11.61,k=>edge(k)+1.61*arch(k),k=>edge(k)+3.24*arch(k),.95)
   break
  }
  case 'wizard':laugh(51.8,11.85,4.45,.85,0x211929);break
  case 'knives':laugh(51.37,4.81,3.62);break
  case 'fork':laugh(51.35,8.35,2.66,.94);break
  case 'rabbit':smile(43.08,11.16,-.71,.28);break
 }
}
