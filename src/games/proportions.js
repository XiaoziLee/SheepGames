// All measurements use the athlete's own standing height, including hats.
// The vertical origin is the soles. Eye and jaw levels are in percent.
// The following five factors shape the crown, cheeks, lower jaw, depth and
// space between the eyes. Then come gaze lift, waist, shoulders and face tint.
export const proportions={
 pleasant: [62,41, 1.01,1.015,.956,.975,1.048,-.85,.96,1.03,0xffd6b7],
 strong:   [64,42, 1.04,1.055,1.02,.96,1.09,-1.32,.976,1.096,0xbb895d],
 wolf:     [65,39, .962,.99,.937,.986,1.035,-2.85,.95,1.034,0x7e7c80],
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
 coach:    [53,35, 1.014,1.105,.989,.924,1.126,-1.28,1.04,1.043,0xd09a72],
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
 suo:      [62,40, 1.039,1.097,1.041,.988,1.124,-1.68,1.077,1.052,0xffd5ae],
 ying:     [62,39, .909,.967,.97,.935,.984,-2.57,1.038,1.016,0xdaaa84],

 redwolf:  [60,39, .919,.904,.871,.941,.952,-1.82,.872,.967,0x7e7c82],
 littlewolf:[64,38,.98,1.052,1.065,.976,1.136,-3.75,1.03,1.045,0x908d95],
 banana:   [68,45, 1.003,1.088,1.085,1.02,1.122,-2.82,1.102,1.03,0x76747a],
 night:    [66,44, .945,.987,.9,.965,1.046,-2.26,.94,1.046,0x79767b],
 uncle:    [67,45, 1.013,1.054,1.071,.952,.99,-2.51,1.111,1.053,0x797578],
 boxwolf:  [66,46, .959,1.034,1.045,.991,1.064,-1.17,.933,1.128,0x7a7678],
 whitewolf:[66,45, .937,.948,.837,.972,.974,-1.92,.898,.966,0x79767a],
 wizard:   [66,44, 1.024,1.038,.96,.949,1.012,-3.07,1.068,.993,0x79747d],
 knives:   [64,43, .958,1.043,1.031,.993,1.104,-2.07,.982,1.11,0x7b777a],
 fork:     [64,43, 1.036,.961,.886,.958,1.025,-1.55,.934,1.038,0x79767b],

 elephant: [73,48, 1.064,1.081,1.072,.991,1.08,-1.79,1.046,1.097,0xae8756],
 duck:     [77,47, .951,1.055,.975,.951,1.074,-2.12,.946,.993,0xffe6d4],
 rabbit:   [64,34, .936,1.022,.929,.993,1.031,-1.13,.942,1.04,0xe7e5df],
 egg:      [63,21, .886,1.103,1.162,.904,1.067,-2.61,.884,.968,0xfffef5],
 toad:     [78,44, .951,1.063,1.121,.976,1.096,-2.68,1.064,1.059,0xab984d],
 tiger:    [74,50, 1.032,1.097,.952,1.028,1.116,-2.12,.929,1.112,0xffcc4b],
 bull:     [74,49, 1.097,.985,1.072,1.033,1.053,-1.4,.953,1.132,0x514f50],
 boar:     [71,43, .982,1.094,1.068,1.023,.948,-2.97,1.122,1.092,0xa77145],
 hippo:    [79,54, 1.023,1.067,1.119,.986,1.08,-2.28,1.096,1.059,0xb2bfc0],
 rhino:    [79,54, .971,1.037,1.068,1.012,.934,-1.66,.992,1.096,0xc1bfc2],
 frog:     [74,43, .953,1.069,1.124,.943,1.159,-1.61,.954,.959,0x8de5cf]
}

const {abs,min,max,sign,sin,PI}=Math
const ramp=t=>{const s=min(1,max(0,t));return s*s*(3-2*s)}
const mix=(a,b,u)=>a+(b-a)*u
const hill=t=>max(0,1-t*t)**2

// Warp the head, eyelids, mouths, hair and attached reliefs in the same
// coordinate frame. No positions are changed on gloves, hands or props.
export function portrait(key,h){
 const [eye,jaw,cap,cheek,chin,depth,spread,lift,waist,chest]=proportions[key]
 const scale=h/100
 return (out,k,X,Y,Z,bone)=>{
  const x=X/scale,y=Y/scale,z=Z/scale,r=abs(x)
  if(bone==='Body'){
   const belt=ramp((y-7)/10)*(1-ramp((y-39)/14))
   const width=mix(waist,chest,ramp((y-19)/19))
   out[k]=X*mix(1,width,belt);out[k+1]=Y;out[k+2]=Z*mix(1,.4+.6*width,belt)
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
  switch(key){
   case 'pleasant':
    // The long, swept forelock falls to one side of the bell.
    sx-=2.72*fringe*hill(x/15);dy-=2.89*fringe*hill((x+5)/11)
    dz+=1.55*fringe;dy+=2.04*edge*hair;break
   case 'strong':
    dy+=2.32*face*hill(r/14)-1.59*edge*hair;dz+=1.46*muzzle;break
   case 'wolf':
    sx-=2.78*hair*(1-edge);dy+=.117*x*hair*(1-edge)
    dz+=1.47*muzzle;dy-=1.44*edge*hill((y-54)/17);break
   case 'mech':
    w-=.056*edge*hair;dz+=1.21*hill((y-61)/16)*front;break
   case 'mei':
    dy+=2.06*edge*hair;w+=.049*edge*hair
    dy-=1.58*fringe*hill(x/12);dz+=1.12*fringe;break
   case 'lazy':
    sx+=3.45*hair*hill(x/20);dy-=1.8*fringe*hill(x/14)
    dz+=1.86*hair*front;w+=.032*low;break
   case 'warm':
    w+=.042*edge*hill((y-56)/22);dy-=1.65*muzzle;break
   case 'elder':
    dz+=1.34*face;dy-=2.35*low*front;w-=.069*edge*low;break
   case 'swimmer':
    w+=.054*fringe-.047*edge*low;dy+=.93*fringe
    dz+=1.03*fringe;dy-=1.41*low*front;break
   case 'prince':
    dy+=fringe*(.152*x-2.22)*hill(x/21);sx-=1.7*fringe
    w+=.068*hair*edge;dz+=1.39*fringe;break
   case 'princess':
    dy+=2.12*fringe*hill(x/10)-2.42*edge*hill((y-51)/16)
    w+=.039*hair*edge;dz+=1.33*fringe;break
   case 'xiaodao':
    sx-=2.56*hair*hill(x/16);dy-=1.43*edge*face;dz+=1.42*face;break
   case 'daoyang':
    w+=.053*edge*hill((y-48)/15);dy-=2.5*low;dz+=1.79*muzzle;break
   case 'coach':
    dy+=2.1*hill((y-46)/10)*edge;dz+=1.47*muzzle;w+=.025*high;break
   case 'ben':
    dy-=2.35*fringe*(.7+.3*sin(x*.73));w+=.101*edge*high;break
   case 'huyou':
    dy-=2.02*low+1.51*fringe;dz+=1.71*fringe;break
   case 'blackgoat':
    // Bring all three eye poses through the same openings in the visor.
    if(bone==='Eyes'||bone==='Focus'||bone==='Blink')dz+=2.86
    dy+=1.86*face;dz+=1.54*low*front;w+=.041*low;break
   case 'ramchief':
    w-=.087*edge*high;dz+=1.94*edge*front;dy-=1.37*edge*hair;break
   case 'ramplayer':
    dy-=2.2*edge*hair+1.82*fringe;dz+=2.45*edge*front;break
   case 'mechlead':
    w-=.058*edge*hair;dz+=1.46*face;dy+=.87*fringe;break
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
    w-=.07*edge*high;dy-=2.34*edge*hair;dz+=1.3*muzzle;break
   case 'redwolf':
    w-=.054*edge;dy+=1.77*edge*face;dz+=.84*muzzle;break
   case 'littlewolf':
    dy-=3.54*edge*hair+1.87*muzzle;sx-=1.91*fringe;dz+=1.29*face;break
   case 'banana':
    dy-=2.31*edge*hair;w+=.038*low;dz+=1.25*muzzle;break
   case 'night':
    dy+=1.99*edge*face;dz+=1.68*fringe;sx-=1.46*fringe;break
   case 'uncle':
    dy-=1.78*edge*hair;w+=.058*edge*low;dz+=1.25*muzzle;break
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
    w-=.081*ramp((r-22)/18)
    dy+=1.77*edge*hill((y-76)/17);sx-=2.83*low*ramp((z-20)/9);dz+=1.21*low;break
   case 'duck':
    sx-=2.15*fringe;dy-=1.83*low;w+=.072*muzzle;dz+=1.36*muzzle;break
   case 'rabbit':
    sx+=sign(x)*ramp(r/6)*2.87*hair;dy-=1.52*edge*face;break
   case 'egg':{
    const edgeWave=ramp((Math.hypot(x,(y-59)*.76)-24)/6)
    const angle=Math.atan2((y-59)*.76,x)
    const wave=edgeWave*(.043*sin(6*angle+.34)+.026*sin(9*angle))
    w+=.15*hill((y-45)/29)+wave
    dy+=(y-59)*wave-2.2*muzzle
    dz+=1.05*face
    break
   }
   case 'toad':
    dy-=1.19*muzzle;w+=.037*edge*low;dz+=1.41*face;break
   case 'tiger':
    dy+=2.04*edge*face;w+=.054*edge*low;dz+=1.35*muzzle;break
   case 'bull':
    w+=.019*edge*high;dy+=2.05*edge*hair;dz+=1.98*muzzle;break
   case 'boar':
    dy-=2.12*edge*face;w+=.096*muzzle;dz+=1.77*muzzle;break
   case 'hippo':
    w+=.067*muzzle;dy-=1.31*low;dz+=1.49*muzzle;break
   case 'rhino':
    sx-=1.1*ramp((z-25)/9);dz+=2.26*ramp((z-20)/11);dy+=1.96*face;break
   case 'frog':
    w+=.052*low;dy+=1.59*face*hill(x/18);dz+=1.11*front;break
  }
  out[k]=(x*w+sx)*scale
  out[k+1]=Y+dy*scale*(1-ramp((y-88)/11))
  out[k+2]=(z*depth+dz)*scale
 }
}
