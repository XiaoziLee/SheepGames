import {gzipSync} from 'node:zlib'
import {bakeContact} from './bake-contact.mjs'
import {createHash} from 'node:crypto'
import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises'
import {resolve,dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {build} from 'vite'
const src=dirname(fileURLToPath(import.meta.url)),root=resolve(src,'../..')
const dest=resolve(root,'dist/SheepGames')
await mkdir(dest,{recursive:true})
const get=p=>readFile(resolve(src,p),'utf8')
const data=[]
const cache=resolve(root,'checks/lighting/contact-cache')
const models=JSON.parse(await get('../../assets/athletes/manifest.json'))
const filenames=Object.values(models)
if(new Set(filenames).size!==50||filenames.length!==50||filenames.some(f=>!/^[a-z][a-z-]*\.glb$/.test(f)))throw Error('Invalid athlete manifest')
await mkdir(cache,{recursive:true})
const bakeScript=await get('bake-contact.mjs')
for(const [key,name,special,label,color] of [
 ['pleasant','喜羊羊','Wave','招手','#91dfff'],
 ['strong','沸羊羊','Flex','握拳','#ffad71'],
 ['wolf','灰太狼','Nod','点头','#b6b4fa'],
 ['mech','机械羊','Boost','推进','#ff9584'],
 ['mei','美羊羊','Greet','招手','#ffafd2'],
 ['lazy','懒羊羊','Laugh','欢笑','#ffe68b'],
 ['warm','暖羊羊','Cheer','加油','#ffb7ac'],
 ['elder','慢羊羊','Think','思考','#a3e8af'],
 ...JSON.parse(await get('../guests/roster.json')).map(p=>[p.key,p.name,p.special,p.label,p.color])
]){
 const bytes=await readFile(resolve(root,'assets/athletes',models[key]))
 const gltf=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)))
 if(gltf.animations.length!==33||gltf.buffers.some(b=>b.uri)||gltf.images?.some(i=>i.uri))throw Error('核对模型 '+name)
 const digest=createHash('sha256').update(bakeScript).update(bytes).digest('hex')
 const path=resolve(cache,key+'.json')
 let contact
 try{const saved=JSON.parse(await readFile(path,'utf8'));if(saved.digest===digest)contact=saved.contact}catch(e){if(e.code!=='ENOENT')throw e}
 if(!contact){contact=bakeContact(bytes,gltf);await writeFile(path,JSON.stringify({digest,contact}))}
 data.push({key,name,special,label,color,contact,gzip:gzipSync(bytes,{level:5}).toString('base64')})
}
const {output}= (await build({configFile:false,root,logLevel:'warn',plugins:[{name:'cup',transform(code,id){
 if(/\/(arena|equipment)\.js$/.test(id))return code.replace(/SKY +CUP/g,'羊羊运动会')
}}],build:{write:false,minify:true,lib:{entry:resolve(src,'main.js'),name:'SheepGames',formats:['iife']}}}))[0]
if(output.length!==1||!output[0].code)throw Error('需要打包为单文件')
const license=await readFile(resolve(dirname(fileURLToPath(import.meta.resolve('three'))),'../LICENSE'),'utf8')
const face='@font-face{font-family:Meadow;src:url(data:font/woff2;base64,'+(await readFile(resolve(src,'../Meadow.woff2'))).toString('base64')+') format("woff2");font-weight:100 900;font-display:swap}'
const css=await get('../stadium.css')+'\n'+await get('style.css')+'\n'+await get('meadow.css')+'\n'+await get('roam.css')
const logo=await readFile(resolve(root,'docs/brand/sheep-games.png'))
const photo=async name=>(await readFile(resolve(root,'assets/stadium',name+'.webp'))).toString('base64')
const [wide,tall]=await Promise.all([photo('wide'),photo('tall')])
const bank={}
for(const f of ['stadium.mp3','contact.wav'])bank[f]=(await readFile(resolve(root,'assets/audio',f))).toString('base64')
const out=(await get('index.html')).replace('/*AUDIO*/',()=>JSON.stringify(bank)).replace('/*TITLE_ART*/',()=>logo.toString('base64')).replace('/*STYLE*/',()=>css).replace('/*MODELS*/',()=>JSON.stringify(data))
 .replace('/*WIDE*/',wide).replace('/*TALL*/',tall).replace('/*FONT*/',face)
 .replace('/*JS*/',()=>output[0].code.replace(/<\/script/gi,'<\\/script'))+'<!--\n'+license+'\n'+await get('../OFL.txt')+'\n-->'
await writeFile(resolve(dest,'index.html'),out)
await copyFile(resolve(root,'docs/controls.txt'),resolve(dest,'controls.txt'))
console.log('羊羊运动会',data.length,'位选手',(Buffer.byteLength(out)/1048576).toFixed(2),'MB')
