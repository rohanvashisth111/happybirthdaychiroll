import {vertex,fragment,type Factory} from './engine'
import {letterTargets} from './lettering'
export const nativeRenderer:Factory=(canvas,data)=>{
 const g=canvas.getContext('webgl2',{alpha:true,antialias:false,depth:false})!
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
 const letters=g.createBuffer(),point=g.getAttribLocation(program,'letterPoint')
 g.bindBuffer(g.ARRAY_BUFFER,letters)
 g.bufferData(g.ARRAY_BUFFER,letterTargets(data),g.STATIC_DRAW)
 g.enableVertexAttribArray(point)
 g.vertexAttribPointer(point,2,g.SHORT,false,0,0)
 g.enable(g.BLEND)
 g.blendFunc(g.ONE,g.ONE)
 const locations=new Map<string,WebGLUniformLocation|null>()
 const u=(k:string)=>{
   if(!locations.has(k))locations.set(k,g.getUniformLocation(program,k))
   return locations.get(k)??null
 }
 return {draw(frame,count,w,h,d){
   const width=Math.round(w*d),height=Math.round(h*d)
   if(canvas.width!==width||canvas.height!==height){
     canvas.width=width; canvas.height=height; g.viewport(0,0,width,height)
   }
   g.clear(g.COLOR_BUFFER_BIT)
   g.uniform4fv(u('levels'),frame.levels)
   for(const k in frame)if(k!=='levels')g.uniform1f(u(k),frame[k as keyof typeof frame] as number)
   g.uniform1f(u('aspect'),w/h)
   g.uniform1f(u('pixel'),d)
   g.uniform1f(u('quality'),Math.min(3,165000/count)*Math.min(1,w/1150+.21))
   g.drawArrays(g.POINTS,0,count)
 },dispose(){g.deleteBuffer(letters);g.deleteBuffer(buf);g.deleteProgram(program)}}
}
