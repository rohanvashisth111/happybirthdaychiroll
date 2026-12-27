import {particles,vertex,type Factory,type Renderer} from './engine'
import {experience} from './experience'
import {renderBudget,waveClock} from './performance'
const stamp=(seconds:number)=>[Math.floor(seconds/60),Math.floor(seconds%60)].map(n=>String(n).padStart(2,'0')).join(':')
const clamp=(v:number)=>Math.max(0,Math.min(1,v))
const stemNames=[/vocal|voice/i,/guitar/i,/bass/i,/drum|percussion/i]
export function mount(root:HTMLElement,create:Factory){
 const q=<T extends HTMLElement=HTMLElement>(selector:string)=>root.querySelector<T>(selector)!
 const file=q<HTMLInputElement>('#file'),seek=q<HTMLInputElement>('#seek'),volume=q<HTMLInputElement>('#volume')
 const state=q('#state'),elapsed=q('#elapsed'),output=q('output'),bands=q('#bands'),msg=q('#message')
 const play=q('#play'),begin=q<HTMLButtonElement>('#begin')
 const lines=vertex.slice(vertex.indexOf('float ribbon'),vertex.indexOf('vec2 arc')).trim().split('\n').map((line,i)=>{
   const span=document.createElement('span')
   span.textContent=String(i+1).padStart(2,'0')+'    '+line
   q('pre').append(span)
   return span
 })
 const events=new AbortController()
 const listen=(el:EventTarget,event:string,fn:(e:any)=>void)=>el.addEventListener(event,fn,{signal:events.signal})
 const story=experience(root,listen)
 let renderer:Renderer|undefined
 const canvas=q<HTMLCanvasElement>('canvas')
 const {budget,adapt,size,dispose}=renderBudget(canvas)
 listen(window,'resize',size)
 try{renderer=create(canvas,particles(budget.ceiling))}catch(e){console.error(e);msg.textContent='WebGL 2 unavailable. Enable hardware acceleration.'}
 let ctx:AudioContext,master:GainNode
 let tracks:{buffer?:AudioBuffer,channel:number,analyser:AnalyserNode,spectrum:Uint8Array<ArrayBuffer>}[]=[]
 let media:HTMLAudioElement|undefined,stream:MediaElementAudioSourceNode|undefined
 let sources:AudioBufferSourceNode[]=[]
 let local: ArrayBuffer|undefined, generation=0, loading=false, playing=false, started=false
 let pending:Promise<void>|undefined
 let offset=0,origin=0,duration=0,previousVolume=.8,shock=0,prevEnergy=0
 const levels=new Float32Array(16)
 const motionTime=waveClock()
 const ribbonLevels=new Float32Array(16)
 let wavePulse=0
 function resetWaves(){
   motionTime.reset()
   ribbonLevels.fill(0)
   wavePulse=0
 }
 const clock=()=>media?media.currentTime:playing?Math.max(offset,Math.min(duration,ctx.currentTime-origin)):offset
 const progress=(input:HTMLInputElement)=>input.style.setProperty('--value',100*+input.value/+input.max+'%')
 function updateVolume(){
   const v=+volume.value
   if(master)master.gain.setTargetAtTime(v*v,ctx.currentTime,.01)
   q('#sound').setAttribute('d',v?'M16 8q4 4 0 8m3-11q7 7 0 14':'M16 9l6 6m0-6-6 6')
   q('#mute').setAttribute('aria-label',v?'Mute':'Unmute')
   progress(volume)
 }
 function unlock(){
   if(!ctx){ctx=new AudioContext();master=ctx.createGain();master.connect(ctx.destination);updateVolume()}
   return ctx.resume()
 }
 function meter(){
   const analyser=ctx.createAnalyser()
   analyser.fftSize=2048;analyser.smoothingTimeConstant=.5;analyser.maxDecibels=-18;analyser.minDecibels=-88
   analyser.connect(master)
   return {analyser,spectrum:new Uint8Array(analyser.frequencyBinCount)}
 }
 function releaseStream(){
   if(!media)return
   const old=media
   media=undefined
   stream?.disconnect();stream=undefined
   old.pause();old.removeAttribute('src');old.load()
 }
 async function playStream(audio:HTMLAudioElement){
   const id=++generation
   loading=true;update()
   try{
     // Both calls must happen during the tap for iOS audio permissions.
     const resumed=unlock()
     if(!stream){
       stream=ctx.createMediaElementSource(audio)
       const analysis=meter()
       stream.connect(analysis.analyser)
       tracks=[{channel:0,...analysis}]
     }
     if(audio.ended)audio.currentTime=0
     await Promise.all([resumed,audio.play()])
     if(id!==generation)return
     duration=Number.isFinite(audio.duration)?audio.duration:0
     started=playing=true;msg.textContent=''
   }catch{
     if(id!==generation)return
     if(audio.error){
       releaseStream()
       tracks.forEach(t=>t.analyser.disconnect());tracks=[]
       duration=offset=0
     }else msg.textContent='Tap play to resume audio.'
     started=true;playing=false
   }finally{if(id===generation){loading=false;update()}}
 }
 function update(){
   state.textContent=loading||pending?'Loading':playing?(tracks.length>1?tracks.length+' stems playing':'Playing'):duration?(offset>=duration?'Ended':'Paused'):local||media?'Ready':'No audio'
   root.classList.toggle('playing',playing)
   root.classList.toggle('started',started)
   root.classList.toggle('finished',Boolean(duration&&offset>=duration&&!playing))
   play.setAttribute('aria-label',playing?'Pause':'Play')
   q('#play path').setAttribute('d',playing?'M6 4h4v16H6zM14 4h4v16h-4z':'M7 4 20 12 7 20Z')
   begin.disabled=loading
   q('#begin span').textContent=loading?'Loading':'Begin'
   seek.disabled=!duration
   seek.max=String(duration||1)
   q('#duration').textContent=duration?stamp(duration):'--:--'
 }
 function stop(){
   offset=clock()
   playing=false
   media?.pause()
   for(const source of sources){source.stop();source.disconnect()}
   sources=[]
   update()
 }
 function start(){
   msg.textContent=''
   if(offset>=duration) offset=0
   const at=ctx.currentTime+.025
   origin=at-offset
   for(const {buffer,analyser} of tracks){
     if(!buffer||offset>=buffer.duration) continue
     const node=ctx.createBufferSource()
     node.buffer=buffer;node.connect(analyser);node.start(at,offset);sources.push(node)
   }
   started=playing=true
   update()
 }
 async function load(files:File[]){
   if(files.length>4){msg.textContent='Select one track or up to four separate stems.';return}
   const id=++generation
   stop();loading=true;update();msg.textContent=''
   try{
     await unlock()
     if(!files.length){
       await pending
       if(id!==generation)return
       if(!local){
         started=true
         return
       }
     }
     const data=files.length?await Promise.all(files.map(f=>f.arrayBuffer())):[local!.slice(0)]
     const buffers=await Promise.all(data.map(b=>ctx.decodeAudioData(b)))
     if(id!==generation)return
     releaseStream()
     for(const t of tracks)t.analyser.disconnect()
     const ids=files.map(f=>stemNames.findIndex(re=>re.test(f.name)))
     tracks=buffers.map((buffer,i)=>{
       let channel=ids[i]??0
       if(channel<0||ids.indexOf(channel)!==i) channel=ids[i]=[0,1,2,3].find(n=>!ids.includes(n))!
       return {buffer,channel,...meter()}
     })
     duration=Math.max(...buffers.map(b=>b.duration))
     offset=shock=prevEnergy=0;levels.fill(0);resetWaves()
     const name=files[0]?.name.replace(/\.[^.]+$/,'')
     const original=!name||/serpentine/i.test(name)||files.length>1
     q('#trackName').textContent=original?'Serpentine / Wisp':(name??'Local audio')
     wings=expression=0; baseline=.43
     start()
   }catch(e){if(id===generation){msg.textContent='Audio unavailable. Press play to retry.';if(!files.length)started=true;console.warn(e)}}
   finally{if(id===generation){loading=false;update()}}
 }
 function toggle(){
   if(loading)return
   if(!started)story.begin()
   if(playing)stop()
   else if(media)void playStream(media)
   else if(duration){void unlock();start()}
   else if(local||pending||!started)void load([])
   else file.click()
 }
 listen(begin,'click',toggle);listen(play,'click',toggle)
 listen(file,'change',()=>{if(file.files?.length)void load([...file.files]);file.value=''})
 listen(root,'dragover',e=>{e.preventDefault();root.classList.add('drag')})
 listen(root,'dragleave',()=>root.classList.remove('drag'))
 listen(root,'drop',(e:DragEvent)=>{e.preventDefault();root.classList.remove('drag');if(e.dataTransfer?.files.length)void load([...e.dataTransfer.files])})
 listen(volume,'input',updateVolume)
 listen(q('#mute'),'click',()=>{if(+volume.value){previousVolume=+volume.value;volume.value='0'}else volume.value=String(previousVolume);updateVolume()})
 function jump(position:number){
   resetWaves()
   if(media){
     if(!duration)return
     media.currentTime=offset=Math.min(duration,Math.max(0,position))
     shock=prevEnergy=0;levels.fill(0);update()
     return
   }
   const resume=playing;stop();offset=Math.min(duration,Math.max(0,position))
   shock=prevEnergy=0;levels.fill(0)
   if(resume&&offset<duration)start()
   else update()
 }
 listen(seek,'input',()=>jump(+seek.value))
 listen(q('#code'),'click',()=>q('#code').setAttribute('aria-expanded',String(root.classList.toggle('show'))))
 listen(q('#fullscreen'),'click',async()=>{
   try{if(document.fullscreenElement)await document.exitFullscreen()
   else if(root.requestFullscreen)await root.requestFullscreen()
   else root.classList.toggle('immersive')}catch{root.classList.toggle('immersive')}
 })
 listen(window,'keydown',(e:KeyboardEvent)=>{
   if(e.target instanceof HTMLInputElement||e.ctrlKey||e.altKey||e.metaKey)return
   if(e.code==='Space' && !(e.target instanceof HTMLButtonElement)){e.preventDefault();toggle()}
   if(e.key==='ArrowRight'||e.key==='ArrowLeft')jump(clock()+(e.key==='ArrowRight'?5:-5))
   if(e.key==='Escape')root.classList.remove('immersive')
 })
 updateVolume()
 const embedded=document.getElementById('track')?.textContent
 if(embedded){
   const binary=atob(embedded)
   const bytes=new Uint8Array(binary.length)
   for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i)
   local=bytes.buffer
   update()
 }else if(location.protocol!=='file:'&&budget.mobile&&typeof Audio!=='undefined'&&typeof AudioContext!=='undefined'&&typeof AudioContext.prototype.createMediaElementSource==='function'){
   const audio=media=new Audio()
   audio.preload='metadata'
   audio.src='/audio/serpentine.mp3'
   listen(audio,'durationchange',()=>{
     if(media===audio&&started&&Number.isFinite(audio.duration)){duration=audio.duration;update()}
   })
   listen(audio,'pause',()=>{if(media===audio&&audio.paused&&playing)stop()})
   listen(audio,'ended',()=>{if(media===audio)stop()})
   listen(audio,'playing',()=>{if(media===audio&&started&&!loading){playing=true;update()}})
   update()
 }else if(location.protocol!=='file:'){
   pending=fetch('/audio/serpentine.mp3',{signal:events.signal}).then(async r=>{
     if(!r.ok||r.headers.get('content-type')?.includes('text/html'))return
     const bytes=await r.arrayBuffer()
     if(bytes.byteLength)local=bytes
   }).catch(()=>{}).finally(()=>{
     pending=undefined
     if(!events.signal.aborted)update()
   })
   update()
 }
 function analyse(dt:number){
   let peak=0
   for(const track of tracks){
     const {analyser,spectrum,channel}=track
     analyser.getByteFrequencyData(spectrum)
     function band(lo:number,hi:number){
       const scale=analyser.fftSize/ctx.sampleRate
       const a=Math.max(1,Math.round(lo*scale)),b=Math.min(spectrum.length,Math.round(hi*scale))
       let sum=0
       for(let i=a;i<b;i++)sum+=(spectrum[i]/255)**2
       return Math.sqrt(sum/Math.max(1,b-a))
     }
     const bass=band(30,190),mid=band(190,2900),high=clamp(band(2900,13500)*1.75)
     const energy=clamp(.44*bass+.41*mid+.35*high)
     peak=Math.max(peak,energy)
     const values=[bass,mid,high,energy]
     values.forEach((v,i)=>{
       const k=channel*4+i
       levels[k]+=(v-levels[k])*(1-Math.exp(-dt*(v>levels[k]?11:3.3)))
     })
   }
   if(tracks.length<4){
     const used=tracks.map(t=>t.channel)
     for(let j=0;j<4;j++)if(!used.includes(j))levels.copyWithin(j*4,used[j%used.length]*4,used[j%used.length]*4+4)
   }
   shock*=Math.exp(-dt*3.1)
   if(prevEnergy>0&&peak-prevEnergy>.065)shock=Math.min(1,(peak-prevEnergy)*5)
   prevEnergy+=(peak-prevEnergy)*(1-Math.exp(-dt*18))
 }
 let wings=1, butterfly=true, expression=0, baseline=.43
 function switchScene(){
   story.leave()
   butterfly=!butterfly
   const label=butterfly?'Switch to waves':'Switch to butterfly'
   root.classList.toggle('waves',!butterfly)
   q('#scene span').textContent=butterfly?'Waves':'Butterfly'
   for(const button of [q('#wave'),q('#scene')]){
     button.setAttribute('aria-label',label)
     button.title=label
   }
 }
 listen(q('#wave'),'click',switchScene)
 listen(q('#scene'),'click',switchScene)
 listen(q('#again'),'click',toggle)
 const envelope=new Float32Array(16)
 let raf=0,last=0,lastUI=0,idle=0
 if(typeof document.addEventListener==='function')listen(document,'visibilitychange',()=>{last=0;motionTime.reset()})
 function frame(now:number){
   raf=requestAnimationFrame(frame)
   if(document.hidden||(butterfly&&last!==0&&now-last<10.4))return
   const dt=Math.min(.1,(now-last)/1000);last=now
   const time=Math.max(0,clock())
   if(playing&&duration&&time>=duration)stop()
   if(playing)analyse(dt)
   else if(duration&&offset>=duration)levels.fill(0)
   const preview=!started||!duration
   if(preview)idle+=dt*.46
   let energy=0,bass=0,mid=0,air=0
   for(let i=0;i<16;i+=4){
     bass=Math.max(bass,levels[i]);mid=Math.max(mid,levels[i+1]);air=Math.max(air,levels[i+2]);energy=Math.max(energy,levels[i+3])
   }
   const phase=motionTime.sample(time,dt,playing)
   const opening=clamp(phase/Math.min(2,duration*.12||1))
   const ending=clamp((duration-phase)/Math.min(3,duration*.16||1))
   const cinematic=story.step(dt,started,playing)
   const waves=!butterfly&&cinematic.chapter===0
   const smoothing=1-Math.exp(-dt*9)
   if(playing){
     for(let i=0;i<16;i++)ribbonLevels[i]+=(levels[i]-ribbonLevels[i])*smoothing
     wavePulse+=(shock-wavePulse)*smoothing
   }
   const blend=waves?1-wings:0
   const easedEnergy=Math.max(ribbonLevels[3],ribbonLevels[7],ribbonLevels[11],ribbonLevels[15])
   const exposure=preview?1:opening*ending*(.45+(energy+(easedEnergy-energy)*blend)*.9)
   for(let i=0;i<16;i++)envelope[i]=(levels[i]+(ribbonLevels[i]-levels[i])*blend)*opening*ending
   if(playing){
     expression+=(energy-expression)*(1-Math.exp(-dt*1.05))
     baseline+=(expression-baseline)*(1-Math.exp(-dt*.12))
   }
   const strength=clamp((expression-Math.max(.27,baseline-.025))*5.8)
   const target=butterfly?(preview?1:opening*ending*(1-.36*strength*strength*(3-2*strength))):0
   wings+=(target-wings)*(1-Math.exp(-dt*7))
   if(Math.abs(wings-target)<.001)wings=target
   adapt(dt,waves)
   const dpr=waves&&budget.mobile?Math.min(1.2,budget.dpr):budget.dpr
   renderer?.draw({...cinematic,wings,time:preview?idle:phase,levels:envelope,exposure,shock:shock+(wavePulse-shock)*blend,preview:preview?1:0},budget.count,budget.width,budget.height,dpr)
   if(now-lastUI>83){
     lastUI=now
     const stampNow=stamp(time)
     if(elapsed.textContent!==stampNow)elapsed.textContent=stampNow
     if(Math.abs(+seek.value-time)>.01){seek.value=String(time);progress(seek)}
     const signal=String(Math.round(energy*100)).padStart(3,'0')+'%'
     if(!cinematic.chapter&&output.textContent!==signal)output.textContent=signal
     if(root.classList.contains('show')){
       bands.textContent='BASS '+bass.toFixed(2)+'  MID '+mid.toFixed(2)+'  HIGH '+air.toFixed(2)
       const operation=bass>mid&&bass>air?'float amplitude':budget.width<budget.height&&waves?'portrait=silk':mid>air?'float displacement':'float turbulence'
       lines.forEach(l=>l.classList.toggle('active',playing&&!!l.textContent?.includes(operation)))
     }
   }
 }
 raf=requestAnimationFrame(frame)
 return ()=>{generation++;events.abort();cancelAnimationFrame(raf);dispose();story.dispose();stop();releaseStream();renderer?.dispose();if(ctx)void ctx.close();q('pre').replaceChildren()}
}
