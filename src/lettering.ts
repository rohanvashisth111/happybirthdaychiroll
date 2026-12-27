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
// The name and greeting use disjoint seed ranges, so they share one packed attribute.
export function letterTargets(data:Float32Array){
 const top=strokes('HAPPY BIRTHDAY'),bottom=strokes('CHIROLL!'),name=strokes('CHIROLL')
 const result=new Int16Array(data.length/2)
 for(let i=0;i<data.length;i+=4){
   const b=data[i+3]
   if(b>.46&&b<=.72)continue
   const lines=b>.72?name:b<.218?top:bottom
   const line=lines[Math.min(lines.length-1,Math.floor(data[i]*lines.length))]
   const t=data[i+(b>.72?1:2)]
   result[i/2]=Math.round(512*(line[0]+t*(line[2]-line[0])))
   result[i/2+1]=Math.round(512*(line[1]+t*(line[3]-line[1])))
 }
 return result
}
