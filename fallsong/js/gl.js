'use strict';
// The renderer: instanced lit meshes, stateless GPU particles, ribbons, sprites, HDR bloom.
// Everything is generated in code; nothing is downloaded.
const GLSL_COMMON = `
precision highp float;
uniform vec3 uDeep,uMid,uHigh;
vec3 bg(vec3 d){
  float z=d.z;
  float s=smoothstep(.62,1.,z);
  vec3 c=mix(uMid,uDeep,s*s*.55+pow(max(z,0.),40.)*.45);
  return mix(uHigh,c,smoothstep(-.7,.74,z));
}`;
const GLSL_BEND = `
uniform mat4 uVP; uniform vec4 uBend; uniform vec3 uCam;
vec3 bend(vec3 p){ float z=max(p.z,0.); p.xy+=uBend.xy*z*z; return p; }`;

const VS_MESH = `#version 300 es
${GLSL_COMMON}${GLSL_BEND}
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNor; layout(location=2) in vec4 aDat;
layout(location=3) in vec3 iPos; layout(location=4) in vec3 iScl; layout(location=5) in vec4 iRot;
layout(location=6) in vec4 iA; layout(location=7) in vec4 iB; layout(location=8) in vec4 iP;
uniform int uAnim; uniform vec2 uRoll;
out vec3 vW,vN,vL; out vec4 vDat,vA,vB,vP;
vec3 rot(vec4 q,vec3 v){ return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v); }
void main(){
  vec3 p=aPos,n=aNor; float w=aDat.z,ph=iP.x,am=iP.y;
  if(uAnim==1){ float a=(sin(ph-w*1.1)*am+am*.12)*w; float s=sign(p.x),c=cos(a),k=sin(a); float x=abs(p.x);
    p.x=s*(x*c); p.y+=x*k; n=normalize(vec3(n.x*c-s*n.y*k,n.y*c+s*n.x*k,n.z)); }
  else if(uAnim==2){ p.y+=sin(ph+p.z*2.4)*am*w; p.x+=cos(ph*.7+p.z*1.7)*am*.35*w; }
  else if(uAnim==3){ float s=1.+sin(ph-p.z*1.6)*am*w; p.xy*=s; }
  else if(uAnim==4){ p.x+=sin(ph+p.z*3.1)*am*w; p.y+=cos(ph*.83+p.z*2.6)*am*w; }
  vL=p; p=rot(iRot,p*iScl)+iPos; n=normalize(rot(iRot,n/iScl));
  p.xy=vec2(p.x*uRoll.x-p.y*uRoll.y,p.x*uRoll.y+p.y*uRoll.x);
  n.xy=vec2(n.x*uRoll.x-n.y*uRoll.y,n.x*uRoll.y+n.y*uRoll.x);
  p=bend(p); vW=p; vN=n; vDat=aDat; vA=iA; vB=iB; vP=iP;
  gl_Position=uVP*vec4(p,1.);
}`;
const FS_MESH = `#version 300 es
${GLSL_COMMON}
in vec3 vW,vN,vL; in vec4 vDat,vA,vB,vP; out vec4 o;
uniform vec3 uCam,uLDir,uLight,uAmb,uRim,uEmis; uniform float uTime,uFog,uRimK,uBeat,uD,uFogK; uniform int uStyle;
float h2(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
void main(){
  vec3 tc=vW-uCam; float dist=length(tc); vec3 V=-tc/dist; vec3 N=normalize(vN); if(dot(N,V)<0.) N=-N;
  vec3 base=mix(vA.rgb,vB.rgb,vDat.x); float em=vDat.y*vA.w; vec3 ec=uEmis; float spec=0.;
  float fade=exp(-dist*.012);
  if(uStyle==1){ // city windows on the long faces
    if(abs(vN.z)<.5){ vec2 q=vec2(abs(vN.x)>abs(vN.y)?vL.y:vL.x, vW.z+uD);
      vec2 s=vec2(6.,.85); vec2 g=vec2(q.x*s.x,q.y*s.y); vec2 c=floor(g),f=fract(g); float r=h2(c+floor(vP.x*97.));
      float lit=step(.66,r)*step(.16,f.x)*step(f.x,.84)*step(.2,f.y)*step(f.y,.8);
      float far=smoothstep(170.,60.,dist); lit=mix(.12,lit,far);
      vec3 wc=mix(vec3(1.,.62,.25),vec3(.25,.85,1.),step(.8,r)); wc=mix(wc,vec3(1.,.25,.6),step(.93,r));
      em+=lit*(.62+.4*uBeat*step(.9,r)); ec=mix(wc,ec,step(.5,vDat.y)); base*=.8; }
    else base*=1.25;
  } else if(uStyle==2){ // rock strata and grass
    float st=sin(vL.z*21.+sin(vL.x*6.)*1.4+vP.x*9.)*.5+.5; base*=mix(1.,.72+.4*st,vDat.x);
  } else if(uStyle==3){ // leaf veins, glowing
    float v=abs(fract(vDat.w*7.)-.5); em+=smoothstep(.12,.0,v)*.28*vA.w; base*=.86+.28*vDat.w;
  } else if(uStyle==4){ // iron plate
    float l=min(abs(fract(vL.z*3.)-.5),abs(fract(vDat.w*6.)-.5)); base*=mix(.62,1.,smoothstep(.0,.05,l)); spec=.8;
  } else if(uStyle==5){ // cut glass
    float k=dot(N,V)*2.2+vL.z*.6+vP.x*3.; vec3 ir=.55+.45*cos(6.283*(k+vec3(0.,.33,.67)));
    base=mix(base,base*.55+ir*.6,.6); spec=1.6;
  } else if(uStyle==6){ // ink drawing: contour lines on black
    float a=(vW.z+uD)*.16+sin(vDat.w*6.283+vP.x*5.)*.35; float l=abs(fract(a)-.5); float aa=clamp(fwidth(a),.002,.2);
    em+=smoothstep(aa*1.6+.012,aa*.4,l)*.8*smoothstep(240.,30.,dist); base*=.25;
  } else if(uStyle==7){ // living skin: soft bands and dots of light
    float b=smoothstep(.1,.0,abs(fract(vDat.w*3.+.5)-.5)); em+=b*.35*vA.w;
    base*=.82+.3*smoothstep(-.2,.6,sin(vL.z*16.+vDat.w*20.));
    spec=.5;
  }
  float nl=dot(N,uLDir); float d=nl*.5+.5; d=d*d*.85+max(nl,0.)*.35;
  vec3 amb=mix(uAmb,uDeep*.8+uAmb*.2,N.z*.5+.5);
  float nv=max(dot(N,V),0.); float rim=pow(1.-nv,2.6);
  float gray=vP.w; vec3 sp=vec3(pow(max(dot(reflect(-uLDir,N),V),0.),24.))*spec*uLight;
  vec3 c=base*(uLight*d*.78+amb*.42)+sp*.4;
  if(uRimK>1.4&&uRimK<1.6) c+=base*.13; float lum=dot(c,vec3(.3,.55,.15)); c=mix(c,vec3(.03,.014,.06)+lum*vec3(.16,.10,.26),gray);
  bool foe=uRimK>1.9; c+=(foe?mix(vB.rgb,uRim,.25):uRim)*rim*uRimK*(foe?.42:(.12+.5*d)*.8+gray*.22);
  c+=(uRimK>1.9?vB.rgb*1.25:ec)*em*(1.-gray*.85)*.95;
  c=mix(c,vec3(1.6),vB.w);
  float f=(1.-exp(-pow(dist*uFog,1.7)))*uFogK; c=mix(c,bg(-V),f);
  if(vP.z>0.){ float n=h2(floor(gl_FragCoord.xy*.5)); if(n<vP.z) discard; }
  if(dist<3.5 && h2(floor(gl_FragCoord.xy))>dist/3.5) discard;
  o=vec4(c,1.);
}`;

const VS_BG = `#version 300 es
layout(location=0) in vec2 aPos; uniform vec3 uRX,uRY,uRF; uniform float uShift; out vec3 vD; out vec2 vS;
void main(){ vD=uRF+uRX*aPos.x+uRY*(aPos.y-uShift); vS=aPos; gl_Position=vec4(aPos,.99999,1.); }`;
const FS_BG = `#version 300 es
${GLSL_COMMON}
in vec3 vD; in vec2 vS; out vec4 o; uniform float uTime,uBeat; uniform vec4 uSky; uniform vec3 uRayC; uniform vec2 uRoll;
float h1(float n){ return fract(sin(n*91.7)*4375.5); }
float n1(float x){ float i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(h1(i),h1(i+1.),f); }
float h2(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y); }
void main(){
  vec3 d=normalize(vD); vec3 c=bg(d);
  vec2 q=vec2(d.x*uRoll.x+d.y*uRoll.y,-d.x*uRoll.y+d.y*uRoll.x)/max(abs(d.z)+.15,.15);
  float r=length(q), a=atan(q.y,q.x);
  // long rays that pour out of the depth
  float ray=n1((a+3.1416)*uSky.x+uTime*.12)*n1((a+3.1416)*uSky.x*2.3-uTime*.17+9.);
  ray*=smoothstep(.02,.5,r)*smoothstep(.05,.5,d.z); c+=uRayC*ray*uSky.y*(1.+uBeat*.3);
  // rushing veils
  float l=log(r+.04); float v=n2(vec2(a*2.2+sin(a)*1.,l*2.6-uTime*1.1))*n2(vec2(a*5.-2.,l*5.-uTime*1.9)); c+=uRayC*v*uSky.z*smoothstep(0.,.35,r)*smoothstep(.05,.5,d.z);
  // stars
  if(uSky.w>0.){ vec2 g=d.xy/(1.2+abs(d.z))*70.; vec2 i=floor(g); float s=h2(i); vec2 f=fract(g)-.5; c+=vec3(1.)*uSky.w*step(.93,s)*smoothstep(.22,.0,length(f))*(.5+.5*sin(uTime*2.+s*90.)); }
  o=vec4(c,1.);
}`;

// Particles: the CPU writes each one once at birth; the GPU flies it.
const VS_PART = `#version 300 es
precision highp float;
${GLSL_BEND}
layout(location=0) in vec2 aQ; layout(location=1) in vec4 iP; layout(location=2) in vec4 iV; layout(location=3) in vec4 iC; layout(location=4) in vec4 iD;
uniform float uTime,uD,uAsp,uAddK; out vec2 vQ; out vec4 vC; flat out float vK;
// iP: pos, born · iV: vel, life · iC: rgb, size · iD: kind, drag, birth depth, stick
void main(){
  float t=uTime-iP.w, k=t/iV.w; vK=iD.x; vQ=aQ;
  if(k<0.||k>1.){ gl_Position=vec4(2.,2.,2.,1.); vC=vec4(0.); return; }
  float g=iD.y; vec3 p=iP.xyz+iV.xyz*(1.-exp(-g*t))/g; vec3 v=iV.xyz*exp(-g*t);
  p.z-=(uD-iD.z)*iD.w; v.z-=iD.w*28.;
  if(iD.x>2.5&&iD.x<3.5){ p.x+=sin(t*3.+iP.x*7.)*.6; p.y+=cos(t*2.6+iP.y*5.)*.6; }
  float s=iC.w; float a=1.-k; a*=smoothstep(0.,.06,k);
  if(iD.x>1.5&&iD.x<2.5) s*=.15+.85*(1.-pow(1.-k,3.)); else s*=mix(1.,.35,k);
  p=bend(p); vec4 c=uVP*vec4(p,1.); vec2 off;
  if(iD.x>.5&&iD.x<1.5){ vec4 c2=uVP*vec4(p-v*.045,1.); vec2 dir=c.xy/max(c.w,.1)-c2.xy/max(c2.w,.1); dir.x*=uAsp; float L=length(dir); dir=L>1e-4?dir/L:vec2(0.,1.);
    float w=s*1.19/max(c.w,.5); L=min(L,.5); vec2 nrm=vec2(-dir.y,dir.x); off=dir*(aQ.y*(w+L*.5)-L*.5)+nrm*aQ.x*w; off.x/=uAsp; c.xy+=off*c.w; }
  else { float an=iD.x>2.5&&iD.x<3.5?t*3.+iP.x:0.; vec2 r=vec2(aQ.x*cos(an)-aQ.y*sin(an),aQ.x*sin(an)+aQ.y*cos(an)); off=r*s*1.19; off.x/=uAsp; c.xy+=off; }
  if(c.w<1.) a=0.;
  vC=vec4(iC.rgb,a); gl_Position=c;
}`;
const FS_PART = `#version 300 es
precision highp float; in vec2 vQ; in vec4 vC; flat in float vK; out vec4 o; uniform float uAddK;
void main(){ float r=length(vQ),a; vec3 c=vC.rgb;
  if(vK<.5){ a=pow(max(1.-r,0.),2.); c+=a*a*.8; }
  else if(vK<1.5){ a=smoothstep(1.,0.,abs(vQ.x))*smoothstep(1.,.3,abs(vQ.y)); a*=a; c+=a*.7; }
  else if(vK<2.5){ float w=.05+.1*vC.a; a=smoothstep(w,0.,abs(r-.88)); a+=.18*smoothstep(.88,.3,r)*step(r,.88)*0.; }
  else if(vK<3.5){ vec2 q=vQ; q.y*=2.3; a=smoothstep(1.,.75,length(q)); }
  else { float x=abs(vQ.x),y=abs(vQ.y); a=max(0.,1.-r)*(.02/(x*y+.02)); a=min(a,1.5); c+=a*.5; }
  a*=vC.a; float ad=vK>2.5&&vK<3.5?1.:uAddK; o=vec4(c*a,a*(ad)); if(a<.003) discard; }`;

const VS_SPR = `#version 300 es
precision highp float;
${GLSL_BEND}
layout(location=0) in vec2 aQ; layout(location=1) in vec4 iP; layout(location=2) in vec4 iC; layout(location=3) in vec4 iD;
uniform float uAsp,uFog; uniform vec2 uRoll; out vec2 vQ; out vec4 vC; out vec4 vD; out vec3 vW;
// iP pos,size · iC rgba · iD kind, rotation, additive, extra
void main(){ vec3 p=iP.xyz; if(iD.x>9.5) p.xy=vec2(p.x*uRoll.x-p.y*uRoll.y,p.x*uRoll.y+p.y*uRoll.x); p=bend(p); vec4 c=uVP*vec4(p,1.); float an=iD.y; vec2 r=vec2(aQ.x*cos(an)-aQ.y*sin(an),aQ.x*sin(an)+aQ.y*cos(an));
  vec2 off=r*iP.w; if(iD.x>6.5&&iD.x<7.5) off=vec2(aQ.x*cos(an)*iD.w-aQ.y*sin(an),aQ.x*sin(an)*iD.w+aQ.y*cos(an))*iP.w;
  off*=1.19; off.x/=uAsp; c.xy+=off; vQ=aQ; vC=iC; vD=iD; vW=p; gl_Position=c; }`;
const FS_SPR = `#version 300 es
${GLSL_COMMON}
in vec2 vQ; in vec4 vC; in vec4 vD; in vec3 vW; out vec4 o; uniform sampler2D uTex; uniform vec3 uCam; uniform float uFog;
void main(){ float r=length(vQ),a=0.; vec3 c=vC.rgb; float k=vD.x; float ad=vD.z;
  if(k<.5){ a=pow(max(1.-r,0.),2.2); }
  else if(k<1.5){ float w=.035+vD.w; a=smoothstep(w,w*.35,abs(r-.9)); }
  else if(k<2.5){ float an=atan(vQ.y,vQ.x); float g=smoothstep(.25,.45,abs(fract(an/1.5708)-.5)); a=smoothstep(.12,.06,abs(r-.82))*g; a=max(a,smoothstep(.17,.1,r)*vD.w); }
  else if(k<3.5){ a=smoothstep(1.,.9,r); }
  else if(k<4.5){ float an=atan(vQ.y,vQ.x); a=smoothstep(.05,.02,abs(r-.86)); float n=vD.w; float s=fract((an/6.2832+.5)*n); a=max(a,smoothstep(.12,.1,abs(r-.7))*step(.2,s)*step(s,.8)*step(n,.5)*0.); a=max(a,smoothstep(.045,.02,min(abs(vQ.x),abs(vQ.y)))*step(.86,r)*step(r,1.)); }
  else if(k<5.5){ float x=abs(vQ.x),y=abs(vQ.y); a=max(0.,1.-r)*(.015/(x*y+.015)); a=min(a,1.6)*smoothstep(1.,.2,r); }
  else if(k<6.5){ float an=atan(vQ.y,vQ.x); float s=sin(an*5.+vD.w*3.-r*9.)*.5+.5; a=smoothstep(1.,.85,r)*(.18+.5*s*r*r+.5*smoothstep(.7,1.,r)); }
  else if(k<7.5){ float e=smoothstep(1.,.86,abs(vQ.y))*smoothstep(1.,.98,abs(vQ.x)); float s=step(.5,fract(vQ.x*vD.w*1.3+vQ.y*.5)); a=e*(.28+.2*s)+smoothstep(.1,.0,abs(abs(vQ.y)-.9)); }
  else if(k<8.5){ float an=atan(vQ.x,vQ.y)/6.2832+.5; a=smoothstep(.1,.06,abs(r-.88))*step(an,vD.w); }
  else { vec4 t=texture(uTex,vQ*.5+.5); a=t.a; c=mix(vC.rgb*vec3(.62,.72,.95),vC.rgb,t.r); }
  a*=vC.a; float dist=length(vW-uCam);
  if(k>8.5){ float f=1.-exp(-pow(dist*uFog,1.7)); c=mix(c,bg(normalize(vW-uCam)),f*.85); a*=smoothstep(5.,26.,dist)*(1.-f*.55); }
  if(a<.003) discard; o=vec4(c*a,a*(1.-ad)); }`;

const VS_RIB = `#version 300 es
precision highp float;
${GLSL_BEND}
layout(location=0) in vec4 aP; layout(location=1) in vec4 aT; layout(location=2) in vec4 aC; layout(location=3) in vec2 aE;
uniform float uAsp; out vec4 vC; out vec2 vE; out float vS;
// aP pos,width · aT tangent, side · aC rgba · aE additive, whiteness
void main(){ vec3 p=bend(aP.xyz); vec4 c=uVP*vec4(p,1.),c2=uVP*vec4(bend(aP.xyz+aT.xyz*.4),1.); vec2 d=c2.xy/max(c2.w,.2)-c.xy/max(c.w,.2); d.x*=uAsp; float L=length(d); d=L>1e-5?d/L:vec2(0.,1.);
  vec2 n=vec2(-d.y,d.x)*aT.w*aP.w*1.19; n.x/=uAsp; c.xy+=n; vC=aC; vE=aE; vS=aT.w; gl_Position=c; }`;
const FS_RIB = `#version 300 es
precision highp float; in vec4 vC; in vec2 vE; in float vS; out vec4 o;
void main(){ float s=abs(vS); float a=vE.y<0.?smoothstep(1.,.86,s):pow(1.-s,1.4); float core=vE.y<0.?0.:smoothstep(.5,.0,s)*vE.y; vec3 c=vE.y<0.?vC.rgb*(.75+.35*(1.-s)):vC.rgb*1.35; c=mix(c,vec3(1.5),core); a=max(a,core)*vC.a; if(a<.003) discard; o=vec4(c*a,a*(1.-vE.x)); }`;

const VS_QUAD = `#version 300 es
layout(location=0) in vec2 aPos; out vec2 vU; void main(){ vU=aPos*.5+.5; gl_Position=vec4(aPos,0.,1.); }`;
const FS_DOWN = `#version 300 es
precision highp float; in vec2 vU; out vec4 o; uniform sampler2D uTex; uniform vec2 uPx; uniform float uTh;
void main(){ vec3 c=texture(uTex,vU).rgb*4.; c+=texture(uTex,vU+uPx).rgb+texture(uTex,vU-uPx).rgb+texture(uTex,vU+vec2(uPx.x,-uPx.y)).rgb+texture(uTex,vU+vec2(-uPx.x,uPx.y)).rgb; c/=8.;
  if(uTh>0.){ float m=max(c.r,max(c.g,c.b)); c*=smoothstep(uTh,uTh+.55,m); c=min(c,vec3(6.)); } o=vec4(c,1.); }`;
const FS_UP = `#version 300 es
precision highp float; in vec2 vU; out vec4 o; uniform sampler2D uTex; uniform vec2 uPx; uniform float uK;
void main(){ vec3 c=texture(uTex,vU+vec2(-uPx.x*2.,0.)).rgb+texture(uTex,vU+vec2(uPx.x*2.,0.)).rgb+texture(uTex,vU+vec2(0.,uPx.y*2.)).rgb+texture(uTex,vU+vec2(0.,-uPx.y*2.)).rgb;
  c+=2.*(texture(uTex,vU+uPx).rgb+texture(uTex,vU-uPx).rgb+texture(uTex,vU+vec2(uPx.x,-uPx.y)).rgb+texture(uTex,vU+vec2(-uPx.x,uPx.y)).rgb); o=vec4(c/12.*uK,1.); }`;
const FS_COMP = `#version 300 es
precision highp float; in vec2 vU; out vec4 o; uniform sampler2D uTex,uBloom; uniform vec4 uWave[4]; uniform vec4 uFade; uniform vec2 uVPt; uniform float uAsp,uBloomK,uCa,uRays,uVig,uTime,uHurt,uSat;
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){ vec2 u=vU;
  for(int i=0;i<4;i++){ vec4 w=uWave[i]; if(w.w<=0.) continue; vec2 d=u-w.xy; d.x*=uAsp; float L=length(d); float x=(L-w.z)/.07; float f=exp(-x*x)*w.w; u-=vec2(d.x/uAsp,d.y)/max(L,.001)*f*.045; }
  vec2 cd=u-.5; vec3 c;
  if(uCa>.001){ vec2 e=cd*uCa*.03; c=vec3(texture(uTex,u+e).r,texture(uTex,u).g,texture(uTex,u-e).b); } else c=texture(uTex,u).rgb;
  vec3 b=texture(uBloom,u).rgb;
  if(uRays>0.){ vec2 s=(uVPt-u)*.13; vec3 g=vec3(0.); vec2 q=u; for(int i=0;i<5;i++){ q+=s; g+=texture(uBloom,q).rgb*(1.-float(i)*.17); } b+=g*uRays*.2; }
  c+=b*uBloomK;
  float l=dot(c,vec3(.25,.6,.15)); c=mix(vec3(l),c,uSat);
  float v=dot(cd,cd); c*=1.-v*uVig; c=mix(c,vec3(.9,.02,.12),uHurt*smoothstep(.12,.5,v));
  c=mix(c,uFade.rgb,uFade.a);
  vec3 s=max(c-.72,0.)/.28; c=min(c,vec3(.72))+.28*(1.-exp(-s));
  c=pow(max(c,0.),vec3(1./2.2)); c+=(h(gl_FragCoord.xy+fract(uTime))-.5)/200.; o=vec4(c,1.); }`;

class Renderer {
  constructor(canvas) {
    const gl = this.gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.__KEEP });
    if (!gl) throw new Error('This game needs WebGL 2.');
    this.canvas = canvas; this.scale = 1; this.msaa = 4; this.quality = 0;
    this.hdr = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float');
    gl.getExtension('OES_texture_float_linear');
    this.p = {
      mesh: this.prog(VS_MESH, FS_MESH), bg: this.prog(VS_BG, FS_BG), part: this.prog(VS_PART, FS_PART), spr: this.prog(VS_SPR, FS_SPR), rib: this.prog(VS_RIB, FS_RIB),
      down: this.prog(VS_QUAD, FS_DOWN), up: this.prog(VS_QUAD, FS_UP), comp: this.prog(VS_QUAD, FS_COMP),
    };
    this.quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    this.vQuad = gl.createVertexArray(); gl.bindVertexArray(this.vQuad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    // particles: a ring buffer
    this.PN = 4096; this.pData = new Float32Array(this.PN * 16); this.pHead = 0; this.pDirty = [];
    for (let i = 0; i < this.PN; i++) this.pData[i * 16 + 3] = -1e6, this.pData[i * 16 + 7] = 1;
    this.pBuf = this.instanced(this.pData, 16, gl.DYNAMIC_DRAW);
    this.SN = 700; this.sData = new Float32Array(this.SN * 12); this.sN = 0; this.sBuf = this.instanced(this.sData, 12, gl.DYNAMIC_DRAW);
    this.RN = 9000; this.rData = new Float32Array(this.RN * 14); this.rN = 0;
    this.rVao = gl.createVertexArray(); this.rBuf = gl.createBuffer(); gl.bindVertexArray(this.rVao); gl.bindBuffer(gl.ARRAY_BUFFER, this.rBuf); gl.bufferData(gl.ARRAY_BUFFER, this.rData.byteLength, gl.DYNAMIC_DRAW);
    [[0, 4, 0], [1, 4, 16], [2, 4, 32], [3, 2, 48]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 56, o); });
    this.meshes = {}; this.waves = []; this.fade = [0, 0, 0, 0]; this.cloud = this.cloudTexture();
    this.env = {}; this.draws = 0; this.tris = 0;
  }
  prog(vs, fs) {
    const gl = this.gl, p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h) + s.split('\n').slice(0, 3).join()); gl.attachShader(p, h); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[a] = gl.getUniformLocation(p, a); }
    return { p, u };
  }
  instanced(data, stride, usage) {
    const gl = this.gl, vao = gl.createVertexArray(), buf = gl.createBuffer(); gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data, usage);
    for (let i = 0; i < stride / 4; i++) { gl.enableVertexAttribArray(i + 1); gl.vertexAttribPointer(i + 1, 4, gl.FLOAT, false, stride * 4, i * 16); gl.vertexAttribDivisor(i + 1, 1); }
    return { vao, buf };
  }
  // m: {v:Float32Array(10 per vertex), i:Uint16/32Array}
  addMesh(name, m, opt = {}) {
    const gl = this.gl, vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, m.v, gl.STATIC_DRAW);
    [[0, 3, 0], [1, 3, 12], [2, 4, 24]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 40, o); });
    const cap = opt.cap || 64, ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferData(gl.ARRAY_BUFFER, cap * 88, gl.DYNAMIC_DRAW);
    [[3, 3, 0], [4, 3, 12], [5, 4, 24], [6, 4, 40], [7, 4, 56], [8, 4, 72]].forEach(([l, n, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 88, o); gl.vertexAttribDivisor(l, 1); });
    const eb = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.i, gl.STATIC_DRAW); gl.bindVertexArray(null);
    this.meshes[name] = { vao, ib, cap, n: 0, count: m.i.length, type: m.i instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, data: new Float32Array(cap * 22), anim: opt.anim || 0, style: opt.style || 0, roll: !!opt.roll, rimK: opt.rimK || 1, fogK: opt.fogK || .55 };
  }
  put(name, px, py, pz, sx, sy, sz, q, A, em, B, flash, ph, amp, dis, gray) {
    const m = this.meshes[name]; if (!m) throw new Error('no mesh ' + name); if (m.n >= m.cap) return; const d = m.data; let o = m.n++ * 22;
    d[o++] = px; d[o++] = py; d[o++] = pz; d[o++] = sx; d[o++] = sy; d[o++] = sz; d[o++] = q[0]; d[o++] = q[1]; d[o++] = q[2]; d[o++] = q[3];
    d[o++] = A[0]; d[o++] = A[1]; d[o++] = A[2]; d[o++] = em; d[o++] = B[0]; d[o++] = B[1]; d[o++] = B[2]; d[o++] = flash; d[o++] = ph || 0; d[o++] = amp || 0; d[o++] = dis || 0; d[o] = gray || 0;
  }
  sprite(x, y, z, size, c, a, kind = 0, rot = 0, add = 1, extra = 0) {
    if (this.sN >= this.SN) return; const d = this.sData; let o = this.sN++ * 12;
    d[o++] = x; d[o++] = y; d[o++] = z; d[o++] = size; d[o++] = c[0]; d[o++] = c[1]; d[o++] = c[2]; d[o++] = a; d[o++] = kind; d[o++] = rot; d[o++] = add; d[o] = extra;
  }
  // kind 0 dot · 1 spark · 2 ring · 3 petal · 4 flare. stick 1 = left behind as you fall, 0 = travels with you
  particle(x, y, z, vx, vy, vz, c, size, life, kind = 0, drag = 1.5, stick = 0) {
    const i = this.pHead; this.pHead = (this.pHead + 1) % this.PN; const d = this.pData; let o = i * 16;
    d[o++] = x; d[o++] = y; d[o++] = z; d[o++] = this.time; d[o++] = vx; d[o++] = vy; d[o++] = vz; d[o++] = life; d[o++] = c[0]; d[o++] = c[1]; d[o++] = c[2]; d[o++] = size; d[o++] = kind; d[o++] = drag; d[o++] = this.D; d[o] = stick;
    this.pDirty.push(i);
  }
  // pts: flat [x,y,z,...]; width and alpha are functions of 0..1 along the strip. white<0 draws solid cloth.
  ribbon(pts, n, width, c, alpha, add = 1, white = 1) {
    if (this.rN + n * 2 + 2 > this.RN || n < 2) return; const d = this.rData; let o = this.rN * 14;
    const put = (i, side) => {
      const a = Math.max(0, i - 1) * 3, b = Math.min(n - 1, i + 1) * 3, k = i * 3, t = i / (n - 1); let tx = pts[b] - pts[a], ty = pts[b + 1] - pts[a + 1], tz = pts[b + 2] - pts[a + 2]; const l = Math.hypot(tx, ty, tz) || 1;
      d[o++] = pts[k]; d[o++] = pts[k + 1]; d[o++] = pts[k + 2]; d[o++] = width(t); d[o++] = tx / l; d[o++] = ty / l; d[o++] = tz / l; d[o++] = side; d[o++] = c[0]; d[o++] = c[1]; d[o++] = c[2]; d[o++] = alpha(t); d[o++] = add; d[o++] = white;
    };
    put(0, -1); for (let i = 0; i < n; i++) { put(i, -1); put(i, 1); } put(n - 1, 1); this.rN += n * 2 + 2;
  }
  wave(x, y, k = 1, speed = 1) { this.waves.push({ x, y, t: 0, k, s: speed }); if (this.waves.length > 4) this.waves.shift(); }
  cloudTexture() {
    const s = 256, cv = document.createElement('canvas'); cv.width = cv.height = s; const c = cv.getContext('2d'), im = c.createImageData(s, s), blobs = [];
    for (let i = 0; i < 46; i++) { const a = hash(i) * TAU, r = Math.pow(hash(i + 50), .7) * 74; blobs.push([128 + Math.cos(a) * r * 1.15, 134 + Math.sin(a) * r * .62, 18 + hash(i + 99) * 30]); }
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
      let a = 1, lit = 0, w = 0; for (const b of blobs) { const dx = x - b[0], dy = y - b[1], q = 1 - (dx * dx + dy * dy) / (b[2] * b[2]); if (q > 0) { const k = q * q; a *= 1 - k * .55; lit += k * clamp(.62 - (dx * .35 + dy) / b[2] * .55, 0, 1); w += k; } }
      const o = (y * s + x) * 4, L = w ? lit / w : 1; im.data[o] = im.data[o + 1] = im.data[o + 2] = L * 255; im.data[o + 3] = (1 - a) * 255 * smooth(0, .25, 1 - a);
    }
    const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); return t;
  }
  tex(w, h) {
    const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    if (this.hdr) gl.texStorage2D(gl.TEXTURE_2D, 1, gl.R11F_G11F_B10F, w, h); else gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h };
  }
  resize(cssW, cssH, dpr) {
    const gl = this.gl, W = Math.max(2, Math.round(cssW * dpr)), H = Math.max(2, Math.round(cssH * dpr));
    if (W === this.W && H === this.H && this.msaa === this.curMsaa) return;
    this.W = W; this.H = H; this.curMsaa = this.msaa; this.canvas.width = W; this.canvas.height = H;
    const kill = (o) => { if (!o) return; if (o.t) gl.deleteTexture(o.t); gl.deleteFramebuffer(o.f); if (o.rb) o.rb.forEach(r => gl.deleteRenderbuffer(r)); };
    kill(this.scene); kill(this.ms); (this.bl || []).forEach(kill);
    this.scene = this.tex(W, H);
    const f = gl.createFramebuffer(), rb = [gl.createRenderbuffer(), gl.createRenderbuffer()], n = Math.min(this.msaa, gl.getParameter(gl.MAX_SAMPLES)); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.bindRenderbuffer(gl.RENDERBUFFER, rb[0]); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, this.hdr ? gl.R11F_G11F_B10F : gl.RGBA8, W, H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, rb[0]);
    gl.bindRenderbuffer(gl.RENDERBUFFER, rb[1]); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.DEPTH_COMPONENT24, W, H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb[1]);
    this.ms = { f, rb }; this.bl = []; let w = W >> 1, h = H >> 1; for (let i = 0; i < 5; i++) { this.bl.push(this.tex(Math.max(w, 2), Math.max(h, 2))); w >>= 1; h >>= 1; }
  }
  begin(time, D) { this.time = time; this.D = D; this.sN = 0; this.rN = 0; for (const k in this.meshes) this.meshes[k].n = 0; }
  // cam {pos, fwd, up, fov(tan half vertical), shift}
  setCamera(cam) {
    const asp = this.W / this.H, n = .4, f = 700, t = cam.tan, z = cam.fwd; let l = Math.hypot(z[0], z[1], z[2]); const F = [z[0] / l, z[1] / l, z[2] / l], up = cam.up;
    let R = [F[1] * up[2] - F[2] * up[1], F[2] * up[0] - F[0] * up[2], F[0] * up[1] - F[1] * up[0]]; l = Math.hypot(R[0], R[1], R[2]); R = R.map(v => -v / l); // x to the right with +z going away
    const U = [F[1] * R[2] - F[2] * R[1], F[2] * R[0] - F[0] * R[2], F[0] * R[1] - F[1] * R[0]], p = cam.pos;
    const V = new Float32Array([R[0], U[0], F[0], 0, R[1], U[1], F[1], 0, R[2], U[2], F[2], 0, -(R[0] * p[0] + R[1] * p[1] + R[2] * p[2]), -(U[0] * p[0] + U[1] * p[1] + U[2] * p[2]), -(F[0] * p[0] + F[1] * p[1] + F[2] * p[2]), 1]);
    const P = new Float32Array(16); P[0] = 1 / (t * asp); P[5] = 1 / t; P[8] = 0; P[9] = cam.shift || 0; P[10] = (f + n) / (f - n); P[11] = 1; P[14] = -2 * f * n / (f - n);
    this.VP = mat4Mul(P, V); this.cam = cam; this.asp = asp; this.camPos = p;
    this.rays = { X: R.map(v => v * t * asp), Y: U.map(v => v * t), F, s: cam.shift || 0 };
  }
  project(x, y, z) {
    const b = this.bendV, m = this.VP, zz = z > 0 ? z * z : 0; x += b[0] * zz; y += b[1] * zz; const w = m[3] * x + m[7] * y + m[11] * z + m[15];
    return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w, w];
  }
  // look: palette + sky · fx: post settings
  draw(look, fx) {
    const gl = this.gl, P = this.p, W = this.W, H = this.H; this.draws = 0; this.tris = 0;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.ms.f); gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL); gl.clearColor(0, 0, 0, 1); gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT);
    const pal = (u) => { gl.uniform3fv(u.uDeep, look.deep); gl.uniform3fv(u.uMid, look.mid); gl.uniform3fv(u.uHigh, look.high); };
    const cam = (u) => { gl.uniformMatrix4fv(u.uVP, false, this.VP); gl.uniform4f(u.uBend, this.bendV[0], this.bendV[1], 0, 0); if (u.uCam) gl.uniform3fv(u.uCam, this.camPos); if (u.uAsp) gl.uniform1f(u.uAsp, this.asp); };
    // meshes
    let u = P.mesh.u; gl.useProgram(P.mesh.p); pal(u); cam(u); gl.uniform3fv(u.uLDir, look.ldir); gl.uniform3fv(u.uLight, look.light); gl.uniform3fv(u.uAmb, look.amb); gl.uniform3fv(u.uRim, look.rim); gl.uniform3fv(u.uEmis, look.emis);
    gl.uniform1f(u.uTime, this.time); gl.uniform1f(u.uFog, look.fog); gl.uniform1f(u.uBeat, fx.beat); gl.uniform1f(u.uD, this.D % 4000);
    const cr = Math.cos(look.roll), sr = Math.sin(look.roll);
    for (const k in this.meshes) {
      const m = this.meshes[k]; if (!m.n) continue; gl.uniform1i(u.uAnim, m.anim); gl.uniform1i(u.uStyle, m.style); gl.uniform1f(u.uRimK, m.rimK); gl.uniform1f(u.uFogK, m.roll ? 1 : m.fogK); if (m.roll) gl.uniform2f(u.uRoll, cr, sr); else gl.uniform2f(u.uRoll, 1, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, m.ib); gl.bufferSubData(gl.ARRAY_BUFFER, 0, m.data.subarray(0, m.n * 22)); gl.bindVertexArray(m.vao); gl.drawElementsInstanced(gl.TRIANGLES, m.count, m.type, 0, m.n); this.draws++; this.tris += m.count / 3 * m.n;
    }
    // sky behind everything already drawn
    u = P.bg.u; gl.useProgram(P.bg.p); pal(u); const r = this.rays; gl.uniform3fv(u.uRX, r.X); gl.uniform3fv(u.uRY, r.Y); gl.uniform3fv(u.uRF, r.F); gl.uniform1f(u.uShift, r.s);
    gl.uniform1f(u.uTime, this.time % 600); gl.uniform1f(u.uBeat, fx.beat); gl.uniform4fv(u.uSky, look.sky); gl.uniform3fv(u.uRayC, look.ray); gl.uniform2f(u.uRoll, cr, sr); gl.bindVertexArray(this.vQuad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    // transparent layers, premultiplied
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    const sprites = (from, to) => { if (to <= from) return; u = P.spr.u; gl.useProgram(P.spr.p); pal(u); cam(u); gl.uniform1f(u.uFog, look.fog); gl.uniform2f(u.uRoll, cr, sr); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.cloud); gl.bindBuffer(gl.ARRAY_BUFFER, this.sBuf.buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.sData.subarray(from * 12, to * 12)); gl.bindVertexArray(this.sBuf.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, to - from); this.draws++; };
    sprites(0, this.sSplit || 0);
    if (this.rN) { u = P.rib.u; gl.useProgram(P.rib.p); cam(u); gl.bindBuffer(gl.ARRAY_BUFFER, this.rBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.rData.subarray(0, this.rN * 14)); gl.bindVertexArray(this.rVao); gl.drawArrays(gl.TRIANGLE_STRIP, 0, this.rN); this.draws++; }
    if (this.pDirty.length) { gl.bindBuffer(gl.ARRAY_BUFFER, this.pBuf.buf); const q = this.pDirty; if (q.length > 600) gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.pData); else { let a = q[0], b = q[0]; for (let i = 1; i <= q.length; i++) { if (i < q.length && q[i] === b + 1) b++; else { gl.bufferSubData(gl.ARRAY_BUFFER, a * 64, this.pData.subarray(a * 16, (b + 1) * 16)); a = b = q[i]; } } } this.pDirty.length = 0; }
    u = P.part.u; gl.useProgram(P.part.p); cam(u); gl.uniform1f(u.uTime, this.time); gl.uniform1f(u.uD, this.D); gl.uniform1f(u.uAddK, look.cover); gl.bindVertexArray(this.pBuf.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.PN); this.draws++;
    sprites(this.sSplit || 0, this.sN);
    gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.depthMask(true);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.ms.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.scene.f); gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST); if (gl.invalidateFramebuffer) gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, [gl.COLOR_ATTACHMENT0, gl.DEPTH_ATTACHMENT]);
    // bloom
    gl.bindVertexArray(this.vQuad); gl.activeTexture(gl.TEXTURE0); u = P.down.u; gl.useProgram(P.down.p); let src = this.scene; const N = fx.bloomLv || 5;
    for (let i = 0; i < N; i++) { const b = this.bl[i]; gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.viewport(0, 0, b.w, b.h); gl.bindTexture(gl.TEXTURE_2D, src.t); gl.uniform2f(u.uPx, 1 / src.w, 1 / src.h); gl.uniform1f(u.uTh, i ? 0 : look.bloomT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); src = b; }
    u = P.up.u; gl.useProgram(P.up.p); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    for (let i = N - 1; i > 0; i--) { const b = this.bl[i - 1], s = this.bl[i]; gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.viewport(0, 0, b.w, b.h); gl.bindTexture(gl.TEXTURE_2D, s.t); gl.uniform2f(u.uPx, .5 / s.w, .5 / s.h); gl.uniform1f(u.uK, .85); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    gl.disable(gl.BLEND);
    // composite
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); u = P.comp.u; gl.useProgram(P.comp.p); gl.bindTexture(gl.TEXTURE_2D, this.scene.t); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.bl[0].t); gl.uniform1i(u.uTex, 0); gl.uniform1i(u.uBloom, 1);
    const wv = new Float32Array(16); this.waves.forEach((w, i) => { wv[i * 4] = w.x * .5 + .5; wv[i * 4 + 1] = w.y * .5 + .5; wv[i * 4 + 2] = w.t * 1.1 * w.s; wv[i * 4 + 3] = w.k * Math.max(0, 1 - w.t); }); gl.uniform4fv(u.uWave, wv);
    gl.uniform4fv(u.uFade, this.fade); const vp = this.project(0, 0, 400); gl.uniform2f(u.uVPt, vp[0] * .5 + .5, vp[1] * .5 + .5); gl.uniform1f(u.uAsp, this.asp); gl.uniform1f(u.uBloomK, look.bloom); gl.uniform1f(u.uCa, fx.ca); gl.uniform1f(u.uRays, fx.rays ? look.rays : 0); gl.uniform1f(u.uVig, look.vig); gl.uniform1f(u.uTime, this.time % 10); gl.uniform1f(u.uHurt, fx.hurt); gl.uniform1f(u.uSat, fx.sat);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.activeTexture(gl.TEXTURE0);
  }
}
