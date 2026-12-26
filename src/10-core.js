// ───────────────────────── 1. 기본 도구와 공용 셰이더 ─────────────────────────
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
function fail(e){console.error(e);$('#err').hidden=false;$('#errT').textContent='이 브라우저에서 3D 그래픽(WebGL2)을 쓸 수 없거나 라이브러리를 받지 못했어요. 새로고침하거나 크롬 최신판으로 열어 보세요. ('+(e&&e.message||e)+')';}
let THREE;
for(const u of ['https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js','https://unpkg.com/three@0.170.0/build/three.module.min.js']){
  try{THREE=await import(u);break;}catch(e){if(u.includes('unpkg')){fail(e);throw e;}}
}
const V3=THREE.Vector3, M4=THREE.Matrix4, C3=THREE.Color;
const TAU=Math.PI*2, PI=Math.PI;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
const angD=(a,b)=>{let d=(b-a)%TAU;if(d>PI)d-=TAU;if(d<-PI)d+=TAU;return d;};
const hyp=Math.hypot, sgn=Math.sign, abs=Math.abs, rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a), pick=a=>a[Math.random()*a.length|0];
const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x);};
function RNG(s){const f=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  f.r=(a,b)=>a+f()*(b-a);f.i=(a,b)=>Math.floor(a+f()*(b-a+1));f.p=a=>a[f()*a.length|0];f.c=p=>f()<p;return f;}
const _colC={};const col=h=>_colC[h]||(_colC[h]=new C3(h));

// 도시 격자: 도로선 0~NL, 간격 PIT, 가운데 HN번 선은 대로(위에 고가도로). 값은 도시마다 다르고 setVars가 바꾼다
let WI=0,DAY=false,HILL=null,LMW=1200,MCZ=0,NL=12,HN=6,PIT=84,HALF=504,ISL=536,MAPW=1200,LH={x:548,z:548},DECK=[],BND={x0:-760,x1:760,z0:-760,z1:760};
const L=i=>(i-HN)*PIT, hw=i=>i===HN?14:9, laneOff=i=>i===HN?10.4:4.6;
const DIR=[[1,0],[0,1],[-1,0],[0,-1]];
const nearI=v=>clamp(Math.round(v/PIT)+HN,0,NL);
const DIST1=[
  {n:'백야구',d:'빛을 독점한 회사들의 땅',fog:'#6f86a6',neon:['#eaf4ff','#a9d4ff','#ffffff','#7fb8ff'],wall:['#8b95a3','#6c7686','#aab2bd'],lamp:'#dcecff'},
  {n:'고가단지',d:'불 켜진 창마다 야근 중',fog:'#8a5a3c',neon:['#ff8a3c','#ffcf8a','#9dffb0','#ffb35c'],wall:['#8a7f78','#a3988f','#6f6a70'],lamp:'#ffa04d'},
  {n:'용접골',d:'쇠와 불꽃이 자는 법을 모르는 곳',fog:'#5c4a9c',neon:['#8a7cff','#ff6a1f','#c8ff4a','#b58cff'],wall:['#4d4858','#5f5560','#3e4252'],lamp:'#a79bff'},
  {n:'초롱시장',d:'등불 아래 없는 게 없다',fog:'#8d4562',neon:['#ff4a4a','#ff9a3c','#ff5fa8','#4dffc3','#ffd24a'],wall:['#6b4a48','#7d5f55','#54404a'],lamp:'#ffb27a'},
  {n:'등대항',d:'바다 냄새와 녹슨 크레인',fog:'#2b7f88',neon:['#2fe6d0','#3a9dff','#ffd08a','#6affb8'],wall:['#4c6066','#5d6f70','#3c4c58'],lamp:'#7ff0e2'}];
const distB1=(bi,bj)=>bi>=4&&bi<=7&&bj>=4&&bj<=7?0:bi<6?(bj<6?1:3):(bj<6?2:4);
let DIST=DIST1,distB=distB1;
// 세 번째 도시는 항구가 가로지른다: 물 위 줄(JH0~JH1)은 다리(BRI)에서만 이어진다
const BRI=[5,14,23],JH0=15,JH1=19,wetRow=j=>WI===2&&j>JH0&&j<JH1,nodeOK=(i,j)=>!wetRow(j)||BRI.includes(i);
const distAt=(x,z)=>distB(clamp(Math.floor(x/PIT)+HN,0,NL-1),clamp(Math.floor(z/PIT)+HN,0,NL-1));

// 셰이더가 함께 쓰는 값
const U={uTime:{value:0},uPower:{value:1},uMoon:{value:.25},uRain:{value:1},uFogD:{value:.0032},uCam:{value:new V3()},
  uEmp:{value:[0,1,2].map(()=>new THREE.Vector4(0,0,1,0))},uLM:{value:null},uTint:{value:null},uAtlas:{value:null},
  uPL:{value:Array.from({length:6},()=>new THREE.Vector4(0,-99,0,1))},uPC:{value:Array.from({length:6},()=>new V3())},
  uHead:{value:new THREE.Vector4(0,-99,0,0)},uHeadD:{value:new V3(0,0,1)},uEnv:{value:null},uRefl:{value:null},uReflM:{value:new M4()},uReflOn:{value:1},
  uMap:{value:1/1200},uGrid:{value:new THREE.Vector4(84,6,504,536)},uDay:{value:0},uDusk:{value:0},uSun:{value:new V3(-.355,.616,.70).normalize()},uSunC:{value:new V3(2.5,2.25,1.85)},uShd:{value:null},uShM:{value:1/1900},uDyn:{value:null},uDynC:{value:new THREE.Vector4(0,0,1/70,0)},uFlyR:{value:900},uTwi:{value:0},uNite:{value:0},uWet:{value:1},uHarb:{value:new THREE.Vector2(1e6,1e6)}};
const GL=/*glsl*/`
precision highp float;
uniform float uTime,uPower,uMoon,uRain,uFogD;uniform vec3 uCam;uniform vec4 uEmp[3];uniform sampler2D uLM,uTint;
uniform vec4 uPL[6];uniform vec3 uPC[6];uniform vec4 uHead;uniform vec3 uHeadD;
uniform float uMap,uDay,uDusk,uShM;uniform vec4 uGrid;uniform float uTwi,uNite,uWet;uniform vec2 uHarb;uniform vec3 uSun,uSunC;uniform sampler2D uShd;
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}
vec2 muv(vec2 p){return p*uMap+.5;}
float power(vec2 p){float k=uPower;for(int i=0;i<3;i++){float d=distance(p,uEmp[i].xy);k*=1.-uEmp[i].w*(1.-smoothstep(uEmp[i].z*.82,uEmp[i].z,d));}return k;}
vec3 tintAt(vec2 p){return texture2D(uTint,muv(p)).rgb;}
// 낮: 하늘색, 해 그림자(위에서 구워 둔 '그늘 높이' 지도)
vec3 skyDay(vec3 d){float y=max(d.y,0.);float s=max(dot(d,uSun),0.);float k=pow(clamp(y*1.3,0.,1.),.55);vec3 c=mix(vec3(.60,.79,.93),vec3(.085,.27,.68),k);c=mix(c,vec3(.93,.92,.86),exp(-y*10.)*.4);
 vec3 u=mix(vec3(1.25,.50,.22),vec3(.16,.17,.42),pow(clamp(y*1.5,0.,1.),.6));u=mix(u,vec3(1.3,.32,.30),exp(-pow((y-.16)*6.,2.))*.4);c=mix(c,u,uDusk);return c+uSunC*(.06*pow(s,6.)+.22*pow(s,70.));}
float sunVis(vec3 p){return smoothstep(-.4,.4,p.y-texture2D(uShd,p.xz*uShM+.5).r+.1);}
float sunSoft(vec3 p){float a=0.;for(int i=0;i<4;i++){float t=float(i)*1.571+.6;a+=sunVis(p+vec3(cos(t),0.,sin(t))*.62);}return a*.25;}
vec3 dayLight(vec3 n,vec3 wp,float v){float pw=mix(.22,1.,power(wp.xz));vec3 up=skyDay(vec3(0.,1.,0.))*.75+vec3(.20,.22,.24)*(1.-uDusk*.6);vec3 dn=mix(vec3(.36,.30,.24),vec3(.30,.18,.16),uDusk);return mix(dn,up,n.y*.5+.5)*mix(.76,1.,v)*mix(.55,1.,pw)+uSunC*max(dot(n,uSun),0.)*v*pw;}
// 땅거미: 해가 막 넘어간 하늘. 서쪽만 아직 붉다
const vec3 WST=vec3(-.93,.06,.36);
vec3 skyTwi(vec3 d){float y=max(d.y,0.);vec2 q=normalize(d.xz+1e-4);float w=dot(q,vec2(-.932,.361))*.5+.5;float w3=w*w*w;
 vec3 c=mix(vec3(.075,.125,.31),vec3(.016,.040,.135),pow(clamp(y*1.3,0.,1.),.55));vec3 h=mix(vec3(.135,.150,.300),vec3(1.18,.43,.17),w3*w);
 c=mix(c,h,exp(-y*mix(8.5,4.6,w))*.92);c=mix(c,vec3(.62,.20,.34),exp(-pow((y-.15)*6.5,2.))*.42*w3);return c*mix(vec3(1.),vec3(.10,.12,.20),uNite);}
vec3 applyFog(vec3 c,vec3 wp){float d=distance(wp,uCam);
  if(uDay>.5){vec3 v=(wp-uCam)/max(d,.01);float f=1.-exp(-pow(max(d*uFogD,0.),1.3));f*=mix(1.,.6,smoothstep(40.,260.,wp.y));return mix(c,skyDay(normalize(vec3(v.x,.05+max(v.y,0.),v.z))),clamp(f,0.,.94));}
  float f=1.-exp(-pow(max(d*uFogD,0.),1.4));f*=mix(1.,.72,smoothstep(20.,220.,wp.y));
  vec3 t=tintAt(mix(wp.xz,uCam.xz,.25));float low=exp(-max(wp.y,0.)*.012);
  vec3 fc=t*(.10+.17*low)*mix(.07,1.,uPower)+vec3(.012,.017,.034)*uMoon;if(uTwi>.5){vec3 v=(wp-uCam)/max(d,.01);fc=skyTwi(normalize(vec3(v.x,.035+max(v.y,0.),v.z)))*.86+t*(.03+.12*low)*uPower;f=min(f,.95);}return mix(c,fc,clamp(f,0.,1.));}
vec3 shade(vec3 alb,vec3 n,vec3 wp,float rim){
  if(uDay>.5){vec3 c=alb*dayLight(n,wp,sunVis(wp+n*1.15+uSun*.35));for(int i=0;i<6;i++){vec3 d=uPL[i].xyz-wp;float q=1.-min(dot(d,d)/(uPL[i].w*uPL[i].w),1.);if(q>0.)c+=alb*uPC[i]*q*q*.6;}
    if(rim>0.){float fr=pow(clamp(1.-dot(n,normalize(uCam-wp)),0.,1.),3.);c+=fr*rim*skyDay(n)*.22;}return c;}
  float pw=power(wp.xz);vec2 u=muv(wp.xz);vec3 lm=texture2D(uLM,u).rgb;const vec3 LW=vec3(.35,.45,.2);
  vec3 t=tintAt(wp.xz);float hf=exp(-max(wp.y-1.5,0.)*.06);float e=2.6*uMap;
  float gx=dot(texture2D(uLM,u+vec2(e,0)).rgb-texture2D(uLM,u-vec2(e,0)).rgb,LW),gz=dot(texture2D(uLM,u+vec2(0,e)).rgb-texture2D(uLM,u-vec2(0,e)).rgb,LW);
  vec3 ld=normalize(vec3(gx,.16,gz));float df=.35+.65*max(dot(n,ld),0.);
  vec3 c=alb*(t*(.26+.16*n.y)*mix(.16,1.,pw)+lm*3.6*hf*pw*df+vec3(.16,.21,.36)*max(n.y*.55+.45,0.)*uMoon);if(uTwi>.5)c+=alb*(mix(vec3(.10,.085,.10),vec3(.17,.235,.44),n.y*.5+.5)+vec3(.80,.32,.15)*max(dot(n,WST),0.))*mix(1.,.16,uNite);
  for(int i=0;i<6;i++){vec3 d=uPL[i].xyz-wp;float q=1.-min(dot(d,d)/(uPL[i].w*uPL[i].w),1.);if(q>0.)c+=alb*uPC[i]*q*q*(.3+.7*max(dot(n,normalize(d)),0.));}
  vec3 d=wp-uHead.xyz;float l=length(d);float k=smoothstep(.84,.98,dot(d/l,uHeadD))*uHead.w/(1.+l*l*.0035);c+=alb*vec3(1.,.93,.8)*k*max(dot(n,-d/l),.12)*5.;
  if(rim>0.){float fr=pow(clamp(1.-dot(n,normalize(uCam-wp)),0.,1.),3.);c+=fr*rim*(t*.5+lm*1.4*hf)*pw;}
  return c;}
`;
const mkMat=(vs,fs,o={})=>new THREE.ShaderMaterial(Object.assign({uniforms:Object.assign({},U,o.u||{}),vertexShader:GL+vs,fragmentShader:GL+fs,defines:o.d||{}},(delete o.u,delete o.d,o)));

// 상자·기둥·사람·드론까지 전부 쓰는 기본 재질 (인스턴스별 색 + 자체 발광)
const LIT_VS=/*glsl*/`attribute vec3 aCol;attribute vec2 aE;varying vec3 vC,vN,vW;varying vec2 vE;
void main(){mat4 im=instanceMatrix;vec4 w=modelMatrix*im*vec4(position,1.);vec3 s=vec3(dot(im[0].xyz,im[0].xyz),dot(im[1].xyz,im[1].xyz),dot(im[2].xyz,im[2].xyz));
vN=normalize(mat3(im)*(normal/max(s,vec3(1e-6))));vW=w.xyz;vC=aCol;vE=aE;gl_Position=projectionMatrix*viewMatrix*w;}`;
const LIT_FS=/*glsl*/`varying vec3 vC,vN,vW;varying vec2 vE;
void main(){vec3 n=normalize(vN);vec3 c;
if(vE.x>0.){float f=vE.y>0.?step(.07,h11(floor(uTime*11.)+vE.y*91.))*(.86+.14*sin(uTime*40.+vE.y*50.)):1.;c=vC*vE.x*(vE.y<0.?1.:power(vW.xz))*f+shade(vC*.25,n,vW,0.);}
else c=shade(vC,n,vW,vE.y);
gl_FragColor=vec4(applyFog(c,vW),1.);}`;
const litMat=mkMat(LIT_VS,LIT_FS);
// 빛줄기·폭발·총알: 더하기 합성
const glowMat=mkMat(LIT_VS,/*glsl*/`varying vec3 vC,vN,vW;varying vec2 vE;void main(){float d=distance(vW,uCam);gl_FragColor=vec4(vC*vE.x*exp(-d*.004),1.);}`,{transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});

class Batch{
  constructor(geo,mat,cap){const g=geo.clone();this.cap=cap;this.n=0;const m=this.m=new THREE.InstancedMesh(g,mat,cap);
    this.c=new THREE.InstancedBufferAttribute(new Float32Array(cap*3),3);this.e=new THREE.InstancedBufferAttribute(new Float32Array(cap*2),2);
    g.setAttribute('aCol',this.c);g.setAttribute('aE',this.e);m.frustumCulled=false;m.count=0;}
  push(M,c,e=0,s=0){const i=this.n;if(i>=this.cap)return;M.toArray(this.m.instanceMatrix.array,i*16);const a=this.c.array,b=this.e.array;a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b;b[i*2]=e;b[i*2+1]=s;this.n++;}
  flush(dyn=true){const m=this.m;m.count=this.n;m.visible=this.n>0;for(const [a,k] of [[m.instanceMatrix,16],[this.c,3],[this.e,2]]){if(dyn){a.setUsage(THREE.DynamicDrawUsage);a.clearUpdateRanges();a.addUpdateRange(0,this.n*k);}a.needsUpdate=true;}if(dyn)this.n=0;}
}
const _q=new THREE.Quaternion(),_e=new THREE.Euler(),_p=new V3(),_s=new V3();
const mat=(x,y,z,sx,sy,sz,ry=0,rx=0,rz=0,o=new M4())=>{_e.set(rx,ry,rz,'YXZ');_q.setFromEuler(_e);return o.compose(_p.set(x,y,z),_q,_s.set(sx,sy,sz));};
const _tm=new M4();const tmat=(...a)=>{a[6]=a[6]||0;a[7]=a[7]||0;a[8]=a[8]||0;return mat(a[0],a[1],a[2],a[3],a[4],a[5],a[6],a[7],a[8],_tm);};
const cvs=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
