import * as THREE from 'three'
import {vertex,fragment,storyKeys,type Factory} from './engine'
import {letterTargets} from './lettering'
export const threeRenderer:Factory=(canvas,data)=>{
  const renderer=new THREE.WebGLRenderer({canvas,alpha:true,depth:false,antialias:false,powerPreference:'high-performance'})
  renderer.setClearColor(0,0)
  const scene=new THREE.Scene(), camera=new THREE.Camera()
  const geo=new THREE.BufferGeometry()
  geo.setAttribute('seed',new THREE.BufferAttribute(data,4))
  geo.setAttribute('letterPoint',new THREE.BufferAttribute(letterTargets(data),2))
  const uniforms:Record<string,THREE.IUniform>={}
  for(const key of [...storyKeys,'levels','time','shock','exposure','preview','quality','wings','pixel','aspect']) uniforms[key]={value:0}
  const mat=new THREE.RawShaderMaterial({vertexShader:vertex,fragmentShader:fragment,glslVersion:THREE.GLSL3,
    uniforms,transparent:true,depthTest:false,depthWrite:false,blending:THREE.AdditiveBlending})
  const points=new THREE.Points(geo,mat)
  points.frustumCulled=false
  scene.add(points)
  return {draw(frame,count,w,h,d){
    const width=Math.round(w*d),height=Math.round(h*d)
    if(canvas.width!==width||canvas.height!==height)renderer.setSize(width,height,false)
    for(const k in frame)uniforms[k].value=frame[k as keyof typeof frame]
    uniforms.aspect.value=w/h
    uniforms.pixel.value=d
    uniforms.quality.value=Math.min(3,165000/count)*Math.min(1,w/1150+.21)
    geo.setDrawRange(0,count)
    renderer.render(scene,camera)
  },dispose(){geo.dispose();mat.dispose();renderer.dispose()}}
}
