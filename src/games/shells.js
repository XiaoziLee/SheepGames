// Work directly on the two supplied skinned meshes. Coordinates are GLB
// bind-space units. Each accessory stays on the original animated joint.
const {abs,max,min,sign,sin,cos}=Math
const clamp=t=>min(1,max(0,t))
export function shellContour(key,name){
 const dark=key==='dark',cy=dark?1.30:1.432,ry=dark?.844:.984
 const spot=name.startsWith('蛋壳浅斑')?Number(name.slice(-1)):-1
 const arc=1.94+.15*spot
 const curve=(x,y)=>.652*max(.0001,1-abs(x/.772)**2.08-abs((y-cy)/ry)**2.08)**(1/2.08)
 const feather=y=>clamp((y-.24)/.93)
 return (out,k,x,y,z,bone)=>{
  const side=sign(x)
  let X=x,Y=y,Z=z
  if(bone==='Head'&&dark&&/黑曜石|镀银/.test(name)){
   // Tilt the lenses toward the temples. The silver curls live just
   // above the rims and do not share the pupils' blink animation.
   X=side*.218+(x-side*.244)*1.32
   Y=1.489+(y-1.516)*1.30
   Z=.758+1.28*(z-.696)-.36*X*X
  }else if(bone==='Head'&&dark&&/眉睫|紫檀/.test(name)){
   const brim=clamp((2.115-y)/.092)
   X=x*(1.13+.095*brim)+.095*(y-2.02)
   Z=z*(1.135+.11*brim)
   Y=y+.014*brim-.06*x-.023*clamp((y-2.17)/.39)
  }else if(bone==='Body'&&dark&&name.includes('紫檀')){
   // Open the two cape panels around the widest part of the shell.
   const t=feather(y)
   X=x*(1.12+.065*(1-t))
   Z=z-.53+.19*t-.066*cos(8*x)
   Y=y+.16*t+.088*abs(x)**2
  }else if(bone==='Head'||/^(Eyes|Focus|Blink|Smile|Breath|Effort)$/.test(bone)){
   if(spot>=0){
    const size=spot%3===0?1.83:1.39
    X=.62*sin(arc)+size*(x-.62*sin(arc))
    Y=1.492+ry*.8*cos(arc)+size*(y-1.492-ry*.8*cos(arc))
    Z=curve(X,Y)+.009+size*(z-curve(x,y))
   }else if(bone!=='Head'){
    const mouth=/Smile|Breath|Effort/.test(bone)
    if(mouth){
     X=x*(dark?1.18:1.22)
     Y=dark?1.18+(y-1.22)*1.21:1.368+(y-1.515)*1.28
    }else if(dark){
     X=x*.938
     Y=y-.026
    }else{
     X=side*.274+1.15*(x-side*.304)
     Y=1.662+1.065*(y-1.83)
    }
    // Reproject eyes and all three interchangeable mouths along the
    // shell normal's depth axis, retaining their original layer order.
    Z=z+curve(X,Y)-curve(x,y)+(mouth?.011:.008)
   }
   const t=(Y-cy)/ry
   X*= (dark?.987:1.012)-(dark?.135:.181)*t-.051*t*t
   Z*= (dark?1.084:1.106)-(dark?.117:.153)*t-.054*t*t
  }else if(bone==='Body'){
   X*=.83;Z*=.86;Y=.866+(y-.866)*.76
  }else if(/^(Arm|Elbow|Hand)/.test(bone)){
   const wrist=clamp((.968-y)/.556)
   const line=side*(.54+.2*wrist)
   const hand=bone.startsWith('Hand')
   X=line+(x-line)*(hand?1.32:1.19)+side*.077*wrist
   Z=.061+(z-.061)*(hand?1.29:1.17)
   if(hand)Y=.44+(y-.44)*1.12
  }else if(/^(Shin|Thigh|Foot)/.test(bone)){
   const shoe=bone.startsWith('Foot')
   X=side*.26+(x-side*.26)*(shoe?1.15:1.18)
   Z=z*(shoe?1.12:1.17)
   if(shoe)Y=y*1.13
  }
  out[k]=X;out[k+1]=Y;out[k+2]=Z
 }
}

// Repaint the original vertex colours, preserving the cheeks and gradients.
// The exported files and the runtime both use the same 16-bit colour data.
export function glaze(key,name,rgba){
 if(!rgba||!['sun','dark'].includes(key)||!name.includes('杏桃'))return
 const day=key==='sun'
 const from=day?[1,.77583,.52099]:[.08438,.02217,.25016]
 const to=day?[1,.891,.681]:[.087,.031,.29]
 for(let i=0;i<rgba.length;i+=4)for(let j=0;j<3;j++){
  const delta=rgba[i+j]/65535-from[j]
  rgba[i+j]=Math.round(clamp(to[j]+delta*(day?1.24:1))*65535)
 }
}
