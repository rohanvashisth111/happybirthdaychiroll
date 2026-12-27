export const fireworkGLSL=`
vec3 sparkColor(float i){
 if(i<1.)return vec3(1.,.055,.135);
 if(i<2.)return vec3(1.,.68,.29);
 if(i<3.)return vec3(.84,.91,1.);
 if(i<4.)return vec3(.59,.38,1.);
 return vec3(1.,.24,.51);
}
vec2 fireworks(float ar,float power,out vec3 ink,out float size){
 float r=seed.x,u=seed.y,v=seed.z,b=seed.w;
 float t=still>.5?11.:age;
 float ratio=min(ar,2.25);
 float w=ratio/ar;
 float rnd=fract(157.*r);
 size=1.5+1.3*rnd;
 float lettering=step(b,.46);
 if(lettering>.5 && t>9.){
   bool upper=b<.218;
   float sparse=smoothstep(1.15,2.85,quality);
   vec2 glyph=letterPoint/512.+(.38-.145*sparse)*radial(513.*u)*sqrt(fract(377.*u));
   vec2 dst=glyph*(upper?.0201:.0295)*vec2(w,ratio);
   dst.y+=.16+(upper?.149:-.131)*ratio;
   ink=mix(vec3(1.,.45,.13),vec3(1.,.94,.75),rnd)*(upper?.66:.84)*(.59+.41*sin(t*3.+v*442.))*(.9+.3*power);
   size=clamp(1.48+ratio*.29,1.5,2.1)+sparse*1.15;
   return dst;
 }
 float group=floor(fract(b*9.41)*9.);
 float cycle=floor(max(0.,t-2.2-.56*group)/5.4);
 float id=group+cycle*9.;
 float style=mod(id,5.);
 float birth=2.2+.56*group+cycle*5.4;
 float life=t-birth;
 float side=mod(id,2.)<1.?-1.:1.;
 vec2 center=vec2(side*(.44+.44*hash1(id)),.12+.64*hash1(id+8.));
 if(birth>6. && ar<1.28){
   center.x*=.82;
   center.y=.58+.23*hash1(id+8.);
 }
 if(id<.5)center=vec2(0.,.41);
 float delay=pow(fract(v*357.),3.);
 float e=max(0.,life-delay*min(life,style==1.?1.48:.88));
 vec2 pos=mix(vec2(center.x*.82,-1.),center,1.-pow(1.-clamp(life+1.,0.,1.),2.));
 ink=sparkColor(style);
 if(t<2.2){
   float lift=smoothstep(.96,2.2,t-delay*.27);
   pos=vec2(.024*sin(4.*lift),mix(.06,.41,lift)-.22*sin(lift*3.14159));
   ink=vec3(1.,.8,.46)*(.1+.73*rnd)*step(b,.035);
   return pos+radial(u*tau)*r*.009;
 }
 if(life<0.){
   ink*=step(-1.,life)*step(u,.075)*rnd*(1.-delay);
   pos.y-=delay*.32;
   pos.x+=.012*sin(u*600.)*delay;
 }else{
   float rays=style==1.?66.:124.;
   float ray=floor(u*rays);
   float a=tau*ray/rays+.04*id;
   float z=hash1(ray+id*13.)*2.-1.;
   float radius=sqrt(max(0.,1.-z*z));
   float velocity=(.55+.5*hash1(id+47.))*min(1.,ar*1.05);
   vec2 direction=radial(a)*radius;
   if(style==2.)direction=radial(u*tau)*sqrt(r);
   if(style==3.){
     float petal=floor(u*6.);
     float k=fract(u*6.);
     direction=radial(petal*tau/6.+.53*sin(4.1*k)+id)*(.24+.76*sin(2.36*k));
     if(rnd>.82)direction=radial(petal*tau/6.+.14*k)*1.32*k;
     ink=mix(vec3(1.,.03,.11),vec3(1.,.35,.22),k);
   }
   if(style==4.)direction.y=abs(direction.y)*.76;
   float drag=1.-exp(-1.96*e);
   pos=center+direction*velocity*drag/vec2(ar,1.);
   pos.y-=(style==1.?.125:style==4.?.21:.085)*e*e;
   pos+=radial(r*419.)*(.002+.006*e)*rnd;
   float fade=1.-smoothstep(.36,style==1.?3.5:2.65,life+.48*rnd);
   if(r<.043){
     pos=center+radial(tau*u)*velocity*(1.-exp(-2.3*life))*1.16/vec2(ar,1.);
     fade*=.45*(1.-smoothstep(.1,1.1,life));
   }
   ink*=fade*(1.-.82*delay)*(.48+.91*pow(.5+.5*sin(t*13.+u*493.),4.));
   ink+=vec3(1.,.67,.3)*exp(-6.*e)*fade*.48;
   if(style==2.)ink*=.3+1.4*pow(.5+.5*cos(v*112.+t*17.),5.);
 }
 float settle=smoothstep(6.5,8.7,t);
 ink*=1.-.994*settle*(1.-smoothstep(.275*ratio,.275*ratio+.15,abs(pos.y-.16)))*(1.-smoothstep(.91,.99,abs(pos.x)));
 if(lettering>.5 && t>4.35){
   float launch=4.4+floor(r*7.)*.112;
   float s=t-launch;
   float column=(floor(r*7.)-3.)*.224*w;
   vec2 origin=vec2(column,.17+.14*cos(22.*column));
   vec2 jet=mix(vec2(column*.73,-1.1),origin,1.-pow(1.-clamp(s-.16*delay,0.,1.),2.));
   float burst=1.-exp(-2.8*max(0.,s-1.));
   vec2 scatter=jet+radial(u*tau)*v*burst*.89/vec2(ar,1.);
   scatter.y-=.33*burst*burst;
   float join=smoothstep(1.48+.57*u,3.4+.55*rnd,s);
   bool upper=b<.218;
   vec2 glyph=letterPoint/512.;
   float unit=upper?.0201:.0295;
   float sparse=smoothstep(1.15,2.85,quality);
   vec2 dest=(glyph+(.38-.145*sparse)*radial(513.*u)*sqrt(fract(377.*u)))*unit*vec2(w,ratio);
   dest.y+=.16+(upper?.149:-.131)*ratio;
   pos=mix(scatter,dest,join);
   vec3 gold=mix(vec3(1.,.45,.13),vec3(1.,.94,.75),rnd);
   ink=mix(sparkColor(floor(r*5.))*.55,gold*(upper?.66:.84),join);
   ink*=smoothstep(.05,.42,s)*(.59+.41*sin(t*3.+v*442.));
   size=mix(2.1,clamp(1.48+ratio*.29,1.5,2.1)+sparse*1.15,join);
 }else if(b>.94 && t>7.){
   pos=vec2(2.*r-1.,1.-2.*fract(v+t*(.072+.08*u)));
   ink=vec3(1.,.54,.17)*rnd*pow(fract(u*8.),6.)*smoothstep(.22,.54,abs(pos.y-.18));
 }
 ink*=.9+.3*power;
 return pos;
}
`
