import {bloomGLSL} from './bloom'
import {glyphGLSL} from './lettering'
import {fireworkGLSL} from './fireworks'
export const storyGLSL=`
uniform float chapter,age,skyAge,drift,mx,my,pulseX,pulseY,pulseAge,named,still;
out vec3 tint;
${bloomGLSL}
${glyphGLSL}
${fireworkGLSL}
vec2 sky(float ar,float power,out vec3 ink,out float size){
 float r=seed.z,u=seed.x,v=seed.y,f=seed.w;
 float depth=.18+.82*r;
 vec2 p=vec2(u,v)*2.-1.;
 p+=depth*vec2(.054*mx+.043*sin(drift*.14),.039*my+.037*cos(drift*.17));
 float rnd=fract(f*981.);
 size=1.+depth*1.32;
 float glow=(.6+.4*sin(343.*u+drift*2.))*pow(rnd,5.);
 ink=mix(vec3(.55,.64,1.),vec3(1.,.8,.68),v)*glow*(.085+.94*pow(depth,6.));
 if(f<.54){
   p.y=.15+.45*sin(p.x*2.+drift*.065)+.11*sin(8.*p.x+v*.63)+.17*sin(3.*v)+.6*p.y*abs(p.y)+.13*sin(83.*f+v*4.);
   ink=mix(vec3(.28,.11,.55),vec3(.54,.042,.11),smoothstep(-.4,.3,p.x))*(.012+.095*rnd);
   size=1.3+3.*depth;
 }
 if(f>.997 && still<.5){
   float n=floor(u*3.);
   float s=mod(drift+4.*n,11.);
   p=vec2(.93-1.78*s+.42*v,.91-.23*n-.74*s+.175*v);
   ink=vec3(.72,.78,1.)*(1.-v)*.32;
 }
 vec2 delta=(p-vec2(pulseX,pulseY))*vec2(ar,1.);
 float d=length(delta);
 float pulse=(1.-smoothstep(.1,1.3,pulseAge))*exp(-135.*pow(abs(d-pulseAge*.68),2.));
 ink+=pulse*vec3(.55,.31,.15)*rnd;
 p+=.038*pulse*delta;
 float show=smoothstep(.0,1.7,named);
 if(f>.72){
   float ratio=min(ar,2.);
   vec2 letter=signature(u,v)+.23*radial(381.*r);
   vec2 dst=letter*.034*vec2(ratio/ar,ratio)+vec2(0.,.21);
   p=mix(p,dst,show);
   ink=mix(ink,vec3(1.,.8,.58)*(.43+.33*sin(u*327.+drift*2.)),show);
 }
 ink*=1.+.41*power;
 return p;
}
void story(){
 float ar=aspect*1.26;
 float power=levels[0].w;
 float size=1.;
 vec3 ink=vec3(0.);
 vec2 p=vec2(0.);
 if(chapter<1.5 || (chapter<2.5 && skyAge<3.)){
   p=lily(drift,ar,power,ink,size);
 }
 if(chapter>1.5 && (chapter<2.5 || age<1.22)){
   vec3 color;
   float point;
   vec2 star=sky(ar,power,color,point);
   float fade=smoothstep(.75*seed.z,2.17+.74*seed.w,skyAge);
   p=mix(p,star,fade)+.14*sin(3.14159*fade)*radial(seed.w*81.+drift);
   ink=mix(ink,color,fade);
   size=mix(size,point,fade);
 }
 if(chapter>2.5){
   vec3 color;
   float point;
   vec2 pos=fireworks(ar,power,color,point);
   float collapse=smoothstep(0.,1.13,age);
   p=mix(p,pos,collapse);
   ink=mix(ink,color,collapse);
   size=mix(size,point,collapse);
 }
 float dust=step(.973,fract(seed.x*425.));
 if(chapter>2.5 && age>2.2 && seed.w>.46){
   dust=step(.92,fract(seed.x*425.));
   size+=dust*6.;
 }
 halo=dust;
 gl_PointSize=pixel*(size+7.*dust);
 light=min(quality,1.85);
 tint=ink;
 gl_Position=vec4(p.x,(p.y+.06)/1.26,0.,1.);
 if(max(ink.r,max(ink.g,ink.b))<.009)gl_Position.x=3.;
}
`
