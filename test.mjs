import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
// Exercise the bundled player with deterministic animation and audio clocks.
const html=readFileSync('Serpentine.html','utf8')
const js=html.split('<script>')[1].split('</script>')[0]
const elements=new Map(),starts=[]
let next,frame,count,disposed=false
class Element extends EventTarget {
  value='0';max='1';style={setProperty(){}}
  classes=new Set()
  children=[]
  classList={toggle:(k,on)=>{if(on??!this.classes.has(k))this.classes.add(k);else this.classes.delete(k);return this.classes.has(k)},contains:k=>this.classes.has(k),add:k=>this.classes.add(k),remove:(...keys)=>keys.forEach(k=>this.classes.delete(k))}
  setAttribute(k,v){this[k]=v}
  append(n){this.children.push(n)}
  replaceChildren(){this.children=[]}
  remove(){}
  click(){this.dispatchEvent(new Event('click'))}
  querySelector(k){return get(k)}
}
function get(k){if(!elements.has(k))elements.set(k,new Element());return elements.get(k)}
get('#volume').value='.8'
let audio
class AudioContext {
 constructor(){audio=this}
 currentTime=0;sampleRate=44100
 resume(){}close(){}
 createGain(){return {connect(){},gain:{setTargetAtTime(v){audio.volume=v}}}}
 decodeAudioData(){return {duration:12}}
 createAnalyser(){return {connect(){},disconnect(){},frequencyBinCount:1024,getByteFrequencyData(a){a.fill(245,1,9)}}}
 createBufferSource(){return {connect(){},start(...args){starts.push(args)},stop(){},disconnect(){}}}
}
const embedded=html.match(/id="track">([^<]+)/)?.[1]
const motion={matches:false}
const env={atob,document:{getElementById:()=>({textContent:embedded}),createElement:()=>new Element(),createElementNS:()=>new Element()},location:{protocol:'file:'},window:Object.assign(new Element(),{matchMedia:()=>motion}),innerWidth:1200,AudioContext,AbortController,
 requestAnimationFrame:fn=>next=fn,cancelAnimationFrame(){},root:get('main'),factory:()=>({draw(f,n){frame=f;count=n},dispose(){disposed=true}})}
const cleanup=vm.runInNewContext(js.slice(0,js.lastIndexOf('mount(document'))+'mount(root,factory)',env)
next(50)
assert.equal(frame.preview,1)
assert.equal(frame.wings,1)
assert.ok(html.includes('<h1>Chiroll</h1>'))
assert.doesNotMatch(html,/Load audio|id="upload"/i)
get('#wave').click()
next(100)
assert.ok(frame.wings<1)
assert.equal(get('#scene span').textContent,'Butterfly')
get('#scene').click()
assert.equal(get('#wave').title,'Switch to waves')
if(embedded){
 assert.equal(get('#begin span').textContent,'Begin')
 assert.deepEqual(Buffer.from(embedded,'base64'),readFileSync('public/audio/serpentine.mp3'))
 get('#begin').click()
 await new Promise(r=>setImmediate(r))
 assert.equal(starts.length,1)
 starts.length=0
}
const input=get('#file')
input.files=['bass','vocals','guitar','drums'].map(n=>({name:n+'.wav',arrayBuffer(){return new ArrayBuffer(5)}}))
input.dispatchEvent(new Event('change'))
await new Promise(r=>setImmediate(r))
assert.equal(starts.length,4)
assert.ok(starts.every(([at,offset])=>at===.025&&offset===0))
audio.currentTime=3.025
next(200)
assert.equal(frame.time,3)
assert.ok(frame.levels[0]>.5&&frame.levels[1]===0)
get('#play').click()
audio.currentTime=5
next(300)
assert.equal(frame.time,3)
get('#seek').value='7'
get('#seek').dispatchEvent(new Event('input'))
get('#play').click()
assert.deepEqual(starts.at(-1),[5.025,7])
audio.currentTime=6.025
next(400)
assert.equal(frame.time,8)
get('#mute').click();assert.equal(audio.volume,0)
get('#mute').click();assert.ok(Math.abs(audio.volume-.64)<1e-6)
for(let i=5;i<40;i++)next(i*100)
assert.ok(count<180000)
get('#scene').click()
for(let i=40;i<52;i++)next(i*100)
assert.equal(frame.wings,0)
assert.equal(frame.time,8)
get('#wave').click()
for(let i=52;i<64;i++)next(i*100)
assert.ok(frame.wings>.6)
assert.equal(frame.time,8)
audio.currentTime=11
next(6400)
assert.equal(frame.exposure,0)
assert.equal(get('#state').textContent,'Ended')
get('#again').click()
assert.equal(starts.at(-1)[1],0)
let now=6400
function tick(n){for(let i=0;i<n;i++)next(now+=100)}
const before=starts.length
get('#journey').click()
tick(74)
assert.equal(frame.chapter,1)
assert.ok(env.root.classes.has('reveal'))
get('#follow').click()
tick(30)
assert.equal(frame.chapter,2)
const nodes=get('#constellation').children
assert.equal(nodes.length,7)
for(const i of [4,0,5,5,3,1,6]){
 nodes[i].click();tick(2)
 assert.equal(nodes[i]['aria-pressed'],'true')
}
get('#surprise').click()
tick(1)
assert.equal(frame.chapter,2)
assert.equal(get('#threads').children.length,10)
nodes[2].click()
assert.match(get('#wishText').textContent,/gentlest/)
tick(49)
assert.equal(get('#threads').children.length,12)
assert.ok(env.root.classes.has('discovered'))
get('#surprise').click()
tick(12)
assert.equal(frame.chapter,3)
tick(89)
assert.ok(env.root.classes.has('reveal'))
assert.equal(starts.length,before)
motion.matches=true
get('#journey').click()
tick(1)
assert.equal(frame.still,1)
assert.ok(env.root.classes.has('reveal'))
get('#follow').click();tick(1)
nodes.forEach(n=>n.click());tick(50)
get('#surprise').click();tick(1)
assert.equal(frame.chapter,3)
assert.ok(env.root.classes.has('reveal'))
get('#return').click();tick(1)
assert.equal(frame.chapter,0)
assert.equal(starts.length,before)
motion.matches=false
get('#replay').click()
tick(5)
assert.equal(frame.chapter,1)
assert.equal(get('#threads').children.length,0)
audio.currentTime+=13
tick(72)
assert.equal(get('#state').textContent,'Ended')
get('#follow').click()
tick(32)
assert.equal(frame.chapter,2)
get('#scene').click()
tick(2)
assert.equal(frame.chapter,0)
assert.equal(starts.length,before)
cleanup();assert.ok(disposed)
if(embedded){
 const end=vm.runInNewContext(js.slice(0,js.lastIndexOf('mount(document'))+'mount(root,factory)',{...env})
 get('#begin').click()
 await new Promise(r=>setImmediate(r))
 next(100)
 assert.equal(frame.chapter,0)
 now=100
 tick(44)
 assert.equal(frame.chapter,1)
 end()
}
for(const available of [true,false]){
 elements.clear()
 get('#volume').value='.8'
 const countBefore=starts.length
 let finishFetch
 const online={...env,root:get('main'),location:{protocol:'https:'},
   document:{...env.document,getElementById:()=>null},
   fetch:path=>{
     assert.equal(path,'/audio/serpentine.mp3')
     return new Promise(resolve=>{finishFetch=resolve})
   }}
 const end=vm.runInNewContext(js.slice(0,js.lastIndexOf('mount(document'))+'mount(root,factory)',online)
 get('#file').click=()=>assert.fail('Unexpected file picker')
 get('#begin').click()
 await new Promise(r=>setImmediate(r))
 assert.equal(starts.length,countBefore)
 finishFetch({ok:available,headers:{get:()=>'audio/mpeg'},arrayBuffer:async()=>new ArrayBuffer(32)})
 await new Promise(r=>setImmediate(r))
 assert.equal(starts.length,countBefore+Number(available))
 now=0
 tick(45)
 assert.equal(frame.chapter,1)
 end()
}
// Exercise a high-DPI phone and the hosted media-element playback path.
elements.clear()
let media,scale,bufferSize,drawCalls=0
class PhoneAudio extends Element{
 constructor(){super();media=this}
 currentTime=0;duration=184;paused=true
 async play(){this.paused=false;this.dispatchEvent(new Event('playing'))}
 pause(){if(!this.paused){this.paused=true;this.dispatchEvent(new Event('pause'))}}
 removeAttribute(){} load(){}
}
class PhoneContext extends AudioContext{
 createMediaElementSource(){return {connect(){},disconnect(){}}}
 decodeAudioData(){assert.fail('The mobile stream should not be decoded into memory')}
}
const screen=new Element()
screen.devicePixelRatio=3
screen.matchMedia=()=>motion
const phone={...env,window:screen,innerWidth:390,root:get('main'),Audio:PhoneAudio,AudioContext:PhoneContext,
 location:{protocol:'https:'},document:{...env.document,getElementById:()=>null},
 factory:(canvas,data)=>{
   assert.equal(data.length,96000*4)
   return {draw(f,n,w,h,d){frame=f;count=n;scale=d;bufferSize=[w,h];drawCalls++},dispose(){}}
 }}
const surface=get('canvas')
surface.clientWidth=390;surface.clientHeight=800
const closeMobile=vm.runInNewContext(js.slice(0,js.lastIndexOf('mount(document'))+'mount(root,factory)',phone)
assert.equal(media.src,'/audio/serpentine.mp3')
get('#begin').click()
await new Promise(r=>setImmediate(r))
media.currentTime=2
next(20);next(28)
assert.equal(drawCalls,1)
assert.equal(frame.time,2)
assert.ok(scale<=1.45)
get('#seek').value='33';get('#seek').dispatchEvent(new Event('input'))
assert.equal(media.currentTime,33)
media.pause()
assert.equal(get('#state').textContent,'Paused')
get('#play').click()
await new Promise(r=>setImmediate(r))
assert.equal(get('#state').textContent,'Playing')
surface.clientWidth=844;surface.clientHeight=340
screen.dispatchEvent(new Event('resize'))
now=28;tick(30)
assert.deepEqual(bufferSize,[844,340])
assert.ok(count<62000&&scale<1.45)
const slowScale=scale
for(let i=0;i<400;i++)next(now+=16.67)
assert.ok(scale>slowScale)
assert.equal(frame.chapter,1)
assert.equal(frame.time,33)
surface.clientWidth=390;surface.clientHeight=800
screen.dispatchEvent(new Event('resize'))
get('#scene').click()
assert.equal(get('#scene span').textContent,'Butterfly')
for(const hz of [60,90,120]){
  const startCalls=drawCalls
  const base=media.currentTime+1
  let prev=0,maxStep=0,minStep=Infinity
  for(let i=0;i<=hz*3;i++){
    media.currentTime=base+Math.floor(i*10/hz)*.1
    next(now+=1000/hz)
    if(i>hz){
      maxStep=Math.max(maxStep,frame.time-prev)
      minStep=Math.min(minStep,frame.time-prev)
      assert.ok(Math.abs(frame.time-media.currentTime)<.12)
    }
    prev=frame.time
  }
  assert.equal(drawCalls-startCalls,hz*3+1)
  assert.ok(minStep>.6/hz&&maxStep<1.4/hz)
  assert.ok(count<=34000&&scale<=1.2)
  console.log(hz+' Hz simulated, wave steps '+(minStep*1000).toFixed(2)+' to '+(maxStep*1000).toFixed(2)+' ms')
}
get('#seek').value='80';get('#seek').dispatchEvent(new Event('input'))
next(now+=16)
assert.equal(frame.time,80)
media.pause()
next(now+=16);next(now+=16)
assert.equal(frame.time,80)
closeMobile()
assert.ok(media.paused)
console.log('Passed: chapters, stems, FFT, controls, replay, reduced motion, disposal, delayed/missing MP3, mobile streaming, interruption, rotation, adaptive resolution and frame pacing')
