import {T,PI,TAU,V,group,mesh,batch,box,ball,rod,line,ring,tube,paint,texture,sheet} from './kit.js'
const navy='#163f54',turq='#10ada1',blue='#11768a',cream='#fff0cf',amber='#ffb120',red='#ee583a',ivory='#fffbee'
const panelColors=[red,turq,blue,'#eb8f18']
// Every railing, canopy and sign uses the same two 52-unit straights as the track.
function at(part,u,r,y){
 const s=part<2?1:-1
 return part%2?[s*(26+Math.sin(PI*u)*r),y,s*Math.cos(PI*u)*r]:[s*(u*52-26),y,s*r]
}
function frame(p,part,u,r,y=0){
 const g=group(p,...at(part,u,r,y))
 g.rotation.y=(part%2?PI*u:0)+(part>=2?PI:0)
 return g
}
function surface(parent,m,sx,sy,point,invert=false){
 const pos=[],uv=[],tri=[]
 for(let i=0;i<=sy;i++)for(let j=0;j<=sx;j++){
  const u=j/sx,v=i/sy,k=pos.length/3
  pos.push(...point(u,v));uv.push(u,v)
  if(i*j){
   const a=k-sx-2,b=k-sx-1
   if(invert)tri.push(a,b,k,a,k,k-1)
   else tri.push(a,k,b,a,k-1,k)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(tri);g.computeVertexNormals()
 const o=mesh(parent,g,m);o.receiveShadow=true
 return o
}
function banner(idx){
 const map=texture(1024,108,(c,w,h)=>{
  c.fillStyle=panelColors[idx];c.fillRect(0,0,w,h)
  for(let i=0;i<33;i++){
   c.fillStyle='#ffffff12'
   const x=i*34
   c.beginPath();c.moveTo(x,0);c.lineTo(x+12,0);c.lineTo(x-34,h);c.lineTo(x-46,h);c.fill()
  }
  for(let k=0;k<2;k++){
   const x=k*512
   c.fillStyle='#ffffe8'
   for(let j=0;j<3;j++){
    const y=18+j*27
    c.beginPath();c.moveTo(x+21+j*12,y);c.lineTo(x+116-j*18,y);c.lineTo(x+101-j*18,y+20);c.lineTo(x+31+j*12,y+20);c.fill()
   }
   c.font='italic 900 55px Arial';c.fillText('SKY CUP',x+134,74)
   c.fillStyle='#ffde56'
   for(let j=0;j<3;j++){
    const d=x+396+j*27
    c.beginPath();c.moveTo(d,25);c.lineTo(d+21,25);c.lineTo(d+39,54);c.lineTo(d+21,84);c.lineTo(d,84);c.lineTo(d+18,54);c.fill()
   }
  }
  c.fillStyle='#ffffff1a'
  for(let x=0;x<w;x+=4)for(let y=0;y<h;y+=4)c.fillRect(x,y,1.78,1.78)
 })
 return new T.MeshLambertMaterial({map})
}
function canopy(p,part,base,length,hue){
 const segments=10
 const pos=(x,v,dy=0)=>{
  const t=x*PI,an=base+length*x
  const outer=44.75+Math.sin(t)*1.45,inner=38.35-2.8*Math.sin(t)-.48*Math.sin(t*segments)**2
  const r=inner*(1-v)+outer*v
  const y=11.48+2.5*Math.sin(t)+.86*v+.99*Math.sin(PI*v)+.33*Math.sin(t*segments)**2-.39*(1-v)
  return at(part,an,r,y+dy)
 }
 for(let k=0;k<segments;k++){
  const color=k%2?ivory:hue
  surface(p,color,8,6,(u,v)=>pos((k+u)/segments,v))
  surface(p,cream,8,5,(u,v)=>pos((k+u)/segments,v,-.12),true)
  surface(p,k%2?cream:hue,8,1,(u,v)=>pos((k+u)/segments,0,-.63+v*.63-.14*Math.sin(u*PI)*(1-v)))
  surface(p,navy,8,1,(u,v)=>pos((k+u)/segments,1,-.48+.49*v),true)
 }
 for(let i=0;i<=segments;i++){
  const f=i/segments,t=base+length*f
  const rib=[0,.24,.5,.76,1].map(v=>pos(f,v,.048))
  tube(p,ivory,rib,.092,15,7)
  if(i%2===0){
   const low=at(part,t,44.3,8.34),meet=pos(f,.98,-.01)
   line(p,cream,low,meet,.192,.135)
   line(p,cream,at(part,t,44.4,10.4),pos(f,.14,-.077),.138,.089)
   ball(p,amber,...meet,.21,.21,.21,9)
  }
 }
}
function illuminate(p,part,t,lamps){
 const post=frame(p,part,t,44.9)
 rod(post,navy,0,9.58,0,.215,.417,19.16,10)
 for(const s of [-1,1])line(post,ivory,[0,14,0],[s*1.99,18.33,0],.134,.093)
 const g=group(post,0,19,-.08)
 g.rotation.x=-.26
 box(g,navy,0,0,0,5.4,2.85,.64,.19)
 box(g,turq,0,.02,-.28,5.24,2.71,.25,.103)
 for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){
  box(g,cream,i,.82*j,-.397,.9,.714,.11,.042)
  box(g,lamps,i,.82*j,-.471,.73,.54,.08)
 }
}
function entry(p,glass){
 const facade=group(p,0,0,44.05)
 box(facade,navy,0,3.41,.7,18.58,6.94,3.38,.56)
 box(facade,turq,0,3.52,1.45,18.85,6.83,2.73,.42)
 box(facade,'#10384d',0,3.04,2.33,13.84,6.22,1.53,.36)
 for(const s of [-1,1]){
  box(facade,ivory,s*7.7,3.38,2.58,1.37,7.41,1.76,.28)
  box(facade,amber,s*7.7,.83,2.66,1.57,1.94,1.95,.18)
  box(facade,red,s*7.65,5.79,3,1.65,.62,1.71,.14)
  for(let i=0;i<3;i++){
   const xx=s*(1.12+i*2.25)
   box(facade,i%2?'#236778':'#2d8790',xx,2.4,3.14,2.14,4.7,.074)
   box(facade,navy,xx,1.11,3.24,2.15,1.48,.04)
   rod(facade,cream,xx-.67*s,2.68,3.27,.061,.061,1)
  }
 }
 if(glass){
  sheet(facade,glass(),0,3.22,3.197,13.49,2.762).receiveShadow=true
  for(let j=-3;j<=3;j++)box(facade,ivory,j*1.88,5.399,3.167,.91,.044,.092,.017)
 }
 for(let j=0;j<4;j++)box(facade,j%2?'#ead7b3':cream,0,.38-j*.14,3.41+j*.74,17.5+j*1.32,.24,.9,.109)
 for(const [y,w,h,d,c] of [[6.63,19.7,.48,5.2,navy],[7.11,20.65,.65,5.67,ivory],[7.64,19.74,.66,5.45,turq],[8.11,19.18,.32,5.3,amber]])box(facade,c,0,y,1.43,w,h,d,.15)
 box(facade,navy,0,7.33,4.041,12.27,2.33,.57,.276)
 const img=texture(1024,160,(c,w,h)=>{
  c.fillStyle='#133749';c.fillRect(0,0,w,h)
  c.font='italic 900 122px Arial';c.textAlign='center';c.fillStyle='#fff8dd';c.fillText('SKY CUP',w*.5,122)
  for(let s of [-1,1])for(let j=0;j<3;j++){
   c.fillStyle=['#ffcf41','#ff6841','#3ec3b6'][j]
   c.fillRect(w*.5+s*350,31+j*36,s*(117-j*28),25)
  }
 })
 sheet(facade,new T.MeshBasicMaterial({map:img}),0,7.31,4.34,11.56,1.84)
 for(let k=-2;k<=2;k++){
  const top=frame(p,0,.5+k*.094,44.8,8.18)
  rod(top,cream,0,1.36,0,.066,.098,3.25)
  ball(top,amber,0,3,0,.165,.165,.165,9)
  const m=[red,turq,amber,turq,red][k+2]
  for(const inv of [true,false])surface(top,m,6,3,(u,v)=>[u*2.16,1.42+1.36*v+Math.sin(u*PI)*.23,-.33*Math.sin(u*5)],inv)
 }
}
export function arena(scene,glass){
 const stand=group(scene),awning=group(scene),board=[0,1,2,3].map(banner)
 const lamps=new T.MeshBasicMaterial({color:'#fff9bd'})
 for(let part=0;part<4;part++){
  const n=part%2?24:10
  for(let k=0;k<n;k++){
   const f=(k+.5)/n
   if(part===0&&Math.abs(f-.5)<.188)continue
   const g=frame(stand,part,f,44)
   const w=(part%2?PI*44:52)/n
   box(g,'#26758a',0,4.68,.026,w-.15,8.58,.095)
   for(let j=0;j<3;j++)box(g,j%2?'#79ccc7':'#95ddd8',0,3.04+j*1.608,.107,w-.97,1.32,.16)
   box(g,ivory,w*.5,4.79,.19,.55,9.42,.87)
   box(g,turq,w*.5,1.46,.36,.85,3,1.04)
   box(g,amber,w*.5,2.92,.36,.97,.22,1.17)
   const q=frame(stand,part,k/n,44.51)
   if(part%2){
    for(const [y,h,c] of [[.64,1.3,navy],[7.58,.4,cream],[8.29,1.2,blue],[9.11,.54,ivory]]){
     line(stand,c,at(part,k/n,44.21,y),at(part,(k+1)/n,44.21,y),h*.535,h*.535,10)
    }
   }else for(const [y,h,c] of [[.61,1.26,navy],[7.44,.31,cream],[8.19,1.22,blue],[9.07,.51,ivory]])box(g,c,0,y,.26,w+.08,h,.81)
  }
  const panels=part%2?11:6
  for(let j=0;j<panels;j++){
   surface(stand,board[(j+part)%4],9,1,(u,v)=>at(part,(j+1-.006-.988*u)/panels,31.818,.074+.782*v),true)
  }
  if(part%2){
   for(const t of [.15,.85])illuminate(stand,part,t,lamps)
   canopy(awning,part,.244,.235,part===1?turq:red)
   canopy(awning,part,.484,.23,part===1?amber:turq)
  }
 }
 entry(stand,glass)
 batch(stand,true,true);batch(awning,true,true)
 return {lamps}
}
