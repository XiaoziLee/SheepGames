import {T,V,TAU,PI,random,group,batch,texture,rod,ring,mesh,tube,sheet,box,paint,ball,blob} from './kit.js'
const gold=paint('#ffb212','satin'),amber=paint('#e78019','satin'),cream='#fff3cd',ink='#163957'
function trophy(g){
 const root=group(g,0,.149,1.52)
 rod(root,ink,0,.105,0,.338,.385,.21,36)
 rod(root,gold,0,.229,0,.342,.35,.041,36)
 rod(root,amber,0,.338,0,.137,.243,.187,32)
 rod(root,gold,0,.478,0,.162,.079,.228,32)
 ball(root,gold,0,.41,0,.139,.093,.139)
 const profile=[[.025,.52],[.206,.59],[.349,.66],[.406,.806],[.42,1.155],[.394,1.17],[.368,.833],[.304,.708],[.025,.57]]
 mesh(root,new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),48),gold)
 ring(root,cream,0,1.163,0,.416,.032,54).rotation.x=PI/2
 for(const x of [-1,1])tube(root,gold,[[x*.385,1.082,0],[x*.61,1.053,0],[x*.584,.853,0],[x*.311,.703,0]],.047,28,10)
 const shape=new T.Shape()
 for(let i=0;i<10;i++){
  const r=i%2?.085:.166,x=Math.sin(i*PI/5)*r,y=Math.cos(i*PI/5)*r
  if(!i)shape.moveTo(x,y);else shape.lineTo(x,y)
 }
 shape.closePath()
 mesh(root,new T.ExtrudeGeometry(shape,{depth:.021,bevelSize:.008,bevelThickness:.01,bevelSegments:2}),cream,0,.897,.412)
}
function stand(root,i){
 const h=i?.61:1.078,x=i?1.196:-1.196,color=i?'#5c9cb7':'#ffb236'
 box(root,ink,x,.23,0,2.32,.22,1.92,.088)
 box(root,color,x,.21+h*.5,0,2.27,h,1.88,.099,3)
 box(root,cream,x,h+.224,0,2.34,.116,1.97,.054,3)
 const map=texture(160,160,c=>{
  c.fillStyle='#193d59';c.font='italic 900 126px Arial'
  c.textAlign='center';c.fillText(i+1,74,129)
 })
 sheet(root,new T.MeshBasicMaterial({map,transparent:true}),x,h*.5+.237,.947,i?.55:.75,i?.55:.75)
}
export function ceremony(scene,players,focus){
 const root=group(scene,0,0,-14),base=group(root)
 rod(base,'#2ba6a5',0,.078,0,3.59,3.7,.151,72)
 ring(base,cream,0,.157,0,3.53,.036,76).rotation.x=PI/2
 const places=group(root)
 stand(places,0);stand(places,1);batch(places,true,true);trophy(base)
 blob(root,0,1.52,1.26,1.15,.33,.161)
 batch(base,true,true)
 const rng=random(197)
 const confetti=new T.InstancedMesh(new T.PlaneGeometry(.14,.064),new T.MeshBasicMaterial({side:T.DoubleSide}),142)
 const obj=new T.Object3D()
 const drops=Array.from({length:142},(_,k)=>{
  confetti.setColorAt(k,new T.Color(['#ffb516','#ff6745','#44c3c4','#fffbed','#6656cf'][k%5]))
  return {x:rng()*11-5.5,z:rng()*5.3-3.45,offset:rng()*11,speed:1.07+rng()*1.33,twirl:rng()*10}
 })
 root.add(confetti);confetti.frustumCulled=false
 root.visible=false
 function frame(time,aspect,won,draw=false){
  places.visible=!draw
  root.visible=true
  for(const [i,a] of players.entries()){
   const first=i===(won||draw?0:1)
   a.root.position.set(first?-1.196:1.196,draw?.162:first?1.369:.901,-14)
   a.root.rotation.y=-PI*.5+(first?.191:-.212)
   a.pose(time,0,0,draw?.04:first?.83+.14*Math.sin(time*5):.04)
  }
  const target=V(0,draw?1.43:1.99,-14),fov=32
  const span=Math.max(7.42,5.75/aspect)
  const eye=V(.055,.189,1).setLength(span/(2*Math.tan(fov*PI/360)))
  focus(eye.add(target),target,fov)
  drops.forEach(({x,z,offset,speed,twirl},k)=>{
   const q=time*speed+offset
   obj.position.set(x+.38*Math.sin(q*2),7.6-q%8.5,z)
   obj.rotation.set(q*2,q*twirl*.8,q*3);obj.updateMatrix()
   confetti.setMatrixAt(k,obj.matrix)
  })
  confetti.instanceMatrix.needsUpdate=true
 }
 return {root,frame}
}
