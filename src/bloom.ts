export const bloomGLSL=`
mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
vec2 radial(float a){return vec2(cos(a),sin(a));}
float hash1(float n){return fract(sin(n*33.21+1.57)*4312.55);}
const float tau=6.2831853;
vec2 lily(float clock,float ar,float power,out vec3 ink,out float size){
 float growth=chapter>1.5?8.:age; float u=seed.x, v=seed.y*2.-1., r=seed.z, type=seed.w;
 float fi=floor(r*6.), j=fract(r*6.)*6., k=floor(j), toss=fract(j);
 float spin=fi*1.256637+.22*sin(fi*3.);
 float side=step(fi,4.5);
 vec2 ray=radial(spin);
 vec3 root=vec3(.02,-.08,0.);
 vec3 base=root+vec3(ray.x*.285*side,.14+.07*sin(4.*fi)+.18*(1.-side),ray.y*.285*side);
 vec3 axis=normalize(vec3(ray.x*side,.48+.28*sin(fi*1.8)+1.35*(1.-side),ray.y*side));
 vec3 tangent=normalize(cross(axis,vec3(.01,1.,.02)));
 vec3 up=cross(tangent,axis);
 float phase=k*tau/6.+fi*.51+.12*sin(fi+k);
 float delay=hash1(k+fi*7.);
 float open=smoothstep(2.+delay*1.35,5.5+delay*1.5,growth);
 float breeze=sin(clock*1.2+phase)*.024+.012*power;
 float a=phase+.37*sin(u*4.+phase)*open+breeze;
 vec3 dir=up*cos(a)+tangent*sin(a);
 vec3 across=-up*sin(a)+tangent*cos(a);
 vec3 p;
 float glow=.5+.5*toss;
 size=1.48;
 if(type<.085){
   float branch=step(.052,type);
   vec3 trunk=mix(vec3(-.07,-1.28,.08),root,u)+vec3(.049*sin(3.14159*u),0.,0.);
   p=mix(trunk,mix(root,base,u)-vec3(0.,.03*sin(u*3.14),0.),branch);
   p.xz+=radial(r*tau*6.)*mix(.014,.007,branch);
   ink=vec3(.141,.361,.263)*(.18+.33*glow)*(.75+.25*cos(r*tau*6.));
 }else if(type<.64){
   // Each tepal rolls backwards through more than half a turn as the bud opens.
   float b=u*(3.86+.61*sin(phase+fi));
   float along=.168*sin(b)+.031*u;
   float outwards=.164*(1.-cos(b))+.051*u;
   float width=(.007+.026*pow(max(0.,sin(3.14159*u)),.72))*(1.-.84*pow(u,8.));
   float edge=abs(v);
   float flute=.014*sin(28.*u+phase)*u*edge*edge;
   vec3 bud=axis*(u*.255)+dir*(.046*sin(u*3.14));
   vec3 petal=axis*(along+flute)+dir*(outwards+.019*edge*edge+.01*sin(u*14.+phase))+across*(width*v+.023*sin(u*6.+phase));
   p=base+mix(bud,petal,open)*(1.+.095*sin(phase*7.+fi)) + across*width*v*(1.-open);
   ink=mix(vec3(.545,0.,0.),vec3(1.,.09,.205),u)*(.24+.41*glow);
   ink+=vec3(.27,.055,.075)*(smoothstep(.79,1.,edge)+.45*pow(1.-edge,8.));
   ink*=.7+.3*sin(phase+fi);
 }else if(type<.895){
   float fil=smoothstep(3.+delay,6.6+delay,growth);
   float tip=step(.877,type);
   float s=mix(u,1.,tip);
   float len=(.67+.11*sin(phase*3.+fi))*(.14+.86*fil);
   vec3 normal=up*cos(phase)+tangent*sin(phase);
   vec3 hook=vec3(0.,.49*s*s-.175*s,0.)+normal*(.46*s*s-.04*s);
   p=base+len*(axis*(s-.19*s*s)+hook);
   p+=mix(.0018,.004,tip)*v*normal+across*mix(.002,.017,tip)*(toss-.5)*2.;
   ink=mix(vec3(.76,.035,.084),vec3(1.,.23,.28),s*s)*(.41+.29*toss);
   ink=mix(ink,vec3(1.,.68,.19)*.71,tip)*fil;
   size=1.28+tip*.55;
 }else{
   p=vec3(v*ar,fract(u+clock*(.014+.02*r))*2.4-1.2,r*2.-1.);
   ink=vec3(1.,.07,.12)*(.11+.42*pow(toss,6.));
   size=1.+3.*pow(toss,5.);
 }
 p.xz=turn(.47+.39*sin(clock*.21)+mx*.33)*p.xz;
 p.yz=turn(.22+my*.13+.042*sin(clock*.29))*p.yz;
 float depth=1./(1.05-.18*p.z);
 float scale=min(.72,ar*.84);
 vec2 projected=p.xy*depth*scale/vec2(ar,1.)+vec2(.024*mx,.135+.02*my);
 if(type>=.895)projected=vec2(v*1.05+.07*sin(clock*.22+r*18.),p.y);
 float focus=abs(p.z-.13);
 size+=focus*1.4;
 ink*=depth*(.91+.09*sin(254.*seed.w+clock*2.6)+.21*power)/(1.+1.7*focus);
 ink*=1.-smoothstep(.25,.72,-projected.y);
 float beginAt=type<.085?.12+u*1.06:1.05+.82*fi/6.+toss*.62;
 float attract=smoothstep(beginAt,beginAt+1.44,growth);
 vec2 cloud=vec2(2.*seed.y-1.,2.*u-1.)+.06*radial(clock*.44+13.*r);
 ink=mix(vec3(.32,.013,.029)*(.16+.7*toss),ink,attract);
 return mix(cloud,projected,attract)+.22*radial(9.*r+clock)*sin(attract*3.14159);
}
`

