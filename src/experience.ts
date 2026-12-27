import {wishes,stars} from './wishes'
import type {StoryFrame} from './engine'

// The score keeps its own audio clock. This timeline may outlive it.
export function experience(root:HTMLElement,on:(el:EventTarget,event:string,fn:(e:any)=>void)=>void){
 const get=(s:string)=>root.querySelector<HTMLElement>(s)!
 const field=get('#constellation'),threads=get('#threads'),stage=get('#stage')
 const motion=window.matchMedia?.('(prefers-reduced-motion: reduce)')
 const f:StoryFrame={chapter:0,age:0,skyAge:0,drift:0,mx:0,my:0,pulseX:0,pulseY:0,pulseAge:10,named:-1,still:0}
 let intro=-1,tx=0,ty=0,complete=-1,readUntil=-1,revealed=false,ready=false
 const order:number[]=[]
 const nodes:HTMLButtonElement[]=[]
 const lines:SVGLineElement[]=[]
 const ease=(x:number)=>{const t=Math.min(1,Math.max(0,x));return t*t*(3-2*t)}
 function layout(){
   const amount=f.still?Number(f.named>=0):ease(f.named/1.65)
   const collapse=f.chapter===3?ease(f.age/1.13):0
   const points=stars.map(([x,y],i)=>{
     const dx=12+i*12.66,dy=13+Math.sin(i*2.3)*4
     const a=x+(dx-x)*amount,b=y+(dy-y)*amount
     const px=a+(50-a)*collapse,py=b+(47-b)*collapse
     nodes[i].style.left=px+'%';nodes[i].style.top=py+'%'
     return [px,py]
   })
   lines.forEach((line,i)=>{
     const j=Math.floor(i/2)
     const [a,b]=points[order[j]], [c,d]=points[order[j+1]]
     for(const [name,v] of Object.entries({x1:a,y1:b,x2:c,y2:d}))line.setAttribute(name,String(v))
   })
 }
 function change(chapter:number){
   intro=-1
   f.chapter=chapter
   f.age=0
   revealed=false
   root.classList.toggle('story',chapter>0)
   root.classList.toggle('bloom',chapter===1)
   root.classList.toggle('sky',chapter===2)
   root.classList.toggle('finale',chapter===3)
   root.classList.remove('reveal','prepared')
   if(chapter!==3){
     f.skyAge=0;f.named=-1;f.pulseAge=10;complete=readUntil=-1;ready=false
     order.length=lines.length=0
     threads.replaceChildren()
     root.classList.remove('discovered')
     for(const node of nodes)node.setAttribute('aria-pressed','false')
     get('#tally').textContent='0 / 7'
     get('#wishText').textContent='Touch the stars to find your wishes.'
     layout()
   }
   nodes.forEach(n=>n.disabled=true)
   if(chapter>0){
     root.classList.remove('show')
     get('#code').setAttribute('aria-expanded','false')
   }
   get('canvas').setAttribute('aria-label',['Audio-reactive particle waves','A red spider lily blooming for Chiroll','A sky full of wishes','Happy Birthday, Chiroll!'][chapter])
 }
 function discover(i:number){
   if(f.chapter!==2||!revealed)return
   const node=nodes[i]
   if(!order.includes(i)){
     if(order.length){
       for(let k=0;k<2;k++){
         const edge=document.createElementNS('http://www.w3.org/2000/svg','line')
         edge.setAttribute('pathLength','1')
         edge.setAttribute('class',k?'traveler':'connection')
         threads.append(edge)
         lines.push(edge)
       }
     }
     order.push(i)
     if(order.length===7)complete=f.age
     node.setAttribute('aria-pressed','true')
     layout()
   }
   f.pulseX=parseFloat(node.style.left)/50-1
   f.pulseY=1-parseFloat(node.style.top)/50
   f.pulseAge=f.still?10:0
   readUntil=f.age+4.5
   get('#tally').textContent=order.length+' / 7'
   get('#wishText').textContent=wishes[i]
   if(!f.still)get('#wishText').animate?.([{opacity:.12,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}],{duration:510})
 }
 wishes.forEach((_,i)=>{
   const node=document.createElement('button')
   node.className='wishStar'
   node.setAttribute('aria-label','Wish '+(i+1))
   node.style.setProperty('--delay',(-i*.71)+'s')
   on(node,'click',()=>discover(i))
   nodes.push(node);field.append(node)
 })
 on(get('#journey'),'click',()=>change(1))
 on(get('#follow'),'click',()=>{if(f.chapter===1&&revealed)change(2)})
 on(get('#surprise'),'click',()=>{if(f.chapter===2&&ready)change(3)})
 on(get('#replay'),'click',()=>change(1))
 on(get('#return'),'click',()=>change(0))
 on(stage,'pointermove',(event:PointerEvent)=>{
   const bounds=stage.getBoundingClientRect()
   tx=2*(event.clientX-bounds.left)/bounds.width-1
   ty=2*(event.clientY-bounds.top)/bounds.height-1
 })
 on(stage,'pointerleave',()=>{tx=ty=0})
 change(0)
 return {
   begin(){if(!f.chapter)intro=0},
   leave(){change(0)},
   step(dt:number,started:boolean,playing:boolean){
     f.still=motion?.matches?1:0
     if(intro>=0&&started){
       intro+=dt
       if(intro>(f.still?1:4.2))change(1)
     }
     if(!f.chapter)return f
     if(f.still){
       f.age=Math.max(f.age,[0,7.3,3.2,10][f.chapter])
       f.mx=f.my=0
     }else{
       f.drift+=dt
       f.mx+=(tx-f.mx)*(1-Math.exp(-4*dt))
       f.my+=(ty-f.my)*(1-Math.exp(-4*dt))
     }
     f.age+=dt
     f.pulseAge+=dt
     if(!revealed&&f.age>=[0,7.1,2.65,9.45][f.chapter]){
       revealed=true
       root.classList.add('reveal')
       if(f.chapter===2)nodes.forEach(n=>n.disabled=false)
     }
     if(f.chapter===2){
       f.skyAge=f.age
       if(complete>=0){
         f.named=f.age-complete-1.6
         if(f.still&&f.named>=0)f.named=2
         if(f.named>=0&&f.named<2.2)layout()
         if(!ready&&f.named>1.8&&f.age>=readUntil){
           ready=true
           root.classList.add('discovered')
           layout()
         }
         if(ready&&f.age>=readUntil&&readUntil>=0){
           get('#wishText').textContent='Even in a sky full of stars, some shine in ways of their own.'
           readUntil=-1
         }
       }
     }
     if(f.chapter===3){
       if(f.age<1.23)layout()
       else if(f.age-dt<1.23||f.still)root.classList.add('prepared')
     }
     return f
   },
   dispose(){threads.replaceChildren();nodes.forEach(n=>n.remove())}
 }
}
