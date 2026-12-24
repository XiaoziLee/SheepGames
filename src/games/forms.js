import {portrait,proportions} from './proportions.js'
import {embroider} from './tailoring.js'
import {shellContour,glaze} from './shells.js'
import {tailor} from './egg-details.js'
// Continuous, bind-space contour edits. The face, sideburns, eyelids and all
// alternate mouths use the same deformation so they stay on the cheek surface.
// Dimensions are fractions of each athlete's standing height, not screen pixels.
const profiles={
 //              brow line, eye level, cheek width, chin width, depth, gaze height
 pleasant:       [.972,.638, 1.025,.97, .864,-.024],
 strong:         [.997,.616, 1.033,1.02,.90, .018],
 mei:            [.98, .55,  1.016,.963,.875,-.009],
 lazy:           [.967,.60,  1.035,.99, .863,-.008],
 warm:           [1.01,.68,  1.027,.99, .916,-.023],
 wolf:           [.975,.657, 1.005,.937,.868,-.01],
 mech:           [.982,.60,  1,    .976,.947, 0],
 elder:          [.98, .58,  1.017,.977,.925, 0],
 swimmer:        [.99, .568, 1.068,.93, .886,-.011],
 prince:         [.983,.519, 1.036,.938,.874,-.002],
 princess:       [1,   .511, 1.067,.958,.866, .004]
}
const other=[.987,.59,1.025,.968,.927,0]
const heads=new Set(['Head','Eyes','Focus','Blink','Smile','Breath','Effort'])
const bell=x=>{const s=Math.max(0,1-x*x);return s*s}
const ramp=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
function contour(key,h){
 const [cap,eye,cheek,chin,depth,raise]=profiles[key]||other
 const horn=key==='princess'||key==='prince'
 return (out,k,x,y,z)=>{
  const u=x/h,v=y/h,w=z/h,r=Math.abs(u)
  const front=ramp((w-.026)*6.9),inner=bell(r/.25)*front
  const cheekBand=bell((v-eye+.035)/.156)
  const jaw=ramp((eye-v-.044)/.132)
  const side=ramp((r-.17)/.156)
  let width=cap+(cheek-cap)*cheekBand+(chin-cap)*jaw
  let dy=raise*bell((v-eye)/.157)*front
  let dz=0
  if(key==='pleasant'){
   // Bring the ears inside the outer fleece arc. Keep the tilted forelock.
   width-=.113*side*bell((v-.652)/.223)
   dy+=.017*inner*bell((v-.788)/.086)
   dz=.022*bell((v-.842)/.105)*inner
  }else if(key==='swimmer'){
   // Broader goggles above the eyes and a tapered beard below the jaw.
   width+=.065*front*bell((v-.755)/.109)
   width-=.073*side*cheekBand
   dy+=.012*bell((v-.727)/.108)*front
   dz=.021*inner*bell((v-.758)/.096)-.018*inner*bell((v-.38)/.082)
  }else if(horn){
   // The prince has a swept fringe. The princess has a raised centre curl
   // and a pair of rounded locks hanging below the ears.
   const top=bell((v-.655)/.136)*front
   if(key==='prince'){
    dy+=top*(.017+.028*Math.tanh(u*14))
    width+=.056*side*bell((v-.81)/.14)
    dz=.018*front*bell((v-.704)/.105)
   }else{
    dy+=.026*top*bell(r/.177)-.019*front*bell((r-.21)/.066)*bell((v-.484)/.12)
    width-=.072*side*bell((v-.60)/.168)
    dz=.013*inner*bell((v-.637)/.13)
   }
  }else if(key==='strong'){
   width+=.083*inner*bell((v-eye)/.097)
  }else if(key==='wolf'){
   width-=.062*side;dy+=.011*front*bell((v-.57)/.067)
  }else if(key==='mei'||key==='lazy'){
   width-=.063*side
   dy+=.013*front*bell((v-.782)/.128)
  }
  // Flatten the centre slightly more than the temples, retaining a rounded
  // profile at three-quarter views and a convex surface for the moving eyes.
  out[k]=x*width
  out[k+1]=y+h*dy
  out[k+2]=z*(depth+.035*side)+h*dz
 }
}
// Transform normals with the cofactor of the local deformation gradient.
// This preserves deliberately split edges on gold trim, wool and ink lines.
function sculptPrimitive(profile,bones,positions,normals,joints,name='',colors,second=false){
 const h=2.39*profile.height/100/(.86*profile.scale)
 const shell=profile.key==='sun'||profile.key==='dark'
 const map=second?portrait(profile.key,h,name):shell?shellContour(profile.key):contour(profile.key,h),q=new Float64Array(12),e=.00018
 const mitt=second&&profile.key==='boxwolf'&&/^(石榴红|缎带)/.test(name)
 const parts=bones.map(b=>{
  if(heads.has(b)||shell&&/^(Body|Arm|Elbow|Hand|Thigh|Shin|Foot)/.test(b))return 1
  if(mitt&&/^Hand[LR]$/.test(b))return 1
  if(second&&profile.key==='boar'&&/^(Arm|Elbow|Hand|Thigh|Shin)[LR]$/.test(b))return 1
  return b==='Body'?(second?1:2):0
 })
 if(shell)glaze(profile.key,name,colors,positions)
 let changed=0
 for(let j=0,i=0;j<positions.length;j+=3,i+=4){
  const region=parts[joints[i]]
  if(!region)continue
  const x=positions[j],y=positions[j+1],z=positions[j+2]
  const nx=normals[j],ny=normals[j+1],nz=normals[j+2]
  if(region===2){
   // Gather the waist without changing the arm, leg or prop anchors.
   const t=(y/h-.246)/.155,s=Math.max(0,1-t*t),n=profile.key==='princess'?.065:.036
   const a=1-n*s*s,da=4*n*s*t/(.155*h)
   positions[j]=x*a;positions[j+2]=z*a
   const b=ny*a-da*(nx*x+nz*z),len=Math.sqrt(nx*nx+b*b+nz*nz)||1
   normals[j]=nx/len;normals[j+1]=b/len;normals[j+2]=nz/len
  }else{
   const bone=bones[joints[i]]
   map(q,0,x,y,z,bone);map(q,3,x+e,y,z,bone);map(q,6,x,y+e,z,bone);map(q,9,x,y,z+e,bone)
   for(let m=0;m<3;m++){
    positions[j+m]=q[m]
    for(let n=m+3;n<12;n+=3)q[n]-=q[m]
   }
   const a=nx*(q[7]*q[11]-q[8]*q[10])+ny*(q[10]*q[5]-q[11]*q[4])+nz*(q[4]*q[8]-q[5]*q[7])
   const b=nx*(q[8]*q[9]-q[6]*q[11])+ny*(q[11]*q[3]-q[9]*q[5])+nz*(q[5]*q[6]-q[3]*q[8])
   const c=nx*(q[6]*q[10]-q[7]*q[9])+ny*(q[9]*q[4]-q[10]*q[3])+nz*(q[3]*q[7]-q[4]*q[6])
   const len=Math.sqrt(a*a+b*b+c*c)||1
   normals[j]=a/len;normals[j+1]=b/len;normals[j+2]=c/len
  }
  changed++
 }
 return changed
}
export function sculptModel(model,profile){
 let count=0
 function pass(second){
  model.traverse(o=>{
   if(!o.isSkinnedMesh)return
   const g=o.geometry,{position,normal,skinIndex}=g.attributes
   const changed=sculptPrimitive(profile,o.skeleton.bones.map(b=>b.name),position.array,normal.array,skinIndex.array,o.material.name,g.attributes.color?.array,second)
   if(!changed)return
   position.needsUpdate=normal.needsUpdate=true
   g.computeBoundingBox();g.computeBoundingSphere()
   count+=changed
  })
 }
 pass(false)
 if(proportions[profile.key]){
  embroider(model,profile.key,2.39*profile.height/100/(.86*profile.scale))
  pass(true)
  if(profile.key==='dadi'){
   // Both shapes now follow the final cheek contour. Keep one skinned
   // surface so no lip is visible through the other during applause.
   const smile=model.getObjectByName('细节 · 笑弧 · dadi')
   const cheer=model.getObjectByName('细节 · 欢呼 · dadi')
   const g=smile.geometry
   g.morphTargetsRelative=true
   for(const attr of ['position','normal']){
    const change=cheer.geometry.attributes[attr],rest=g.attributes[attr]
    if(change.count!==rest.count)throw Error('Mismatched smile topology')
    for(let i=0;i<change.array.length;i++)change.array[i]-=rest.array[i]
    change.name='Cheer'
    g.morphAttributes[attr]=[change]
   }
   smile.updateMorphTargets()
   cheer.removeFromParent()
  }
 }
 if(profile.key==='sun'||profile.key==='dark')tailor(model,profile.key)
 return count
}
