import {BufferAttribute,Color} from 'three'

// Cut the original face triangles at the two cheek arcs. Each side of
// the seam shares positions and normals but keeps its own paint. Projected
// details, the animated face and exported GLBs all use the same surface.
export function paintJaw(g,height){
 const {position:p,color}=g.attributes
 const jaw=new Color(0x714928).toArray().map(v=>Math.round(v*65535))
 const d=[]
 for(let i=0;i<p.count;i++){
  const x=Math.abs(p.getX(i))*100/height,y=p.getY(i)*100/height,z=p.getZ(i)*100/height
  d.push(58.14+3.43*Math.exp(-(((x-18)/8.5)**2))-Math.max(0,11-z)*1.42-y)
 }
 const attrs=Object.entries(g.attributes).map(([name,a])=>({name,a,out:Array.from(a.array)}))
 const colors=attrs.find(a=>a.name==='color').out
 const darken=i=>{for(let k=0;k<3;k++)colors[i*color.itemSize+k]=jaw[k]}
 for(let i=0;i<p.count;i++)if(d[i]>0)darken(i)
 const points=g.userData.sourcePoints||d.map((_,i)=>i),cuts=new Map(),index=[]
 function cut(i,j,dark){
  if(i>j)[i,j]=[j,i]
  const key=(i*p.count+j)*2+Number(dark)
  if(cuts.has(key))return cuts.get(key)
  const t=d[i]/(d[i]-d[j]),id=points.length
  points.push(points[t<.5?i:j])
  for(const {a,out} of attrs)for(let m=0;m<a.itemSize;m++){
   const u=a.array[i*a.itemSize+m],v=a.array[j*a.itemSize+m]
   out.push(u+(v-u)*t)
  }
  if(dark)darken(id)
  cuts.set(key,id)
  return id
 }
 const ids=g.index.array
 for(let n=0;n<ids.length;n+=3){
  const tri=[ids[n],ids[n+1],ids[n+2]]
  if(tri.every(i=>d[i]>0)||tri.every(i=>d[i]<=0)){index.push(...tri);continue}
  for(const dark of [true,false]){
   const poly=[]
   for(let k=0;k<3;k++){
    const i=tri[k],j=tri[(k+1)%3]
    if((d[i]>0)===dark)poly.push(i)
    if((d[i]>0)!==(d[j]>0))poly.push(cut(i,j,dark))
   }
   for(let k=2;k<poly.length;k++)index.push(poly[0],poly[k-1],poly[k])
  }
 }
 for(const {name,a,out} of attrs)g.setAttribute(name,new BufferAttribute(new a.array.constructor(out),a.itemSize,a.normalized))
 g.setIndex(index)
 g.userData.sourcePoints=points
}

export function boar({bind,line,lock,oval,bead,patch,skin}){
 const milk=0xfffbec,sides=[-1,1],ink=0x27141a,black=0x100f15
 // A short central crest with an irregular, forward fringe.
 bind('Head')
 bead(black,0,91.36,5.52,6.79,5.08,6.51)
 const tufts=[[-1,-3.2,98.62],[1.2,2.41,100],[.85,5.72,98.21],[-3,-5.72,96.31],
  [-4.8,-8.77,94],[4.02,8.14,96.53],[5.85,9.52,93.1]]
 for(const [x,tip,h] of tufts)
  lock(0x0d0912,[[x*.62,89.24,7.6,2.39],[x,92.91,8.77,2.51],[tip,h,6.77,.04]],.9)
 for(let i=-3;i<=3;i++){
  const y=85.17+.42*i*i
  lock(black,[[i*1.19,92.61,6.4,1.98],[i*1.81,y+2.12,15.84,1.47],[i*2.95,y,19.39-.44*i*i,.04]])
 }
 for(const s of sides){
  // The ears turn inwards at their tips.
  lock(0x9e673c,[[s*17.41,80.16,7.14,1.64],[s*23.35,81.54,7.77,2.02],[s*25.38,84.13,8.66,2.28],[s*23.35,87.4,8.24,.09]],.81)
  lock(0x65341d,[[s*19.16,80.45,8.47,.11],[s*23.16,82.03,9.67,.91],[s*24.23,84.3,10.21,.75],[s*23.35,87.4,8.45,.09]],.48)
  bind('Head','贴面')
  // Concave four-point scars, with a darker edge and two short marks.
  for(const [r,offset,c] of [[1,.3,0x663b27],[.77,.5,0xdfad70]]){
   patch(c,36,6,(u,v)=>{
    const a=2*Math.PI*u,q=Math.cos(a),p=Math.sin(a)
    const x=s*(17.98+r*v*(3.48*q-.94*p)*(.09+.91*q*q))
    const y=65.53+r*v*(4.14*p+.62*q)*(.09+.91*p*p)
    return [x,y,skin(x,y)+offset]
   })
  }
  for(const x of [8.62,10.15])line(ink,[[s*x-.42,65.07,.09],[s*x,65.53,.27],[s*x+.4,65.98,.07]],.37)
  bind('Head')
 }

 // Raised, rounded triangular snout. Use one surface for the border,
 // nose leather and both nostrils so they stay together in profile.
 const contour=k=>{
  const edge=Math.sqrt(Math.max(0,1-k*k))
  return [60.23-(3.48+1.49*k*k)*edge,60.23+(6.06-3.61*Math.abs(k))*edge]
 }
 const nose=(x,y)=>{
  const k=x/7.46,[a,b]=contour(k)
  return skin(x,y)+.22+.54*Math.sqrt(Math.max(0,(y-a)*(b-y)))
 }
 bind('Head','鼻盘')
 for(const rim of [true,false]){
  patch(rim?ink:0xd9a775,36,15,(u,v)=>{
   const k=Math.sin((u-.5)*Math.PI),[a,b]=contour(k),f=rim?1.079:1
   const x=k*7.46*f,y=60.23+f*(a+v*(b-a)-60.23)
   return [x,y,rim?skin(x,y)+.14:nose(x,y)]
  })
 }
 for(const s of sides)patch(0x160e13,20,7,(u,v)=>{
  const t=(u-.5)*Math.PI,x=s*3.71+1.64*Math.sin(t),y=60.42+1.99*(2*v-1)*Math.cos(t)
  return [x,y,nose(x,y)+.19]
 })

 // The left tusk ends in a point. The right has a visible flat cap.
 bind('Head','牙齿')
 for(const s of sides){
  const tip=s<0?.008:1.14
  const tusk=(u,v)=>{
   const a=Math.PI*2*u,r=2.86+(tip-2.86)*v
   const x=s*(14.35+1.66*v)+r*Math.cos(a),y=52.81+(s<0?6.55:5.71)*v
   return [x,y,skin(x,y)+.33+1.36*v+r*.39*Math.sin(a)+.46*v*Math.sin(a)]
  }
  patch(milk,20,12,tusk)
  if(s>0)patch(milk,20,3,(u,v)=>{
   const [x,y,z]=tusk(u,1),cx=16.01,cz=skin(cx,y)+1.69
   return [cx+v*(x-cx),y,cz+v*(z-cz)]
  })
 }
 bind('Smile','唇线')
 line(ink,[[-18.11,52.35,.11],[-13.2,52.87,.25],[0,53.64,.25],[13.2,52.87,.25],[18.11,52.35,.11]],.83)
 for(const bone of ['Effort','Breath']){
  bind(bone,'口腔')
  const breathing=bone==='Breath'
  oval(ink,0,52.6,breathing?9.35:13.29,breathing?3.62:2.15,0,.51)
  if(breathing)oval(0xf4a182,0,50.91,5.95,1.18,0,.77)
  else oval(milk,0,52.75,12.73,1.53,0,.73)
 }

 for(const s of sides){
  for(const bone of ['Eyes','Focus']){
   bind(bone,'眉睫')
   const y=bone==='Focus'?72.86:73.29
   line(ink,[[s*4.65,y,.12],[s*3.21,y+1.27,.2],[s*3.12,y+3.67,.05]],.89)
   line(ink,[[s*14.7,y+.2,.11],[s*15.97,y+.33,.22],[s*16.67,y+1.24,.06]],.63)
  }
  bind('Blink','眼线')
  line(black,[[s*4.35,73.82,.28],[s*9.76,72.51,.6],[s*14.76,73.04,.29]],.58)
  bind(s>0?'FootR':'FootL','贴面')
  line(0x65381f,[[s*9.15,1.96,.12],[s*9.32,3.77,.32],[s*10.46,5.41,.09]],.39)
 }
 bind('Body','贴面')
 for(const s of sides){
  const strip=r=>[[-s*2.26,19.53,r],[0,22.07,r],[s*2.26,24.61,r]]
  line(0x663a27,strip(1.08),.34)
  line(milk,strip(.83),.63)
 }
}
