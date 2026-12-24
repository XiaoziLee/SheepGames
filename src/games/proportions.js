// All measurements use the athlete's own standing height, including hats.
// The vertical origin is the soles. Eye and jaw levels are in percent.
// The following five factors shape the crown, cheeks, lower jaw, depth and
// space between the eyes. Then come gaze lift, waist, shoulders and face tint.
export const proportions={
 pleasant: [62,41, 1.01,1.015,.956,.975,1.048,-.85,.96,1.03,0xffd6b7],
 strong:   [64,42, 1.04,1.055,1.02,.96,1.09,-1.32,.976,1.096,0xbb895d],
 wolf:     [65,39, .962,1.024,.967,.986,1.035,-2.85,.95,1.034,0x7e7c80],
 mech:     [59,40, .97,.933,.955,.962,.948,-1.15,1.01,1.068,0xeab68f],
 mei:      [54,35, 1.064,1.018,.933,.966,1.056,-.42,.918,.971,0xffc9b6],
 lazy:     [61,30, .948,1.071,1.09,1.018,1.081,-1.06,1.065,1.02,0xffd7b4],
 warm:     [65,40, .992,1.045,1.067,.968,1.122,-3.75,1.1,1.061,0xffd2b3],
 elder:    [64,37, .967,.94,.914,.948,1.065,-2.39,.984,.928,0xfbc99f],

 swimmer:  [55,36, 1.058,1.076,.888,.949,1.038,-1.17,.936,1.071,0xffd2ae],
 prince:   [52,37, .971,1.022,.925,.98,.96,-1.73,.929,1.022,0xc99d79],
 princess: [51,35, .997,1.068,.932,.967,1.10,-1.86,.907,.958,0xcd9a7d],
 xiaodao:  [52,34, .936,1.045,.978,.956,1.101,-1.81,.944,.963,0xffdcbb],
 daoyang:  [56,37, 1.044,1.081,.915,.968,1.048,-1.09,1.083,1.065,0xc69572],
 coach:    [53,35, 1.035,1.078,1.215,.924,1.101,-1.28,1.04,1.043,0xd09a72],
 ben:      [55,37, .942,.989,.895,.966,1.071,-.53,.915,1.063,0xb19071],
 huyou:    [56,39, 1.048,1.063,.946,.944,1.047,-1.56,1.028,.964,0xc09676],
 blackgoat:[76,45, 1.038,1.061,1.071,.974,1.024,-1.04,.989,1.072,0x60564f],
 ramchief: [60,39, .942,.98,.962,.961,1.075,-1.47,1.022,1.046,0xe3a679],
 ramplayer:[61,41, .978,1.041,1.027,.992,1.08,-1.96,.972,1.084,0xd6a06f],
 mechlead: [61,40, .91,.937,.939,.95,.951,-1.26,.952,.984,0xffd4b9],
 flower:   [61,39, 1.048,1.031,.938,.953,1.101,-2.64,.904,.955,0xfbc3ac],
 angel:    [58,37, 1.06,1.009,.912,.941,.962,-1.11,.942,.991,0xffd1ae],
 plane:    [56,37, .926,.943,.931,.963,.959,-2.38,.941,.98,0xffd0aa],
 slim:     [59,40, .924,.904,.89,.937,.935,-1.12,.86,.926,0xffdcb9],
 dadi:     [61,39, .96,1.06,1.035,.96,1.057,-1.88,.971,.992,0xffddbc],
 suo:      [62,40, 1.025,.981,.929,.979,1.019,-1.36,1.077,1.052,0xffd5ae],
 ying:     [62,39, .92,.993,.987,.94,.994,-2.21,1.038,1.016,0xdaaa84],

 redwolf:  [60,39, .919,.934,.914,.941,.952,-1.82,.872,.967,0x7e7c82],
 littlewolf:[64,38,.98,1.052,1.065,.976,1.136,-3.75,1.03,1.045,0x908d95],
 banana:   [68,45, 1.036,1.104,1.187,1.021,1.048,-2.82,1.29,1.173,0x76747a],
 night:    [66,44, .945,.987,.9,.965,1.046,-2.26,.94,1.046,0x79767b],
 uncle:    [67,45, 1.013,1.054,1.071,.952,.99,-2.51,1.111,1.053,0x797578],
 boxwolf:  [66,46, .959,1.034,1.045,.991,1.064,-1.17,.933,1.128,0x7a7678],
 whitewolf:[66,45, .937,.948,.837,.972,.974,-1.92,.898,.966,0x79767a],
 wizard:   [66,44, 1.024,1.038,.96,.949,1.012,-3.07,1.068,.993,0x79747d],
 knives:   [64,43, .958,1.043,1.031,.993,1.104,-2.07,.982,1.11,0x7b777a],
 fork:     [64,43, 1.036,.961,.886,.958,1.025,-1.55,.934,1.038,0x79767b],

 elephant: [73,48, 1.064,1.081,1.072,.991,1.08,-1.79,1.046,1.097,0xae8756],
 duck:     [77,47, .951,1.055,.975,.951,1.074,-2.12,.946,.993,0xffe6d4],
 rabbit:   [64,34, .936,1.022,.929,.993,1.031,-1.13,.942,1.04,0xbec4d0],
 egg:      [63,21, .886,1.103,1.162,.904,1.067,-2.61,.884,.968,0xfffef5],
 toad:     [78,44, .945,.931,1.033,.965,1.032,-2.68,1.229,1.146,0xa69959],
 tiger:    [74,50, 1.032,1.097,.952,1.028,1.116,-2.12,.929,1.112,0xffcc4b],
 bull:     [74,49, 1.097,.985,1.072,1.033,1.053,-1.4,.953,1.132,0x514f50],
 boar:     [71,43, .801,1.005,.911,1.008,1.046,-2.06,1.36,1.17,0xa36d3d],
 hippo:    [79,54, 1.023,1.067,1.119,.986,1.08,-2.28,1.096,1.059,0xb2bfc0],
 rhino:    [79,54, .971,1.037,1.068,1.012,.934,-1.66,.992,1.096,0xc1bfc2],
 frog:     [74,43, .873,.89,.963,.955,.974,-1.61,1.08,1.02,0xbfe6df]
}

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
 const noseScale=({suo:.88,ying:1.04,pleasant:1.05,strong:1.21,wolf:1.11,warm:1.11,swimmer:1.22,princess:1.22,daoyang:1.53,coach:1.44,ben:1.39,huyou:1.54,ramchief:1.2,redwolf:.79,littlewolf:.92,banana:1.035,uncle:1.29,night:1.27,boxwolf:1.32,whitewolf:1.29,wizard:1.15,knives:1.2,fork:1.19,tiger:1.44})[key]||1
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
  if(nose&&bone==='Head')w*=noseScale
  switch(key){
   case 'pleasant':
    // The long, swept forelock falls to one side of the bell.
    sx+=.74*fringe*hill(x/15);dy+=1.66*fringe*hill((x+5)/11)
    w+=.06*high+.049*low
    dz+=1.55*fringe;dy+=3.1*edge*hair
    if(horn)dy+=3.4*edge;break
   case 'strong':
    dy+=.85*face*hill(r/14)-1.59*edge*hair;dz+=1.46*muzzle;w+=.06*low;break
   case 'wolf':
    w+=.076*low
    sx-=2.78*hair*(1-edge);dy+=.117*x*hair*(1-edge)
    dz+=1.47*muzzle;dy-=1.44*edge*hill((y-54)/17);break
   case 'mech':
    w+=.091*edge*hair;dz+=1.21*hill((y-61)/16)*front;break
   case 'mei':
    w+=.074*low+.051*face
    dy+=2.06*edge*hair;w+=.049*edge*hair
    dy-=1.58*fringe*hill(x/12);dz+=1.12*fringe;break
   case 'lazy':
    sx+=3.45*hair*hill(x/20);dy-=1.8*fringe*hill(x/14)
    dz+=1.86*hair*front;w+=.064*low+.093*edge;break
   case 'warm':
    w+=.042*edge*hill((y-56)/22);dy-=1.65*muzzle;break
   case 'elder':
    dz+=1.34*face;w+=.094*low+.082*high;break
   case 'swimmer':
    w+=.054*fringe+.146*low;dy+=.93*fringe
    dz+=1.03*fringe;dy-=1.41*low*front;break
   case 'prince':
    dy+=fringe*(.167*x-2.55)*hill(x/21);sx-=1.7*fringe
    w+=.125*hair*edge+.087*low;dz+=1.39*fringe
    if(horn){w*=1-.21*ramp((y-76)/20);dy+=4*edge*hair}
    break
   case 'princess':
    dy+=2.12*fringe*hill(x/10)-2.42*edge*hill((y-51)/16)
    w+=.111*hair*edge+.082*low;dz+=1.33*fringe
    if(horn)dy+=3.72*edge*hair
    if(/金冠/.test(name))dy-=1.4*high
    break
   case 'xiaodao':
    sx-=2.56*hair*hill(x/16);dy-=1.43*edge*face;dz+=1.42*face;w+=.09*high;break
   case 'daoyang':
    w+=.085*edge*hill((y-48)/15);dy-=1.3*low;dz+=1.79*muzzle;break
   case 'coach':
    dy+=1.34*hill((y-46)/10)*edge;dz+=1.47*muzzle;w+=.112*high+.104*low
    if(nose)dy-=1.83
    break
   case 'ben':
    dy-=2.35*fringe*(.7+.3*sin(x*.73));w+=.101*edge*high+.22*low;break
   case 'huyou':
    dy-=2.02*low+1.51*fringe;dz+=1.71*fringe;w+=.12*edge;break
   case 'blackgoat':
    // Bring all three eye poses through the same openings in the visor.
    if(helmet||name.includes('贴面')){w*=1.042;dz+=1.17*front}
    if(name.startsWith('杏桃')){const t=ramp((y-59)/6);w*=1-.19*t;dz-=3*t*front}
    dy+=1.86*face;dz+=1.54*low*front;w+=.041*low;break
   case 'ramchief':
    w-=.119*edge*high;dz+=3.61*edge*front;dy+=1.66*edge*hair;break
   case 'ramplayer':
    dy-=2.2*edge*hair+1.82*fringe;dz+=5.45*edge*front;break
   case 'mechlead':
    w-=.058*edge*hair;dz+=1.46*face;dy+=.87*fringe
    if(fleece)dy+=1.4*high*front
    break
   case 'flower':
    dy+=1.72*edge*hair-1.61*edge*low;dz+=.94*fringe;break
   case 'angel':
    w+=.085*edge*hair;dy-=1.72*low*front;break
   case 'plane':
    sx-=1.4*hair;dy-=1.94*fringe;dz+=1.47*fringe;break
   case 'slim':
    dy+=1.52*hair*edge;dz-=1.29*edge*face;break
   case 'dadi':
    sx-=1.98*fringe;dy-=1.74*fringe*hill((x+9)/14);break
   case 'suo':
    w+=.034*edge*hill((y-53)/15);dy+=1.64*edge*muzzle;break
   case 'ying':
    w-=.09*edge*high;dy+=1.12*edge*hair;dz+=1.3*muzzle
    if(horn){
     w*=.934;dz+=4.51*edge;dy+=.293*(98-y)*edge
     if(!name.startsWith('细节'))dz-=3.4*hill((r-19)/6)
    }
    if(fleece)dy-=1.3*edge*face
    break
   case 'redwolf':
    w+=.111*edge;dy+=1.77*edge*face;dz+=2.08*muzzle;break
   case 'littlewolf':
    dy-=3.54*edge*hair+.87*muzzle;sx-=1.91*fringe;dz+=1.29*face;w+=.086*low;break
   case 'banana':
    dy-=3.4*edge*hair;w+=.156*low+.1*edge*face;dz+=1.25*muzzle
    if(nose){dy+=1.39+.18*(y-59);dz+=.91}
    if(name.startsWith('眼神光'))sx+=5.42
    break
   case 'night':
    dy+=1.99*edge*face;dz+=1.68*fringe;sx-=1.46*fringe;w+=.079*low;break
   case 'uncle':
    dy-=1.78*edge*hair;w+=.088*low;dz+=1.25*muzzle;break
   case 'boxwolf':
    w-=.048*edge*high;dy+=1.29*face*hill(x/13);dz+=2.05*muzzle;break
   case 'whitewolf':
    dy+=2.19*edge*hair+1.03*face*sign(x)*ramp(r/15);dz+=1.86*muzzle;break
   case 'wizard':
    dy-=1.87*fringe;dz+=1.42*fringe;w+=.032*edge*low;break
   case 'knives':
    dy+=2.27*edge*hill((y-59)/12);w+=.041*edge*high;break
   case 'fork':
    dy-=1.94*edge*hill((y-59)/14);sx+=1.14*hair;dz+=.95*muzzle;break
   case 'elephant':
    // Keep the outer ear inside the lane when leaning through a turn.
    w-=.082*ramp((r-22)/18)
    dy+=edge*ramp((r-25)/11)*2.84*sin((y-71)*.16)
    if(name.startsWith('白瓷')){dy+=(55-y)*.48;dz-=(z-21)*.31;w*=.962}
    dy+=1.77*edge*hill((y-76)/17);sx-=2.83*low*ramp((z-20)/9);dz+=1.21*low;break
   case 'duck':
    sx-=2.15*fringe;dy-=1.83*low;w+=.072*muzzle;dz+=1.36*muzzle
    if(/王冠|琥珀黄/.test(name)){w*=1.043;dy+=(y-60)*.33;dz-=.13*(z-21)}
    break
   case 'rabbit':
    sx+=sign(x)*ramp(r/6)*2.87*hair;dy-=1.52*edge*face
    w+=.1*low
    if(bone==='Eyes'||bone==='Focus'||bone==='Blink')dz+=2.66*front
    break
   case 'egg':{
    w=1.385-.187*(y-59)/40
    dy=0;dz=.49*face
    break
   }
   case 'toad':
    dy+=4.85*low;w+=.117*edge*low;dz+=1.11*face
    if(bone==='Eyes'||bone==='Blink'||bone==='Focus'){dy+=2;w*=.879;dz+=.65}
    break
   case 'tiger':
    dy+=2.04*edge*face;w+=.054*edge*low;dz+=1.35*muzzle
    if(fleece&&z>14){w+=.1*muzzle;dy+=.18*(y-58)*muzzle}
    break
   case 'bull':
    w+=.019*edge*high;dy+=2.05*edge*hair;dz+=1.98*muzzle
    if(name.startsWith('铃铛')){w*=.81;dy+=(61-y)*.19}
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
    w+=.098*muzzle;dy-=2.03*low;dz+=2.49*muzzle
    if(name.startsWith('吻部'))dy+=.17*(y-69)*hill((y-66)/14)
    break
   case 'rhino':
    sx-=1.1*ramp((z-25)/9);dz+=3.26*ramp((z-20)/11);dy+=1.96*face;break
   case 'frog':
    w+=.032*low;dy+=1.83*face*hill(x/18)+5.65*low;dz+=1.11*front
    if(/王冠|铃铛/.test(name))w*=.89
    if(bone==='Eyes'||bone==='Blink'||bone==='Focus'){w*=.834;dy+=.84+.12*(y-74);dz+=.57}
    break
  }
  out[k]=(x*w+sx)*scale
  out[k+1]=Y+dy*scale*(1-ramp((y-88)/11))
  out[k+2]=(z*depth+dz)*scale
 }
}
