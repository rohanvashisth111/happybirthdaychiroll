import * as THREE from 'three'
import {vertex,fragment,storyKeys,type Factory} from './engine'
export const threeRenderer:Factory=(canvas,data)=>{
  const renderer=new THREE.WebGLRenderer({canvas,alpha:true,powerPreference:'high-performance'})
  renderer.setClearColor(0,0)
  const scene=new THREE.Scene(), camera=new THREE.Camera()
  const geo=new THREE.BufferGeometry()
  geo.setAttribute('seed',new THREE.BufferAttribute(data,4))
  const uniforms:Record<string,THREE.IUniform>={}
  for(const key of [...storyKeys,'levels','time','shock','exposure','preview','quality','wings','pixel','aspect']) uniforms[key]={value:0}
  const mat=new THREE.RawShaderMaterial({vertexShader:vertex,fragmentShader:fragment,glslVersion:THREE.GLSL3,
    uniforms,transparent:true,depthTest:false,depthWrite:false,blending:THREE.AdditiveBlending})
  const points=new THREE.Points(geo,mat)
  points.frustumCulled=false
  scene.add(points)
  return {draw(frame,count){
    const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio,1.75)
    if(canvas.width!==Math.floor(w*d)||canvas.height!==Math.floor(h*d))renderer.setSize(w*d,h*d,false)
    const params={...frame,aspect:w/h,pixel:d,quality:Math.min(3,165000/count)*Math.min(1,w/1150+.21)}
    for(const [k,v] of Object.entries(params))uniforms[k].value=v
    geo.setDrawRange(0,count)
    renderer.render(scene,camera)
  },dispose(){geo.dispose();mat.dispose();renderer.dispose()}}
}
