import {BufferAttribute,BufferGeometry,Color,DoubleSide,MeshStandardMaterial,SkinnedMesh} from 'three'
const colors=new Map()
function rgb(hex){
 if(!colors.has(hex))colors.set(hex,new Color(hex).toArray().map(v=>Math.round(v*65535)))
 return colors.get(hex)
}

// Batch the small reliefs by material. Every patch lives in bind space and
// has a real joint, including the alternate expression layers in the GLB.
export function reliefBatch(anchor){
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
 return {patch,finish}
}
