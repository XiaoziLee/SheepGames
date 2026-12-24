import {readFile} from 'node:fs/promises'
import {createServer} from 'node:http'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'

// Hold back the music, athletes and program until the opening view has painted.
const html=await readFile(new URL('../dist/SheepGames/index.html',import.meta.url))
const split=html.indexOf('<script id="audioBank"')
assert(split>0&&split<html.length/10)
const browser=await chromium.launch({args:['--enable-gpu','--ignore-gpu-blocklist','--use-gl=angle','--use-angle=metal']})
let release
const server=createServer((req,res)=>{
 if(req.url!=='/'){res.writeHead(204);res.end();return}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Content-Length':html.length})
 res.write(html.subarray(0,split))
 release=()=>res.end(html.subarray(split))
})
try{
 await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve))
 const page=await browser.newPage({viewport:{width:1440,height:900},locale:'zh-CN'})
 const faults=[]
 page.on('pageerror',e=>faults.push(e.message))
 await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'commit'})
 const cover=page.locator('#loading img')
 await cover.waitFor({state:'visible'})
 for(const [width,height] of [[1440,900],[390,844],[768,1024],[844,390]]){
  await page.setViewportSize({width,height})
  await page.waitForFunction(tall=>{
   const img=document.querySelector('#loading img')
   return img.complete&&img.naturalWidth>0&&img.naturalHeight>0&&(img.naturalHeight>img.naturalWidth)===tall
  },height>=width)
  assert.deepEqual(await cover.boundingBox(),{x:0,y:0,width,height})
  assert(await page.locator('#loadProgress:indeterminate').isVisible())
  assert(await page.locator('header .logo').isVisible())
  assert(await page.locator('#lineup').isHidden())
  assert.equal(await page.locator('#models').count(),0)
 }
 await page.evaluate(()=>{
  const bar=document.querySelector('#loadProgress')
  window.arrivals=[]
  new MutationObserver(()=>window.arrivals.push(bar.value)).observe(bar,{attributes:true,attributeFilter:['value']})
 })
 release()
 await page.locator('#loading').waitFor({state:'hidden',timeout:70000})
 assert(await page.locator('body[data-view=home] #lineup').isVisible())
 const counts=await page.evaluate(()=>window.arrivals)
 assert(counts.some(n=>n>0&&n<50))
 assert.equal(counts.at(-1),50)
 assert.deepEqual(faults,[])
 console.log('PASS stadium shown before payload, landscape and portrait, 50 athletes ready',split,'of',html.length,'bytes')
}finally{
 await browser.close()
 server.close()
}
