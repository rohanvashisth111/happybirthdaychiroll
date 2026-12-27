import {useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {motion,useReducedMotion} from 'framer-motion'
import gsap from 'gsap'
import {threeRenderer} from './three'
import {mount} from './player'
import view from './view.html?raw'
import './tailwind.css'
import './style.css'
import './story.css'
const markup={__html:view}
function App(){
 const root=useRef<HTMLElement>(null)
 const reduce=useReducedMotion()
 useEffect(()=>{
   const el=root.current!
   const cleanup=mount(el,threeRenderer)
   const ctx=gsap.context(()=>{
     if(!reduce) gsap.from('.titles, .center, footer',{opacity:0,y:10,duration:1,stagger:.12,ease:'power2.out'})
   },el)
   return ()=>{ctx.revert();cleanup()}
 },[reduce])
 return <motion.main ref={root} className="relative flex h-full flex-col" initial={{opacity:0}} animate={{opacity:1}} transition={{duration:reduce?0:.65}} dangerouslySetInnerHTML={markup}/>
}
createRoot(document.getElementById('root')!).render(<App/>)
