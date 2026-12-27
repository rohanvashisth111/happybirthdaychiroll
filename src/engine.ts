import {storyGLSL} from './storyShader'
export const vertex = `
precision highp float;
in vec4 seed;
uniform vec4 levels[4];
uniform float time, aspect, pixel, shock, exposure, quality, preview, wings;
out float light;
out float halo;
${storyGLSL}

float ribbon(float x, float strand, float layer, float t, vec4 fft) {
  float bass = fft.x, mid = fft.y, air = fft.z;
  float amplitude = .019 + bass * .32 + mid * .098 + preview * .128;
  float bend = sin(x * 5.1 - t + layer * .88);
  float portrait=0.;
  if(aspect<1. && wings<.65){
    float sweep=5.35*x+.45*bend-t+layer*1.32;
    float silk=sin(sweep+strand*(.85+.56*bend));
    float curl=cos(1.36*sweep-1.15*strand+.48*t);
    float drift=sin(11.*x+strand*2.2+1.45*t);
    portrait=silk+.36*curl+(.055+.14*mid+.075*air)*drift;
    if(wings<=.001)return amplitude*portrait;
  }
  float displacement = mid * sin(x * 13. + bend * 3. + t);
  float phase = 7.1*x + .64*sin(4.*x+t) - t + layer * 1.32;
  float sheet = sin(phase + strand * (1.15 + .9*bend));
  float fold = .46 * cos(phase * 1.65 - strand * 1.8 + t);
  float ripple = .09*sin(31.*x + 5.*strand + bend*4. + t*2.);
  float turbulence = air * sin(53.*x + 6.*strand - t*3.);
  float detail=sheet+fold+ripple+.38*displacement+.26*turbulence;
  return amplitude*(aspect<1.?mix(portrait,detail,smoothstep(.001,.65,wings)):detail);
}

vec2 arc(vec2 a,vec2 b,vec2 c,vec2 d,float u){
  float v=1.-u;
  return v*v*v*a+3.*v*v*u*b+3.*v*u*u*c+u*u*u*d;
}
vec2 butterfly(float u,float radius,float side,vec4 fft){
  vec2 tip=vec2(1.03,.78),waist=vec2(.65,-.065),tail=vec2(.35,-.69);
  vec2 edge;
  if(u<.31) edge=arc(vec2(.015,.14),vec2(.23,.57),vec2(.72,.61),tip,u/.31);
  else if(u<.56) edge=arc(tip,vec2(.94,.59),vec2(1.,.05),waist,(u-.31)/.25);
  else if(u<.83) edge=arc(waist,vec2(.95,-.29),vec2(.58,-.53),tail,(u-.56)/.27);
  else edge=arc(tail,vec2(.39,-.46),vec2(.12,-.6),vec2(.012,-.18),(u-.83)/.17);
  edge*=1.+.022*sin(u*155.)*smoothstep(.31,.38,u);
  vec2 p=edge*radius;
  p.y+=.075*sin(10.*u+time*.6)*sin(radius*3.14159);
  float beat=sin(time*2.1-radius*.75);
  float tilt=.46+.27*beat+.24*fft.x+.14*shock;
  float z=p.x*sin(tilt);
  p.x*=side*cos(tilt);
  p.y+=z*.16+.033*sin(4.*p.x+time)*fft.y;
  return p/(1.-z*.22);
}

void main(){
  tint=vec3(1.);
  if(chapter>.5 && (chapter>1.5 || age>=1.2)){story();return;}
  float layer = floor(seed.z*4.);
  vec4 fft = levels[int(layer)];
  float energy = fft.w;
  float density = .42+.54*energy+.27*preview;
  float visibility = 1.-smoothstep(density-.07,density+.07,fract(seed.z*397.));
  if(visibility<=0. && chapter<.5){
    gl_Position=vec4(3.,0.,0.,1.);gl_PointSize=1.;light=0.;halo=0.;return;
  }
  float t = time*.42 + .32;
  float strand = seed.y*2.-1.;
  strand = mix(strand, strand*strand*strand, .91);
  float x = seed.x*2.14-1.07;
  float rnd = fract(seed.w*191.37);
  float dust = smoothstep(.68,1.,seed.w);
  float trail = step(.82,rnd);
  float lag = trail * .38 * seed.z;
  float edge = max(0.,cos(x*1.47));
  float env = .14 + .86*edge*sqrt(sqrt(edge));
  float arch = .74 + .26*sin(8.*x + layer + t);
  float y = ribbon(x,strand,layer,t-lag,fft)*env*arch;
  y += env*(.125*preview + .19*energy)*sin(4.6*x - t + .4*layer);
  float spread = .0025 + .007*energy + dust*(.025+.095*preview+.30*fft.z+.16*energy);
  float noise = sin(seed.w*451. + t*1.7 + 9.*x);
  y += noise * spread * (.2+env) * (.2+rnd);
  x += (dust*.055 + .004)*cos(130.*seed.w + t)*energy;
  if(shock>.005){
    float ring = abs(x) - 1.2*(1.-shock);
    y += .022*shock*sin(16.*ring)*exp(-18.*ring*ring);
  }
  float star = step(.975,seed.w);
  y = mix(y, (seed.y-.5)*1.95 + .04*noise,star);
  // Treble changes shimmer depth without shifting the phase of the entire field.
  float glint = sin(seed.z*335.+time*(1.18+1.6*seed.y));
  float lum = (.26+.74*rnd)*(.65+(.18+.19*fft.z)*glint);
  lum *= mix(1.,.19,trail) * (1.-.71*dust);
  lum *= (layer<.5 ? 1.45 : .67) * (1.-.64*abs(strand));
  lum *= .72+.28*sin(18.*x+strand*4.+t);
  light = mix(lum*(2.45 + .9*env), .13+.48*rnd,star)*exposure*quality;
  halo = step(.981,rnd);
  gl_PointSize = pixel*(1.52+1.02*rnd+fft.z*.48+halo*6.);
  gl_Position = vec4(x, y*clamp(aspect,1.,2.)*(1.+.24*preview),0.,1.);
  if(wings>.001){
    float group=fract(seed.w*81.);
    float morph=smoothstep(.18*seed.z,.68+.28*seed.z,wings);
    if(group<.62 && star<.5){
      float side=seed.x<.5?-1.:1.;
      float u=seed.y;
      float r=sqrt(fract(seed.x*2.));
      float veins=fract(seed.z*17.);
      if(veins<.23) r=1.-.008*rnd;
      else if(veins<.33) r=.87+.028*sin(142.*u)+.012*rnd;
      else if(veins<.57) u=(floor(u*24.)+.46+.15*sin(5.*r)+.14*rnd)/24.;
      vec2 p=butterfly(u,r,side,fft);
      if(group<.016) p=vec2(side*.023*sin(3.14159*u)*rnd,.47*u-.30);
      else if(group<.024) p=vec2(side*(.16*u*u+.01),.12+.29*u-.07*pow(u,6.));
      float scatter=.006+dust*(.07+.22*fft.z)+.024*shock;
      p+=scatter*vec2(sin(771.*seed.z+time),noise)*rnd;
      float size=min(.51,.81*aspect)*(1.+.09*energy);
      vec2 target=p*vec2(size/aspect,size);
      target.y+=.027*sin(time*1.3)-.05*preview;
      gl_Position.xy=mix(gl_Position.xy,target,morph);
      gl_Position.xy+=sin(morph*3.14159)*vec2(noise*.14,.24*sin(17.*x+t));
      float glow=(.2+.8*rnd)*(.6+.4*sin(623.*seed.z+time*3.));
      glow*=veins<.57?.91:.32;
      light=mix(light,glow*exposure*quality*(1.+fft.z),morph);
      gl_PointSize*=1.-.19*morph;
    }else if(star<.5){
      gl_Position.y*=1.-.64*wings;
      light*=1.-wings*(.88-.72*smoothstep(.17,.65,abs(x)));
    }else if(rnd>.975){
      halo=2.;
      gl_PointSize=pixel*(10.+12.*rnd);
      light*=.6+1.8*pow(.5+.5*sin(seed.z*385.+time*2.),4.);
    }
  }
  light*=visibility;
  if(chapter>.5){
    vec2 prev=gl_Position.xy;
    vec3 old=tint*light;
    float oldSize=gl_PointSize;
    story();
    float a=smoothstep(.12*seed.x,1.18,age);
    if(prev.x>2.)old=vec3(0.);
    gl_Position.xy=mix(clamp(prev,-1.,1.),gl_Position.xy,a);
    tint=mix(old,tint*light,a);
    light=1.;
    gl_PointSize=mix(oldSize,gl_PointSize,a);
  }
}`
export const fragment = `
precision highp float;
in float light;
in float halo;
in vec3 tint;
out vec4 color;
void main(){
  vec2 p = gl_PointCoord*2.-1.;
  float r = dot(p,p);
  float intensity=exp(-3.3*r);
  if(halo>.5) intensity=.125*exp(-3.*r)+exp(-42.*r);
  if(halo>1.5) intensity=exp(-60.*abs(p.x*p.y)-4.*r)+.21*exp(-12.*r);
  color = vec4(tint*light*intensity,1.);
}`
export function particles(count:number){
  const data=new Float32Array(count*4)
  let n=3905
  for(let i=0;i<data.length;i++){
    n=(Math.imul(n,1664525)+1013904223)>>>0
    data[i]=n/4294967296
  }
  return data
}
export const storyKeys=['chapter','age','skyAge','drift','mx','my','pulseX','pulseY','pulseAge','named','still'] as const
export type StoryFrame=Record<typeof storyKeys[number],number>
export type Frame=StoryFrame & {levels:Float32Array,time:number,shock:number,exposure:number,preview:number,wings:number}
export type Renderer={draw:(f:Frame,count:number,width:number,height:number,scale:number)=>void,dispose:()=>void}
export type Factory=(canvas:HTMLCanvasElement,data:Float32Array)=>Renderer
