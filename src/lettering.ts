// Single-line display face. Each stroke is sampled by length, then lit by GPU sparks.
const letters:Record<string,string>={
 H:'00 08/40 48/04 44',A:'08 20 48/15 35',P:'08 00 30 41 43 34 04',
 Y:'00 24 40/24 28',B:'08 00 30 41 43 34 04/34 45 47 38 08',
 I:'00 40/20 28/08 48',R:'08 00 30 41 43 34 04/24 48',
 T:'00 40/20 28',D:'08 00 20 41 47 28 08',
 C:'41 30 10 01 07 18 38 47',O:'10 30 41 47 38 18 07 01 10',
 L:'00 08 48','!':'20 25/27 28'
}
function strokes(text:string){
 const paths:number[][]=[]
 for(let i=0;i<text.length;i++){
   if(text[i]===' ')continue
   for(const path of letters[text[i]].split('/')){
     const points=path.split(' ').map(p=>[i*6.5+Number(p[0])-(text.length*6.5-2.5)/2,4-Number(p[1])])
     for(let j=1;j<points.length;j++){
       const [x,y]=points[j-1],[u,v]=points[j]
       const n=Math.ceil(Math.hypot(u-x,v-y)/2)
       for(let k=0;k<n;k++)paths.push([x+(u-x)*k/n,y+(v-y)*k/n,x+(u-x)*(k+1)/n,y+(v-y)*(k+1)/n])
     }
   }
 }
 return paths
}
function glyphFunction(name:string,text:string){
 const lines=strokes(text)
 return `vec2 ${name}(float r,float t){
 const vec4 paths[${lines.length}]=vec4[${lines.length}](${lines.map(l=>'vec4('+l.map(f=>f.toFixed(4)).join(',')+')').join(',')});
 vec4 line=paths[min(int(r*${lines.length}.),${lines.length-1})];
 return mix(line.xy,line.zw,t);
 }`
}
export const glyphGLSL=glyphFunction('greeting','HAPPY BIRTHDAY')+glyphFunction('recipient','CHIROLL!')+glyphFunction('signature','CHIROLL')
