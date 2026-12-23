// Bake a short-range sky visibility term in bind space. The runtime keeps the
// original GLBs verbatim and interpolates a single byte per shaded vertex.
export function bakeContact(bytes,gltf){
 const bin=28+bytes.readUInt32LE(12),types={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array}
 function read(id){
  const a=gltf.accessors[id],v=gltf.bufferViews[a.bufferView]
  if(v.byteStride||a.sparse)throw Error('Unexpected layout in athlete geometry')
  return new types[a.componentType](bytes.buffer,bytes.byteOffset+bin+(v.byteOffset||0)+(a.byteOffset||0),a.count*({VEC3:3,VEC4:4,SCALAR:1}[a.type]))
 }
 const positions=[],normals=[],tri=[],spans=[]
 const bones=gltf.skins[0].joints.map(j=>gltf.nodes[j].name)
 const excluded=/^(Ball|Racket|Shuttle|Glove|Eyes|Blink|Smile|Breath|Effort|Focus)/
 for(const m of gltf.meshes)for(const p of m.primitives){
  const name=gltf.materials[p.material].name
  if(/眉|睫|眼|舌|瞳|牙|口腔|虹膜|笑弧|反射|颊光|鼻头|鼻尖|^运动 ·|^拍线|^拳套|^排球/.test(name))continue
  const start=positions.length/3
  const a=p.attributes,xyz=read(a.POSITION),nor=read(a.NORMAL),joints=read(a.JOINTS_0),ix=read(p.indices)
  if(excluded.test(bones[joints[0]]))continue
  spans.push({name,start,n:xyz.length/3})
  for(let i=0;i<xyz.length;i++){positions.push(xyz[i]);normals.push(nor[i])}
  for(let k=0;k<ix.length;k+=3){
   if(!excluded.test(bones[joints[ix[k]*4]]))tri.push(start+ix[k],start+ix[k+1],start+ix[k+2])
  }
 }
 const count=positions.length/3,N=448,D=56
 const x=new Float32Array(count),y=x.slice(),z=x.slice(),total=x.slice(),blocked=x.slice()
 const depth=new Float32Array(N*N)
 // Uniform spherical Fibonacci directions. Resolve nearest surfaces on the
 // orthographic grid, then integrate with a cosine-weighted hemisphere.
 for(let j=0;j<D;j++){
  const t=2.399963229728653*j,ny=1-2*(j+.5)/D,r=Math.sqrt(1-ny*ny)
  const ux=Math.cos(t),uz=Math.sin(t),nx=-uz*r,nz=ux*r
  depth.fill(-9)
  for(let i=0;i<count;i++){
   const a=positions[i*3],b=positions[i*3+1]-1.415,c=positions[i*3+2],f=c*ux-a*uz
   x[i]=(a*ux+c*uz)*N*.264+N*.5
   y[i]=(b*r-f*ny)*N*.264+N*.5
   z[i]=f*r+ny*b
  }
  for(let k=0;k<tri.length;k+=3){
   const a=tri[k],b=tri[k+1],c=tri[k+2]
   const dx=x[b]-x[a],dy=y[b]-y[a],ex=x[c]-x[a],ey=y[c]-y[a],det=dx*ey-dy*ex
   if(Math.abs(det)<1e-6)continue
   const loX=Math.max(0,Math.ceil(Math.min(x[a],x[b],x[c]))),hiX=Math.min(N-1,Math.max(x[a],x[b],x[c])|0)
   const loY=Math.max(0,Math.ceil(Math.min(y[a],y[b],y[c]))),hiY=Math.min(N-1,Math.max(y[a],y[b],y[c])|0)
   const s=ey/det,u=-dy/det,dz=z[b]-z[a],ez=z[c]-z[a]
   for(let v=loY;v<=hiY;v++){
    let p=(loX-x[a])*s-(v-y[a])*ex/det,q=(loX-x[a])*u+(v-y[a])*dx/det
    for(let h=loX;h<=hiX;h++,p+=s,q+=u)if(p>=0&&q>=0&&p+q<=1){
     const at=v*N+h,d=z[a]+p*dz+q*ez
     if(d>depth[at])depth[at]=d
    }
   }
  }
  for(let i=0;i<count;i++){
   const w=nx*normals[3*i]+ny*normals[3*i+1]+nz*normals[3*i+2]
   if(w<.06)continue
   const dz=depth[Math.round(y[i])*N+Math.round(x[i])]-z[i]
   total[i]+=w
   if(dz>.007+.003/w)blocked[i]+=w*(.34+.66/(1+dz*3.8))
  }
 }
 for(let i=0;i<count;i++)blocked[i]/=Math.max(total[i],1)
 // Smooth along triangle edges only, without bleeding between separate curls.
 const sum=x,weight=y
 sum.fill(0);weight.fill(0)
 for(let i=0;i<tri.length;i+=3){
  const a=tri[i],b=tri[i+1],c=tri[i+2]
  sum[a]+=blocked[b]+blocked[c];sum[b]+=blocked[c]+blocked[a];sum[c]+=blocked[a]+blocked[b]
  weight[a]+=2;weight[b]+=2;weight[c]+=2
 }
 const data={}
 for(const {name,start,n} of spans){
  const out=Buffer.alloc(n)
  for(let v=0;v<n;v++){
   const i=v+start,cover=.61*blocked[i]+.39*sum[i]/Math.max(1,weight[i])
   out[v]=Math.min(255,Math.round(cover*255))
  }
  data[name]=out.toString('base64')
 }
 return data
}
