import {vertex,fragment,type Factory} from './engine'
export const nativeRenderer:Factory=(canvas,data)=>{
 const g=canvas.getContext('webgl2',{alpha:true,antialias:false})!
 const program=g.createProgram()!
 for(const [type,src] of [[g.VERTEX_SHADER,vertex],[g.FRAGMENT_SHADER,fragment]] as const){
   const shader=g.createShader(type)!
   g.shaderSource(shader,'#version 300 es\n'+src)
   g.compileShader(shader)
   if(!g.getShaderParameter(shader,g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(shader)!)
   g.attachShader(program,shader)
   g.deleteShader(shader)
 }
 g.linkProgram(program)
 if(!g.getProgramParameter(program,g.LINK_STATUS))throw Error(g.getProgramInfoLog(program)!)
 g.useProgram(program)
 const buf=g.createBuffer(),loc=g.getAttribLocation(program,'seed')
 g.bindBuffer(g.ARRAY_BUFFER,buf)
 g.bufferData(g.ARRAY_BUFFER,data,g.STATIC_DRAW)
 g.enableVertexAttribArray(loc)
 g.vertexAttribPointer(loc,4,g.FLOAT,false,0,0)
 g.enable(g.BLEND)
 g.blendFunc(g.ONE,g.ONE)
 const locations=new Map<string,WebGLUniformLocation|null>()
 const u=(k:string)=>{
   if(!locations.has(k))locations.set(k,g.getUniformLocation(program,k))
   return locations.get(k)??null
 }
 return {draw({levels,...frame},count){
   const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio,1.75)
   if(canvas.width!==Math.floor(w*d)||canvas.height!==Math.floor(h*d)){
     canvas.width=w*d; canvas.height=h*d; g.viewport(0,0,canvas.width,canvas.height)
   }
   g.clear(g.COLOR_BUFFER_BIT)
   g.uniform4fv(u('levels'),levels)
   for(const [k,v] of Object.entries({...frame,aspect:w/h,pixel:d,quality:Math.min(3,165000/count)*Math.min(1,w/1150+.21)}))g.uniform1f(u(k),v)
   g.drawArrays(g.POINTS,0,count)
 },dispose(){g.deleteBuffer(buf);g.deleteProgram(program)}}
}
