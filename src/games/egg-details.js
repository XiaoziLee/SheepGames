import {BufferAttribute,BufferGeometry,Color,DoubleSide,MeshStandardMaterial,SkinnedMesh} from 'three'
import {surface} from './shells.js'

const {sin,cos,PI,sqrt,abs,max}=Math
const tau=2*PI
const mix=(a,b,t)=>a+(b-a)*t
const sq=t=>sqrt(max(0,1-t*t))
const colors=new Map()
function rgb(hex){
 if(!colors.has(hex))colors.set(hex,new Color(hex).toArray().map(v=>Math.round(v*65535)))
 return colors.get(hex)
}

// Batch the small reliefs by material. Every patch lives in bind space and
// has a real joint, including the alternate expression layers in the GLB.
function workshop(key,anchor){
 const skeleton=anchor.skeleton,names=skeleton.bones.map(b=>b.name)
 const batches=new Map()
 function patch(name,bone,paint,cols,rows,sample){
  let b=batches.get(name)
  if(!b){b={points:[],colors:[],joints:[],weights:[],index:[]};batches.set(name,b)}
  const id=names.indexOf(bone)
  if(id<0)throw Error('Missing joint '+bone)
  // Share pinched tips and the repeated end of a circle. Degenerate
  // triangles here would leave a dark seam under the toon shader.
  const weld=new Map(),grid=[]
  function triangle(a,c,d){
   if(a!==c&&c!==d&&d!==a)b.index.push(a,c,d)
  }
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const u=i/cols,v=j/rows,[x,y,z,tint=paint]=sample(u,v)
   const key=[x,y,z].map(t=>Math.round(t*1e6)).join()
   if(!weld.has(key)){
    weld.set(key,b.points.length/3)
    b.points.push(x,y,z)
    b.colors.push(...rgb(tint),65535)
    b.joints.push(id,0,0,0);b.weights.push(255,0,0,0)
   }
   const n=grid.push(weld.get(key))-1
   if(i&&j){
    triangle(grid[n-cols-2],grid[n-cols-1],grid[n])
    triangle(grid[n-cols-2],grid[n],grid[n-1])
   }
  }
 }
 function finish(){
  for(const [name,b] of batches){
   const g=new BufferGeometry()
   g.setAttribute('position',new BufferAttribute(Float32Array.from(b.points),3))
   g.setAttribute('color',new BufferAttribute(Uint16Array.from(b.colors),4,true))
   g.setAttribute('skinIndex',new BufferAttribute(Uint8Array.from(b.joints),4))
   g.setAttribute('skinWeight',new BufferAttribute(Uint8Array.from(b.weights),4,true))
   g.setIndex(b.index);g.computeVertexNormals()
   const m=new MeshStandardMaterial({name,side:DoubleSide,vertexColors:true,roughness:.69})
   const o=new SkinnedMesh(g,m)
   o.name=name
   o.bind(skeleton,anchor.bindMatrix)
   anchor.parent.add(o)
  }
 }
 const face=(x,y,d)=>[x,y,surface(key,x,y)+d]
 // Draw a variable-width strip between two contours and drape its interior
 // over the shell. The whole patch follows the animated surface at all yaw angles.
 function strip(name,bone,paint,d,sample,cols=26,rows=5){
  patch(name,bone,paint,cols,rows,(u,v)=>{
   const [x,y]=sample(u,v)
   return face(x,y,d)
  })
 }
 function oval(name,bone,paint,x,y,w,h,a,d){
  strip(name,bone,paint,d,(u,v)=>{
   const t=sin(PI*(u-.5)),px=t*w,py=h*sq(t)*(v*2-1)
   return [x+px*cos(a)-py*sin(a),y+px*sin(a)+py*cos(a)]
  },22,9)
 }
 return {patch,strip,oval,finish}
}

const mouth='蛋壳 · 口腔',lip='蛋壳 · 唇线'
function actions({strip,oval},dark){
 const y=dark?1.278:1.846,x=dark?.036:0
 const ink=dark?0x22162d:0x512215
 oval(mouth,'Breath',ink,x,y,.102,.14,0,.024)
 oval(mouth,'Breath',0x411a22,x,y,.091,.126,0,.03)
 oval(mouth,'Breath',0xff9a85,x,y-.077,.056,.036,0,.037)
 strip(lip,'Effort',ink,.023,(u,v)=>{
  const t=u*2-1
  return [x+.159*t,y+.031*(1-t*t)+.012*t+.039*(v-.5)*sq(t)]
 })
}

function sunny(w){
 const {oval,strip}=w,ink=0x562e1b
 const eyes='蛋壳 · 眉睫',blush='蛋壳 · 颊红'
 for(const s of [-1,1]){
  // Low, almost straight chocolate lids and a much thinner, separate brow.
  for(const bone of ['Eyes','Blink','Focus']){
   const focus=bone==='Focus',blink=bone==='Blink'
   strip(eyes,bone,ink,.029,(u,v)=>{
    const t=2*u-1,edge=sqrt(sq(t))
    const y=2.101+(focus?.057*t+.028:blink?-.022:.003)+.007*(1-t*t)
    return [s*(.178+.122*t),y+(v-.5)*(blink?.027:.076)*edge]
   })
   strip(eyes,bone,ink,.025,(u,v)=>{
    const t=2*u-1
    return [s*(.11+.063*t),2.242+.011*t+.017*t*t+(focus?.021*t:0)+.016*(v-.5)*sq(t)]
   })
  }
  oval(blush,'Head',0xffcca6,s*.344,2.008,.091,.047,s*.062,.012)
  oval(blush,'Head',0xffae89,s*.344,2.008,.076,.038,s*.062,.017)
 }
 // A laugh with a long peach tongue. The upper lip has a small central peak.
 strip(mouth,'Smile',0x1b0b0d,.026,(u,v)=>{
  const t=2*u-1
  const top=2.014-.027*abs(sin(PI*t))-.013*t*t
  return [.165*t,top-.356*(1-v)*sqrt(sq(t))]
 },36,13)
 for(const rim of [true,false]){
  strip(mouth,'Smile',rim?0x874722:0xffb28d,rim?.033:.04,(u,v)=>{
   const t=sin(PI*(u-.5)),r=sq(t)
   return [(rim?.137:.13)*t-.02*r*(1-v),1.706+(rim?.132:.124)*r*(2*v-1)]
  },30,10)
 }
 // Two reflected flecks on the crown, outside the expression layers.
 oval('蛋壳 · 柔光','Head',0xfffef2,-.209,2.312,.128,.025,.36,.019)
 oval('蛋壳 · 柔光','Head',0xfffef2,-.361,2.232,.042,.019,.61,.018)
 actions(w,false)
}

function glasses({patch,strip}){
 const lens='蛋壳 · 镜面',wire='蛋壳 · 黑曜石',curl='蛋壳 · 镀银涡纹',brow='蛋壳 · 灰眉'
 const cy=1.516,ink=0x21192b
 const plane=(x,y)=>.666-.34*x*x-.292*(y-cy)
 for(const s of [-1,1]){
  const cx=s*.154
  // Opaque porcelain lenses, tiny rolled frames, two separate silver spirals.
  patch(lens,'Head',0xfbfbff,42,8,(u,v)=>{
   const dx=.118*v*cos(tau*u),dy=.112*v*sin(tau*u),x=cx+dx,y=cy+dy
   return [x,y,plane(x,y)+.012*(1-v*v),v>.82?0xe3e1ed:0xfffefd]
  })
  patch(wire,'Head',ink,48,8,(u,v)=>{
   const r=.01*cos(tau*v),x=cx+(.119+r)*cos(tau*u),y=cy+(.113+r)*sin(tau*u)
   return [x,y,plane(x,y)+.011*sin(tau*v)]
  })
  patch(curl,'Head',0x888696,92,3,(u,v)=>{
   const a=4.64*PI*u+.12,r=.008+.094*u+(v-.5)*(.012+.004*u)
   const x=cx+s*r*cos(a),y=cy+r*sin(a)
   return [x,y,plane(x,y)+.017-.012*(r/.118)**2]
  })
  // The side pieces curve back around the temples rather than floating
  // beside the face in profile.
  patch(wire,'Head',ink,26,4,(u,v)=>{
   const x=s*(.273+.343*sin(1.57*u)),y=cy+.018*u+.018*(v-.5)
   return [x,y,mix(.641,.087,u**1.54)]
  })
  for(const bone of ['Eyes','Focus','Blink']){
   strip(brow,bone,0xa6a3a4,.034,(u,v)=>{
    const k=bone==='Focus'?.048:bone==='Blink'?-.027:0
    const t=u*u,h=(v-.5)*(.102*(1-u)**.61+.009)
    return [s*(.064+.168*u+.016*t-h*.69),1.616+.074*u+.098*t+k*(u-.38)+h*.72]
   },20,4)
  }
 }
 patch(wire,'Head',ink,12,3,(u,v)=>{
  const x=(u-.5)*.068,y=cy+.019+.009*sin(PI*u)+.018*(v-.5)
  return [x,y,plane(x,y)-.01]
 })
}

function grin(w){
 const {strip}=w
 for(const outer of [true,false]){
  strip(outer?lip:'蛋壳 · 牙齿','Smile',outer?0x25182b:0xfffdf8,outer?.024:.031,(u,v)=>{
   const t=sin(PI*(u-.5))
   const x=.119+t*(outer?.216:.203)
   const y=1.284+.064*t+.018*sin(PI*t)
   return [x,y+(v-.5)*(outer?.133:.112)*sqrt(sq(t))*(1+.21*t)]
  },36,8)
 }
 strip(lip,'Smile',0x6b5972,.037,(u,v)=>{
  const t=2*u-1
  return [.119+.198*t,1.283+.064*t+.018*sin(PI*t)+.01*(v-.5)*sq(t)]
 })
 actions(w,true)
}

function topHat({patch}){
 const hat='蛋壳 · 高礼帽'
 // A single turned section from the underside of the brim up to the
 // recessed crown. The brim curls upward at the temples.
 const rim=[
  [.002,1.823,0x17131f],[.528,1.816,0x191621],[.567,1.822,0x201c27],
  [.578,1.835,0x232129],[.579,1.846,0x39353f],[.559,1.858,0x413c45],
  [.319,1.863,0x312e35],[.296,1.869,0x1c1920],[.29,1.91,0x211f24],
  [.28,1.97,0x1c1b21],[.281,2.048,0x211f22],[.307,2.21,0x242224],
  [.358,2.38,0x242225],[.401,2.473,0x1e1c20],[.402,2.49,0x37333d],
  [.392,2.498,0x514c58],[.362,2.5,0x3e3945],[.355,2.495,0x38343a],
  [.002,2.493,0x353038]
 ]
 patch(hat,'Head',0x201d24,64,rim.length-1,(u,v)=>{
  const i=Math.round(v*(rim.length-1)),[r,h,c]=rim[i]
  const x=r*sin(tau*u),z=r*cos(tau*u)
  const brim=i<7
  return [x-.158*(h-1.83)-.018,h+x*(brim?.09:.16)+(brim?.18*x*x-.043*z:0),z*.95-.034,c]
 })
}

function mantle({patch}){
 const name='蛋壳 · 紫檀披风'
 // The folds hang from a continuous shoulder yoke. Cut six points into
 // the lower edge and bring the outer corners forward around the sides.
 patch(name,'Body',0x211528,84,26,(u,v)=>{
  const a=(u-.5)*PI,t=sin(a),c=cos(a),edge=abs(t)
  const crease=cos(12*PI*u)
  const scallop=.13*sqrt(max(0,(1-crease)*.5))
  const x=t*(.639+.379*v+.045*v*v+.019*crease*v)
  const y=mix(1.58-.115*c,.428-.034*edge+scallop+.047*sin(3*a),v)
  const z=-.098-(.529+.225*v+.089*sin(PI*v))*c-.118*v-.064*crease*v
  const color=v>.947?0x603363:crease<-.22?0x201529:crease>.68?0x452453:0x311939
  return [x,y,z,color]
 })
 // High, flared collar with a violet lining and sharp black triangular tips.
 for(const s of [-1,1]){
  patch(name,'Body',0x14101e,20,10,(u,v)=>{
   const x=s*mix(.427+.374*u,.52+.307*u,v)
   const y=mix(1.47-.427*u,1.562+.138*u,v)
   const z=mix(-.543+.58*u,-.586+.4*u,v)+.056*sin(PI*u)
   return [x,y,z,v>.94?0x4e3658:u<.82?0x271731:0x100e19]
  })
 }
}

// Keep the original hands, feet, props and animation tracks. Mixed source
// primitives (e.g. the ink for both limbs and eyes) are split by joint.
function retain(mesh,test){
 const src=mesh.geometry,skin=src.attributes.skinIndex,bones=mesh.skeleton.bones
 const map=new Map(),ix=[]
 for(const vertex of src.index.array){
  if(!test.test(bones[skin.getX(vertex)].name))continue
  if(!map.has(vertex))map.set(vertex,map.size)
  ix.push(map.get(vertex))
 }
 if(!ix.length){mesh.removeFromParent();return}
 if(ix.length%3)throw Error('Mixed-joint face in '+mesh.name)
 const g=new BufferGeometry()
 for(const [key,a] of Object.entries(src.attributes)){
  const n=a.itemSize,dst=new a.array.constructor(map.size*n)
  for(const [i,j] of map)dst.set(a.array.subarray(n*i,n*i+n),n*j)
  g.setAttribute(key,new BufferAttribute(dst,n,a.normalized))
 }
 g.setIndex(ix)
 mesh.geometry=g
 mesh.material.name='蛋壳 · '+mesh.material.name
}

export function tailor(model,key){
 const dark=key==='dark',pieces=[]
 model.traverse(o=>{if(o.isSkinnedMesh)pieces.push(o)})
 const shell=pieces.find(o=>o.material.name.includes('杏桃'))
 const w=workshop(key,shell)
 for(const mesh of pieces){
  const m=mesh.material,n=m.name
  if(n.includes('眉睫')){
   retain(mesh,/^(Arm|Elbow|Thigh|Shin)/)
   m.name='蛋壳 · 四肢'
   m.color.set(dark?0x21152b:0x764211)
  }else if(n.includes('眼白')){
   retain(mesh,/^(Hand|Foot)/)
  }else if(n.includes('紫檀')){
   retain(mesh,/^Hand/)
   m.color.set(0x7069b6)
  }else if(n.includes('暖杏')){
   retain(mesh,/^(Body|Racket)/)
  }else if(/眼神光|镀银|虹膜|眼缘|口腔|眼线|舌|牙 •|黑曜石|蛋壳浅斑/.test(n)){
   mesh.removeFromParent()
  }
 }
 shell.material.name=dark?'蛋壳 · 紫晶':'蛋壳 · 暖杏'
 if(dark){topHat(w);glasses(w);grin(w);mantle(w)}
 else sunny(w)
 w.finish()
}
