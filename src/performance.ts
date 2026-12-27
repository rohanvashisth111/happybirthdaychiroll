// Work in CSS pixels. Reallocate the drawing buffer only on resize or sustained load.
export function renderBudget(canvas:HTMLCanvasElement){
 const mobile=innerWidth<700||!!window.matchMedia?.('(pointer: coarse)')?.matches
 const ceiling=mobile?96000:240000
 const floor=mobile?24000:32000
 let goal=mobile?62000:165000
 let elapsed=0,frames=0,fast=0,slow=0,scale=1
 const budget={width:1,height:1,dpr:1,count:goal,ceiling,mobile}
 function size(){
   budget.width=canvas.clientWidth||innerWidth
   budget.height=canvas.clientHeight||window.innerHeight||800
   const maxPixels=mobile?850000:3200000
   const cap=Math.sqrt(maxPixels/(budget.width*budget.height))
   budget.dpr=Math.max(.65,Math.min(window.devicePixelRatio||1,mobile?1.45:1.75,cap)*scale)
 }
 size()
 const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(size):null
 observer?.observe(canvas)
 function adapt(dt:number,waves=false){
   if(dt<=0)return
   elapsed+=dt;frames++
   if(elapsed>=.88){
     const fps=frames/elapsed
     slow=fps<48?slow+1:0
     fast=fps>56?fast+1:0
     if(slow){
       goal=Math.max(floor,Math.round(goal*(fps<33?.68:.84)))
       if(slow>=2&&scale>.75){scale=Math.max(.75,scale-.125);size();slow=0}
     }else if(fast>=3){
       if(scale<1){scale=Math.min(1,scale+.125);size()}
       else if(!waves)goal=Math.min(ceiling,Math.round(goal*1.08))
       fast=0
     }
     frames=elapsed=0
   }
   // Reserve frame time for high-refresh phones. Ease between chapter budgets.
   const target=waves&&mobile?Math.min(goal,34000):goal
   const delta=target-budget.count
   budget.count+=Math.abs(delta)<100?delta:Math.round(delta*(1-Math.exp(-dt*5)))
 }
 return {budget,adapt,size,dispose:()=>observer?.disconnect()}
}

// Media clocks on phones can advance in coarse steps. Interpolate between reports,
// correcting small drift gently and resynchronizing immediately after a seek.
export function waveClock(){
 let phase=0,previous=-1,stationary=0
 return {
   reset(){previous=-1},
   sample(time:number,dt:number,running:boolean){
     stationary=time===previous?stationary+dt:0
     if(!running||previous<0||Math.abs(time-previous)>.22||time<previous||dt>=.095)phase=time
     else if(stationary<.105){
       const next=phase+dt
       const error=Math.max(-.08,Math.min(.08,time-next))
       phase=next+error*(1-Math.exp(-dt*1.6))
     }
     previous=time
     return phase
   }
 }
}
