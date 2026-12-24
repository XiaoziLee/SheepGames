// All measurements use the athlete's own standing height, including hats.
// The vertical origin is the soles. Eye and jaw levels are in percent.
// The following five factors shape the crown, cheeks, lower jaw, depth and
// space between the eyes. Then come gaze lift, waist, shoulders and face tint.
export const proportions={
 pleasant: [62,41, 1.01,1.015,.956,.975,1.079,-.85,.96,1.03,0xffd6b7],
 strong:   [64,42, 1.01,1.014,1.004,.96,1.044,-1.32,.976,1.096,0xbb895d],
 wolf:     [65,39, .962,1.024,.967,.986,1.035,-2.85,.95,1.034,0x7e7c80],
 mech:     [59,40, .97,.933,.955,.962,.948,-1.15,1.01,1.068,0xeab68f],
 mei:      [54,35, 1.064,1.018,.933,.966,1.056,-.42,.918,.971,0xffc9b6],
 lazy:     [61,30, .979,1.015,1.039,1.018,1.034,-1.06,1.065,1.02,0xffd7b4],
 warm:     [65,40, .976,.986,.986,.968,1.065,-3.75,1.1,1.061,0xffd2b3],
 elder:    [64,37, .967,.94,.914,.948,1.065,-2.39,.984,.928,0xfbc99f],

 swimmer:  [55,36, 1.058,1.076,.888,.949,1.038,-1.17,.936,1.071,0xffd2ae],
 prince:   [52,37, .971,1.022,.925,.98,.96,-1.73,.929,1.022,0xc99d79],
 princess: [51,35, .997,1.068,.932,.967,1.10,-1.86,.907,.958,0xcd9a7d],
 xiaodao:  [52,34, .936,1.045,.978,.956,1.101,-1.81,.944,.963,0xffdcbb],
 daoyang:  [56,37, 1.044,1.081,.915,.968,1.048,-1.09,1.083,1.065,0xc69572],
 coach:    [53,35, .954,1.018,1.145,.924,1.009,-.26,1.065,1.05,0xc59a7c],
 ben:      [55,37, .942,.989,.895,.966,1.071,-.53,.915,1.063,0xb19071],
 huyou:    [56,39, 1.048,1.063,.946,.944,1.047,-1.56,1.028,.964,0xc09676],
 blackgoat:[76,45, 1.038,1.061,1.071,.974,1.024,-1.04,.989,1.072,0x60564f],
 ramchief: [60,39, .942,.98,.962,.961,1.075,-1.47,1.022,1.046,0xe3a679],
 ramplayer:[61,41, .978,1.041,1.027,.992,1.08,-1.96,.972,1.084,0xd6a06f],
 mechlead: [61,40, .91,.937,.939,.95,.951,-1.26,.952,.984,0xffd4b9],
 flower:   [61,39, 1.071,1.057,.986,.96,1.068,-1.86,.904,.955,0xfbc3ac],
 angel:    [58,37, 1.051,1.025,.982,.941,1.034,-1.31,.942,.991,0xffd1ae],
 plane:    [56,37, .949,1.024,.965,.969,1.053,-1.38,.941,.98,0xffd0aa],
 slim:     [59,40, .965,.975,.907,.947,.987,-1.12,.86,.926,0xffdcb9],
 dadi:     [61,39, 1.015,1.079,1.014,.973,1.078,-1.23,.971,.992,0xffddbc],
 suo:      [62,40, .97,.959,.983,.961,.976,-1.14,1.028,1.013,0xffd9c1],
 ying:     [62,39, .962,.994,1.036,.96,.978,-1.83,1.004,1.015,0xecba94],

 redwolf:  [60,39, .919,.934,.914,.941,.952,-1.82,.872,.967,0x7e7c82],
 littlewolf:[64,38,.98,1.052,1.065,.976,1.136,-3.75,1.03,1.045,0x908d95],
 banana:   [68,45, 1.026,1.114,1.168,.981,1.063,-2.67,1.466,1.445,0x727276],
 night:    [66,44, .945,.987,.9,.965,1.046,-2.26,.94,1.046,0x79767b],
 uncle:    [67,45, 1.013,1.054,1.071,.952,.99,-2.51,1.111,1.053,0x797578],
 boxwolf:  [66,46, .959,1.034,1.045,.991,1.064,-1.17,.933,1.128,0x7a7678],
 whitewolf:[66,45, .937,.948,.837,.972,.974,-1.92,.898,.966,0x79767a],
 wizard:   [66,44, 1.024,1.038,.96,.949,1.012,-3.07,1.068,.993,0x79747d],
 knives:   [64,43, .958,1.043,1.031,.993,1.104,-2.07,.982,1.11,0x7b777a],
 fork:     [64,43, 1.036,.961,.886,.958,1.025,-1.55,.934,1.038,0x79767b],

 elephant: [73,48, 1.06,1.094,1.081,.991,1.045,-1.59,1.046,1.097,0x9a7958],
 duck:     [77,47, .975,1.068,.977,.972,1.029,-1.42,.946,.993,0xfff5c1],
 rabbit:   [64,34, .946,1.006,.969,.993,1.029,-.85,.956,1.04,0xf4f3ee],
 egg:      [63,21, .886,1.103,1.162,.904,1.067,-2.61,.884,.968,0xfffef5],
 toad:     [78,44, .945,.931,1.033,.965,1.032,-2.68,1.229,1.146,0xa69959],
 tiger:    [74,50, 1.033,1.058,1.012,1.032,1.061,-1.65,.934,1.142,0xffcb45],
 bull:     [74,49, 1.032,.952,.976,1.026,1.056,-1.17,.96,1.163,0x575659],
 boar:     [71,43, .801,1.005,.911,1.008,1.046,-2.06,1.36,1.17,0xa36d3d],
 hippo:    [79,54, 1.019,1.074,1.097,1.007,1.05,-1.87,1.096,1.059,0xb2bfc0],
 rhino:    [79,54, .971,1.037,1.068,1.012,.934,-1.66,1.044,1.096,0xcccace],
 frog:     [74,43, .873,.89,.963,.955,.974,-1.61,1.08,1.02,0xbfe6df]
}

const pointedEars=new Set(['night','uncle','knives','fork','boxwolf','whitewolf','redwolf','wolf'])
const {abs,min,max,sign,sin,PI}=Math
const ramp=t=>{const s=min(1,max(0,t));return s*s*(3-2*s)}
const mix=(a,b,u)=>a+(b-a)*u
const hill=t=>max(0,1-t*t)**2

// Warp the head, eyelids, mouths, hair and attached reliefs in the same
// coordinate frame. The paw-print mitts are separate from the boxing props.
export function portrait(key,h,name){
 const [eye,jaw,cap,cheek,chin,depth,spread,lift,waist,chest]=proportions[key]
 const scale=h/100
 const nose=/鼻头|亮黑|眼神光/.test(name)
 const horn=/角质|栗棕|棕角|生长纹/.test(name)
 const helmet=/镀银|精钢|生长纹|头盔/.test(name)
 const fleece=name.startsWith('云白')
 const noseScale=({suo:.752,ying:.979,pleasant:1.05,strong:1.21,wolf:1.11,warm:1.11,swimmer:1.36,princess:1.22,daoyang:1.53,coach:1.27,ben:1.39,huyou:1.54,ramchief:1.2,redwolf:.79,littlewolf:.92,banana:1.081,uncle:1.29,night:1.27,boxwolf:1.32,whitewolf:1.29,wizard:1.15,knives:1.2,fork:1.19,tiger:1.44})[key]||1
 return (out,k,X,Y,Z,bone)=>{
  const x=X/scale,y=Y/scale,z=Z/scale,r=abs(x)
  if(key==='boar'&&/^(Arm|Elbow|Hand|Thigh|Shin)/.test(bone)){
   // Slim limbs around their own axes without moving the contact joints.
   const leg=/^(Thigh|Shin)/.test(bone),hand=bone.startsWith('Hand')
   const axis=leg?8.94:hand?24.48:24.24-.291*(y-18)
   const z0=leg?0:hand?3.88:3.24-.11*(y-25)
   const factor=leg?.61:hand?.77:.64
   out[k]=sign(x)*mix(axis,r,factor)*scale
   out[k+1]=hand?mix(17,y,.84)*scale:Y
   out[k+2]=mix(z0,z,factor)*scale
   return
  }
  if(bone==='HandR'||bone==='HandL'){
   // Inflate around the wrist, preserving the contact position of the thumb.
   out[k]=(sign(x)*24+(x-sign(x)*24)*1.77)*scale
   out[k+1]=(13.83+(y-13.04)*1.54)*scale
   out[k+2]=(5.33+(z-4.1)*1.8)*scale
   return
  }
  if(bone==='Body'){
   // Preserve the belt's position relative to the hips.
   const belt=ramp((y-7)/10)*(1-ramp((y-39)/14))
   const width=mix(waist,chest,ramp((y-19)/19))
   out[k]=X*mix(1,width,belt);out[k+1]=Y;out[k+2]=Z*mix(1,.4+.6*width,belt)
   if(key==='boar')out[k+2]*=1-.24*ramp((y-28)/14)
   return
  }
  const front=ramp((z-3)/13),face=hill((y-eye)/18)*front
  const high=ramp((y-eye-1)/19),low=ramp((eye-y-2)/(eye-jaw))
  const edge=ramp((r-15)/13),outer=1-hill(r/24)
  let w=mix(mix(cheek,chin,low),cap,high)
  w=mix(w,spread,face*(1-outer*.68))
  let sx=0,dy=lift*face,dz=0
  const fringe=hill((y-eye-13)/13)*front,hair=hill((y-88)/17)
  const muzzle=hill((y-eye+10)/10)*front
  const mask=front*(1-edge*.74)*hill((y-eye+4)/27)
  if(key!=='egg')dy+=mask*(1.82-.79*lift)
  if(nose&&bone==='Head'&&(key!=='swimmer'||y<61))w*=noseScale
  if(pointedEars.has(key)){
   // Keep both layers of each ear together as the tip leans outwards.
   const tip=ramp((y-78)/18)*ramp((r-11)/10)
   sx+=sign(x)*3.18*tip
   dy+=2.21*tip
  }
  switch(key){
   case 'pleasant':
    // The long, swept forelock falls to one side of the bell.
    sx+=.74*fringe*hill(x/15);dy+=1.66*fringe*hill((x+5)/11)
    w+=.06*high+.049*low
    dz+=1.55*fringe;dy+=3.1*edge*hair
    if(horn){w*=1+.17*high;dy+=7.4*edge;dz+=4.4}
    if(nose&&bone==='Head')sx-=1.65
    break
   case 'strong':
    dy+=.85*face*hill(r/14)-1.59*edge*hair;dz+=1.46*muzzle
    if(horn){w*=1+.24*high;dy+=8.2*edge;dz+=4}
    if(name.startsWith('眉峰'))dy+=2.23
    if(nose&&bone==='Head')dy-=.86
    break
   case 'wolf':
    w+=.022*low+.063*edge*face
    if(nose&&bone==='Head'){sx-=4.13;dy-=1.57}
    if(/耳廓|耳内/.test(name))w*=1.13
    sx-=2.78*hair*(1-edge);dy+=.117*x*hair*(1-edge)
    dz+=1.47*muzzle;dy-=1.44*edge*hill((y-54)/17);break
   case 'mech':
    w+=.091*edge*hair;dz+=1.21*hill((y-61)/16)*front
    if((horn||name.startsWith('角纹'))&&y>70){dy+=3.26*edge;w*=.97}
    break
   case 'mei':
    w+=.056*low+.051*face
    if(name.startsWith('波点'))sx+=1.27*sign(x)
    dy+=2.06*edge*hair;w+=.049*edge*hair
    dy-=1.58*fringe*hill(x/12);dz+=1.12*fringe;break
   case 'lazy':
    sx+=3.45*hair*hill(x/20);dy-=1.8*fringe*hill(x/14)
    dz+=1.86*hair*front;w+=.036*low+.055*edge
    if(horn){w*=1.21;dy+=6.75;dz+=3.4}
    break
   case 'warm':
    if(horn){w*=1.38;dy+=3.5;dz+=2.4}
    dy-=1.65*muzzle;break
   case 'elder':
    dz+=1.34*face;w+=.038*low+.052*high
    if(horn){w*=1.28;dy+=6;dz+=3.35}
    if(/黑圆眼镜|镜片/.test(name)){
     sx+=.88*sign(x)*ramp(r/5);dy-=1.46;dz+=.96*front
    }
    break
   case 'swimmer':
    // Keep the head, eyes and lips on one surface as the jaw tapers.
    w+=.054*fringe-.149*low-.087*hill((y-50)/16)
    dy+=.93*fringe-5.23*low*front-1.68*muzzle+1.37*face
    dz+=1.03*fringe+.56*low*front
    if(horn&&y>68){
     // Reuse the rings and cross sections of the two original horns.
     // The straighter horn rises above the dome. The other bends out.
     const t=(y-74)/26,offset=r-(27-.025*(90-y)**2)
     const left=x<0,reach=left?6.8*t*t:7*t+12*t*t
     out[k]=((left?-11:11)+reach+sign(x)*offset*.91)*scale
     out[k+1]=(82.27+(left?17.65*t+.38*t*offset:18*t-8*t*t-.82*t*offset))*scale
     out[k+2]=(z*depth+4.8)*scale
     return
    }
    if(bone==='Head'&&/泳镜|金冠|眼神光|镜桥/.test(name)){
     // Scale the two eyecups around their own centres and keep the
     // buckle and bridge under the rims when the head turns.
     const lens=ramp((y-64)/4)*ramp((z-12)/5)
     sx-=sign(x)*((r-10.46)*.283+.82)*lens
     dy-=((y-76)*.109+3.34)*lens
     dz+=.48*lens
    }
    if(bone==='Head'&&/泳帽|深水 · 泳镜带/.test(name)){
     const cap=name.startsWith('深水 · 泳帽')
     const rim=1-ramp((y-66.72)/(cap?7:.55))
     if(cap)Y-=scale*(2.05+.87*ramp((y-68)/25))
     dy-=((cap?0:2.05)+1.31*edge)*rim
     w+=.038*rim
     dz+=1.37*rim*front
    }
    if(fleece)w-=.145*ramp((y-59)/6)
    if(name.includes('下颌须'))dy+=1.67*ramp((40-y)/6)
    if(nose&&bone==='Head'&&y<61){dy+=2.66+.24*(51-y);dz+=.56}
    break
   case 'prince':
    dy+=fringe*(.133*x-1.36)*hill(x/21);sx-=1.7*fringe
    w+=.125*hair*edge+.087*low;dz+=1.39*fringe
    if(horn){w*=1+.07*ramp((y-76)/20);dy+=3*edge*hair;dz+=2.12}
    if(nose&&bone==='Head')w*=1.28
    break
   case 'princess':
    dy+=2.12*fringe*hill(x/10)-2.42*edge*hill((y-51)/16)
    w+=.111*hair*edge+.082*low;dz+=1.33*fringe
    if(horn){dy+=4.72*edge*hair;w*=1.08;dz+=1.67}
    if(/金冠/.test(name))dy-=1.4*high
    break
   case 'xiaodao':
    sx-=1.51*hair*hill(x/16);dy-=1.43*edge*face;dz+=1.42*face;w+=.09*high
    if(horn){w*=1.11;dy+=4.4}
    if(nose&&bone==='Head')dy+=.66
    break
   case 'daoyang':
    w+=.065*edge*hill((y-48)/15);dy-=1.3*low;dz+=1.79*muzzle
    if(horn){w*=1.17;dy+=3.39}
    if(nose&&bone==='Head'){dy+=.4;dz+=1.92}
    break
   case 'coach':
    // Keep the cheek plane tall. The mouth sits below the two separated curls.
    dy+=1.08*hill((y-46)/10)*edge+1.31*fringe
    dz+=1.27*muzzle;w+=.083*high+.128*low
    if(nose)dy-=2.13
    if(fleece)w*=1-.107*edge*hill((y-57)/19)
    if(horn)w*=1-.093*ramp((y-77)/18)
    break
   case 'ben':
    dy-=1.16*fringe*(.7+.3*sin(x*.73));w+=.086*edge*high+.207*low
    // The horn's ivory bands share the fleece material. Move the whole
    // section together so none of the rings lag behind in a side view.
    w+=.23*ramp((y-78)/20)*ramp((r-9)/11)
    dz+=2.67*ramp((y-76)/17)*ramp((r-9)/10)
    if(nose&&bone==='Head')dy-=1.76
    break
   case 'huyou':
    dy-=1.29*low;dz+=1.71*fringe;w+=.114*edge
    // Part the fringe only at the bridge. Keep the two beard ties low.
    if(fleece&&z>12)dy+=4.81*hill(x/17)*hill((y-58)/11)
    if(nose&&bone==='Head'){dz+=4.65;dy+=1.23}
    w*=1+.13*ramp((y-78)/14)*ramp((r-8)/10)
    break
   case 'blackgoat':
    // Fit the brow strip and the raised rivets to the wooden visor.
    if(helmet||name.includes('贴面')){w*=1.042;dz+=1.17*front}
    if(name.startsWith('杏桃')){const t=ramp((y-59)/6);w*=1-.19*t;dz-=3*t*front}
    dy+=1.86*face;dz+=1.54*low*front;w+=.077*low
    if(nose&&bone==='Head')dy-=1.72
    break
   case 'ramchief':
    w-=.071*edge*high;dz+=2.61*edge*front;dy+=1.66*edge*hair
    if(horn){w+=.029;dy+=1.22;dz+=1.73;dz-=6*hill((r-17)/7)*hill((y-70)/12)}
    break
   case 'ramplayer':
    dy-=1.03*edge*hair+1.32*fringe;dz+=3.14*edge*front
    if(horn){w+=.054;dz+=2.53;dz-=8*hill((r-16)/8)*hill((y-71)/13)}
    // Bend the outer coil back towards its root, including the grooves.
    sx-=sign(x)*.31*max(0,r-22)
    break
   case 'mechlead':
    w-=.058*edge*hair;dz+=1.46*face;dy+=.87*fringe
    if(fleece)dy+=1.4*high*front
    if(horn){w*=1.027;dy+=4.58;dz+=2.9}
    break
   case 'flower':
    dy+=1.13*edge*hair-2.02*edge*low;dz+=1.66*fringe
    if(fleece)w+=.055*edge
    break
   case 'angel':
    w+=.064*edge*hair;dy-=1.25*low*front
    if(horn){w*=.92;dy+=1.8}
    break
   case 'plane':
    sx-=1.96*hair;dy-=1.41*fringe;dz+=1.72*fringe
    if(horn){w*=1.054;dy+=1.23}
    if(fleece)dy-=1.36*edge*front
    break
   case 'slim':
    dy+=1.11*hair*edge;dz-=.95*edge*face
    if(y>77){sx-=2.57*hair;dy+=x*.105*hair}
    if(horn)w*=.972
    break
   case 'dadi':
    if(name.startsWith('眼神光')&&bone==='Head')sx+=3.36
    if(nose&&bone==='Head')w*=.94
    if(name.startsWith('鼻头'))dy+=(y-52)*.22
    if(horn){
     w*=1.063
     Y+=scale*(.83-.003*(r-16)**2)
     dz+=1.22
    }
    if(fleece){
     w+=.021*edge
     dy+=1.6*fringe
    }
    break
   case 'suo':
    if(fleece)w*=1+.05*edge*hill((y-64)/23)
    if(name.startsWith('杏桃'))w*=1-.175*ramp((r-21)/11)
    dy+=1.14*edge*muzzle;dz+=1.21*hill((y-45)/10)*front
    if(horn){w*=1.011;dy+=.52*edge}
    break
   case 'ying':
    w-=.047*edge*high;dy+=.83*edge*hair;dz+=.87*muzzle
    if(fleece){dy-=1.3*edge*face;w*=1-.058*edge}
    if(name.startsWith('杏桃'))w*=1-.22*ramp((r-24)/10)
    break
   case 'redwolf':
    w+=.129*edge-.063*low;dy+=1.52*edge*face;dz+=2.08*muzzle;break
   case 'littlewolf':
    dy-=5.41*edge*hair+.87*muzzle;sx-=1.33*fringe;dz+=1.29*face;w+=.064*low;break
   case 'banana':
    dy-=5.88*edge*hair;w+=.17*low+.074*edge*face;dz+=1.22*muzzle
    if(fleece||name.startsWith('侧毛')||name==='内耳'){
     w*=1-.117*ramp((y-76)/14)
     dy-=5.9*ramp((y-80)/18)
    }
    if(nose){dy+=1.39+.18*(y-59);dz+=.91}
    if(name.startsWith('眼神光'))sx+=5.42
    break
   case 'night':
    dy+=1.99*edge*face;dz+=1.68*fringe;sx-=1.46*fringe;w-=.049*low;dy-=2.86*edge*hill((y-58)/11);break
   case 'uncle':
    dy-=1.18*edge*hair;w+=.061*low;dz+=1.13*muzzle;break
   case 'boxwolf':
    w+=.042*edge*high;dy+=.71*face*hill(x/13);dz+=2.05*muzzle;break
   case 'whitewolf':
    dy+=2.54*edge*hair+1.03*face*sign(x)*ramp(r/15);dz+=1.86*muzzle;w-=.039*low;break
   case 'wizard':
    dy-=.42*fringe;dz+=1.41*fringe;w+=.085*edge*low
    if(bone==='Eyes')dz+=1.24*front
    break
   case 'knives':
    dy+=1.53*edge*hill((y-59)/12);w+=.098*edge*high-.038*low;break
   case 'fork':
    dy-=2.01*edge*hill((y-59)/14);sx+=1.14*hair;dz+=.95*muzzle;w+=.071*edge;break
   case 'elephant':
    // Keep the outer ear inside the lane when leaning through a turn.
    sx-=sign(x)*.29*max(0,r-24)
    dy+=edge*ramp((r-25)/11)*3.72*sin((y-71)*.16)
    if(name.startsWith('暖杏'))sx+=1.84*low*front
    if(name.startsWith('白瓷')){dy+=(55-y)*.48;dz-=(z-21)*.31;w*=.962}
    dy+=1.77*edge*hill((y-76)/17);sx-=2.83*low*ramp((z-20)/9);dz+=1.21*low;break
   case 'duck':
    sx-=1.42*fringe;dy-=1.31*low;w+=.13*muzzle;dz+=1.45*muzzle
    if(/王冠|琥珀黄/.test(name)){w*=1.114;dy-=(y-60)*.09;dy+=1.94*ramp(r/14);dz-=.11*(z-21)}
    break
   case 'rabbit':
    sx+=sign(x)*ramp(r/6)*2.87*hair;dy-=1.52*edge*face
    w+=.129*low;dz+=1.03*muzzle
    if(bone==='Eyes'||bone==='Focus'||bone==='Blink')dz+=2.66*front
    break
   case 'egg':{
    // The headband and its lettering follow the same circular section.
    w=1.37-.148*(y-59)/40-.038*hill((y-54)/10)*ramp((r-26)/8)
    dy=-4.45*ramp((54-y)/33)+1.19*hill((y-91)/7)
    if(y>76)dy+=hill((y-82)/8)*(.042*x+.0015*x*x-.72)
    dz=.49*face
    break
   }
   case 'toad':
    dy+=1.85*low;w+=.122*edge*low;dz+=1.11*face
    break
   case 'tiger':
    dy+=2.04*edge*face;w+=.054*edge*low;dz+=1.35*muzzle
    if(fleece&&z>14){w+=.14*muzzle;dy+=.12*(y-58)*muzzle-.76;dz+=.49*front}
    break
   case 'bull':
    w+=.029*edge*high;dy+=1.45*edge*hair;dz+=1.79*muzzle
    if(horn){w*=1.013;dy-=1.51*edge;dz+=1.46*edge}
    // Both the pinna and the dark inset sit below the horn.
    if(name.startsWith('暖杏')||(name.startsWith('吻部')&&y>80)){dy-=17.43;dz+=2.03;w*=1.1}
    if(name.startsWith('铃铛')){w*=.869;dy+=(61-y)*.13-1.03;dz+=1.25}
    break
   case 'boar':
    // Narrow the crown, broaden the lower cheeks and let the chin drop
    // into the chest. All three mouths share the same curved jaw.
    w-=.057*ramp((y-62)/17)
    w+=.082*hill((y-58)/10)
    dy-=5.47*ramp((64-y)/22)
    dz+=2.13*hill((y-57)/14)*front+6.1*ramp((62-y)/18)
    break
   case 'hippo':
    w+=.062*muzzle;dy-=1.63*low;dz+=2.54*muzzle
    if(name.startsWith('吻部'))dy-=.13*(y-69)*hill((y-66)/14)
    if(name.startsWith('眉睫')){w*=.78;dy-=1.19;dz+=1.36}
    if(name.startsWith('暖杏')){w+=.096*edge;dy-=2.76*edge}
    break
   case 'rhino':
    // Narrow the temples and retain a broad, uninterrupted lower jaw.
    w*=1+.092*ramp((84-y)/16)-.068*high
    dy+=1.32*face
    dz+=1.66*muzzle
    break
   case 'frog':
    w+=.052*low;dy+=1.27*face*hill(x/18)+2.38*low;dz+=1.11*front
    break
  }
  out[k]=(x*w+sx)*scale
  out[k+1]=Y+dy*scale*(1-ramp((y-88)/11))
  out[k+2]=(z*depth+dz)*scale
 }
}
