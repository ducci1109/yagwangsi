// ───────────────────────── 3. 그리기 ─────────────────────────
const cv=$('#cv');let R;try{R=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance',stencil:false});}catch(e){fail(e);throw e;}
R.autoClear=true;R.outputColorSpace=THREE.LinearSRGBColorSpace;R.info.autoReset=false;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(62,1,.12,2600);scene.matrixWorldAutoUpdate=true;
const G_BOX=new THREE.BoxGeometry(1,1,1),G_CYL=new THREE.CylinderGeometry(1,1,1,14),G_SPH=new THREE.SphereGeometry(1,8,6),G_ICO=new THREE.IcosahedronGeometry(1,1),G_PL=new THREE.PlaneGeometry(1,1);
G_ICO.computeVertexNormals();
const Q={lvl:1,scale:1,auto:true};

const BLD_VS=/*glsl*/`attribute vec4 aA;attribute vec3 aC,aN;flat varying vec4 vA;flat varying vec3 vC,vNe,vN;varying vec3 vW;varying vec2 vQ;flat varying float vWd,vTop;
void main(){vec3 s=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vec4 w=instanceMatrix*vec4(position,1.);vec3 l=position*s;
vN=normal;vWd=abs(normal.x)>.5?s.z:s.x;vQ=vec2((abs(normal.x)>.5?l.z*-sign(normal.x):l.x*sign(normal.z+.001))+vWd*.5,w.y);vA=aA;vC=aC;vNe=aN;vW=w.xyz;vTop=instanceMatrix[3].y+s.y;gl_Position=projectionMatrix*viewMatrix*w;}`;
const BLD_FS=/*glsl*/`flat varying vec4 vA;flat varying vec3 vC,vNe,vN;varying vec3 vW;varying vec2 vQ;flat varying float vWd,vTop;
vec3 room(vec2 f,vec2 cell,vec3 v,float r){vec3 p=vec3(f*cell,0.),sz=vec3(cell,3.4);vec3 t=(mix(p,sz-p,step(0.,v)))/max(abs(v),vec3(1e-4));float m=min(t.x,min(t.y,t.z));vec3 h=p+v*m;
 float s=m==t.z?.62+.3*smoothstep(sz.y,0.,abs(h.y-sz.y*.8)):m==t.y?(v.y>0.?1.25:.3):.48;float lamp=smoothstep(.7,.0,distance(h.xz,vec2(sz.x*.5,1.6)))*step(sz.y-.05,h.y);
 float fur=m==t.z?step(h.y,sz.y*(.25+.3*h11(r*31.+floor(h.x*1.6)))):0.;return vec3(s*(1.-.65*fur)+lamp*3.);}
void main(){vec3 n=vN;float st=vA.y,seed=vA.x;float pw=power(vW.xz);vec3 c,em=vec3(0.);float d=distance(vW,uCam);
if(n.y>.5){vec2 g=abs(fract(vW.xz*.25)-.5);vec3 ra=mix(vec3(.05,.05,.058),vC*.20+vec3(.05,.045,.05),uTwi);if(uDay>.5){float gn=step(.52,h11(seed*3.1));ra=mix(vC*.62+.05,mix(vec3(.10,.20,.05),vec3(.20,.32,.09),fbm(vW.xz*1.3)),gn);}c=shade(ra*(1.-.3*step(.47,max(g.x,g.y))),n,vW,0.);}
else{
 float cw=2.3,fh=3.5;vec2 wn=vec2(.8,.68);
 if(st>3.5){cw=1.7;fh=4.;wn=vec2(.93,.86);}else if(st>2.5){cw=4.6;fh=4.8;wn=vec2(.62,.26);}else if(st>1.5){cw=5.2;fh=3.6;wn=vec2(.985,.46);}else if(st>.5){cw=3.1;fh=2.95;wn=vec2(.66,.5);}
 float nx=max(1.,floor(vWd/cw));cw=vWd/nx;vec2 q=vec2(vQ.x/cw,vQ.y/fh),id=floor(q),f=fract(q);vec2 fw=fwidth(q);float far=smoothstep(.22,.75,max(fw.x,fw.y));
 float r=h21(id+seed),r2=h21(id*1.7+seed+9.);if(st>1.5&&st<2.5)r=h21(vec2(floor(q.x*.34+h11(id.y+seed)*3.),id.y)+seed);
 float slow=floor(uTime*.03+r2*20.);float on=step(1.-vA.z,h11(r*77.+slow*.013+seed));
 vec2 a=(1.-wn)*.5;vec2 e=smoothstep(a-fw,a+fw*.5,f)*smoothstep(a-fw,a+fw*.5,1.-f);float w=e.x*e.y;
 vec3 warm=vec3(1.,.66,.34),cool=vec3(.6,.8,1.),wc=r2<.6?warm:r2<.86?cool:vNe;if(st>3.5)wc=uTwi>.5?mix(h11(id.y*3.7+seed)<.62?vec3(1.,.62,.27):vec3(.42,.68,1.),vNe,.22):mix(vec3(.72,.86,1.),vNe,.35);if(uTwi>.5&&st>3.5)on*=step(.36,h11(id.y*1.9+seed*2.)+.35*r);if(st>2.5&&st<3.5)wc=mix(warm,vNe,.4);
 // 벽
 float gr=.75+.35*fbm(vQ*vec2(.35,.12)+seed);vec2 pn=abs(fract(q)-.5);float seam=1.-.35*smoothstep(.47,.5,max(pn.x,pn.y))*(1.-far);
 vec3 wall=vC*gr*seam;if(st>.5&&st<1.5)wall*=1.-.35*smoothstep(.12,.0,f.y)*(1.-far);if(st>2.5&&st<3.5)wall*=.8+.2*sin(vQ.x*9.)*(1.-smoothstep(.1,.5,fwidth(vQ.x*1.4)));
 c=shade(wall*(uDay>.5?.96:mix(.36,.70,uTwi)),n,vW,0.);
 // 유리창
 vec3 V=normalize(vW-uCam);vec3 T=abs(n.x)>.5?vec3(0.,0.,-sign(n.x)):vec3(sign(n.z),0.,0.);
 vec3 glass=vec3(.012,.014,.02)+tintAt(vW.xz)*.05*pw*pow(max(1.-abs(dot(V,n)),0.),2.);
 if(uTwi>.5){vec3 rt=reflect(V,n);rt.y=abs(rt.y)+.02;glass+=skyTwi(rt)*(.05+.75*pow(clamp(1.-abs(dot(V,n)),0.,1.),3.));}
 float br=(.34+.9*r2*r2)*(st>3.5?.55:1.);if(uTwi>.5&&st>1.5)br=(.10+1.15*r2*r2)*.72;vec3 lit=wc*br;
#ifdef HI
 if(d<90.){vec3 v=vec3(dot(V,T),V.y,-dot(V,n));vec2 wf=(f-a)/wn;lit*=room(clamp(wf,0.,1.),wn*vec2(cw,fh),v,r)*1.25;float cu=step(.62,r2)*step(abs(wf.x-.5),.5)*step(.3+.4*r,abs(wf.x-.5)*2.);lit=mix(lit,wc*br*.55,cu);}
#endif
 float avg=wn.x*wn.y*vA.z*.52;vec3 wE=mix(w*on*lit,wc*0.+mix(warm,vNe,st>2.5?.6:.25)*avg,far);
 if(uDay>.5){vec3 rr=reflect(V,n);rr.y=abs(rr.y)*.8+.03;float fz=.22+.78*pow(clamp(1.-abs(dot(V,n)),0.,1.),3.);vec3 gd=mix(vec3(.05,.085,.10)+wc*on*.10,skyDay(rr)*(.55+.45*sunVis(vW+n)),fz);float fr=smoothstep(.0,.05,min(min(f.x-a.x,1.-f.x-a.x),min(f.y-a.y,1.-f.y-a.y)));c=mix(c,mix(vC*.5,gd,mix(fr,1.,far)),w);wE*=.0;}
 c=mix(c,glass,uDay>.5?0.:w*(1.-far*.5));em+=wE*1.5;
 if(st>3.5&&uDay<.5){em+=vNe*.55*smoothstep(.045,.0,abs(f.y-.02))*(1.-far*.6);}
 // 1층 가게
 if(vA.w>.5&&vW.y<4.5&&vQ.y<4.5){float sw=max(1.,floor(vWd/6.4));float sx=vQ.x/vWd*sw,si=floor(sx),sf=fract(sx);float h=h21(vec2(si,seed*3.));float y=vW.y;float fx=fwidth(sf)*1.5;
  float inn=smoothstep(.035-fx,.035+fx,sf)*smoothstep(.035-fx,.035+fx,1.-sf)*step(.45,y)*step(y,3.5);float open=step(.24,h);
  vec3 sc=h<.5?vec3(1.,.72,.42):h<.75?vNe:vec3(.7,.88,1.);float mul=abs(fract(sf*4.)-.5);float bar=1.-.8*step(.47,mul)*(1.-far);
  float g=.5+.6*smoothstep(3.3,.8,abs(y-3.0));vec3 sh;
  {vec3 V2=normalize(vW-uCam);vec3 T2=abs(n.x)>.5?vec3(0.,0.,-sign(n.x)):vec3(sign(n.z),0.,0.);vec3 v2=vec3(dot(V2,T2),V2.y,max(-dot(V2,n),.08));float cw2=vWd/sw;vec3 p2=vec3(sf*cw2,y,0.),sz2=vec3(cw2,3.5,3.2);
   vec3 t2=(mix(p2,sz2-p2,step(0.,v2)))/max(abs(v2),vec3(1e-3));float m2=min(t2.x,min(t2.y,t2.z));vec3 q2=p2+v2*m2;
   if(m2==t2.z){vec2 it=vec2(q2.x*3.2,q2.y*1.7);vec2 ii=floor(it),jf=fract(it);float hh=h21(ii+h*50.);vec3 pc=mix(sc,vec3(hh,h21(ii+3.),h21(ii+7.)),.55);float itm=step(.12,jf.x)*step(jf.x,.88)*step(.1,jf.y)*step(jf.y,.35+.6*hh)*step(q2.y,2.7);sh=mix(sc*.42,pc*(.35+.5*hh),itm)*(.6+.4*smoothstep(.0,.15,jf.y));sh=mix(sh,sc*1.5,step(2.75,q2.y)*step(q2.y,3.05)*step(.2,h));}
   else if(m2==t2.y)sh=v2.y>0.?sc*(.3+2.2*step(abs(q2.z-1.5),.12)):sc*.16*(.7+.3*step(.5,fract(q2.x*.8+floor(q2.z*.8)*.5)));
   else sh=sc*.30*(.93+.12*step(.5,fract(q2.y*1.2)));
   float ct=step(abs(sf*cw2-cw2*.5+(h-.5)*2.),1.1)*step(y,1.25);sh=mix(sh,sc*.09+vNe*.05,ct);}
  sh=mix(sh,sc*.42*g,far)*bar*1.15;vec3 shut=vC*.12*(.7+.3*sin(y*24.))+vNe*.03;c=mix(shade(vec3(.045),n,vW,0.),mix(shut,vec3(.01),open),inn);em=sh*inn*open;if(uDay>.5){vec3 V3=normalize(vW-uCam);vec3 r3=reflect(V3,n);r3.y=abs(r3.y)*.6+.04;float f3=.10+.9*pow(clamp(1.-abs(dot(V3,n)),0.,1.),3.);em=(sh*.55+skyDay(r3)*f3*.6)*inn*open*(.35+.65*sunVis(vW+n));c=mix(shade(vec3(.62,.58,.50),n,vW,0.),mix(shade(vC*.7,n,vW,0.),vec3(.0),open),inn);}
  float band=smoothstep(3.72,3.78,y)*smoothstep(4.42,4.36,y);vec3 bc=h21(vec2(si,seed+4.))<.5?vNe:vec3(1.,.45,.28);if(uDay>.5)c=mix(c,shade(mix(bc,vec3(.95,.9,.8),.35),n,vW,0.),band);else em+=bc*band*(.35+.9*smoothstep(.06,.0,abs(y-3.8)))*open;}
 // 비에 젖은 윤기
 c+=tintAt(vW.xz)*.018*uRain*pw*fbm(vec2(vQ.x*2.,vQ.y*.35+uTime*.8));
 float edge=smoothstep(1.3,.2,vTop-vW.y);c+=vNe*edge*.05*pw;
}
gl_FragColor=vec4(applyFog(c+em*(uDay>.5?mix(.5,1.,pw):pw),vW),1.);}`;
let bldMat=mkMat(BLD_VS,BLD_FS);

const SGN_VS=/*glsl*/`attribute vec4 aUV;attribute vec3 aC1,aC2;attribute vec2 aF;varying vec2 vU,vL;flat varying vec3 v1,v2;varying vec3 vW;flat varying vec2 vF;
void main(){vec4 w=instanceMatrix*vec4(position,1.);vL=uv;vU=aUV.xy+vec2(uv.x,1.-uv.y)*aUV.zw;v1=aC1;v2=aC2;vF=aF;vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const signMat=mkMat(SGN_VS,/*glsl*/`uniform sampler2D uAtlas;varying vec2 vU,vL;flat varying vec3 v1,v2;varying vec3 vW;flat varying vec2 vF;
void main(){vec3 t=texture2D(uAtlas,vU).rgb;float pw=power(vW.xz);float f=vF.x>0.?step(.12,h11(floor(uTime*13.)+vF.x*77.))*(.8+.2*sin(uTime*60.)):1.;
if(uDay>.5){vec3 nn=normalize(cross(dFdx(vW),dFdy(vW)));if(dot(nn,uCam-vW)<0.)nn=-nn;float cr=step(.62,v2.r*.5+v2.g*.5);vec3 pan=mix(vec3(.95,.90,.80),v1*.85,cr),tx=mix(v1*.8,vec3(1.,.97,.9),cr);vec3 a=mix(pan,tx,clamp(t.r*1.4,0.,1.));a=mix(a,tx,t.g*.9);gl_FragColor=vec4(applyFog(shade(a,nn,vW,0.),vW),1.);return;}
float run=uTwi>.5&&vF.x<=0.?.45+.75*step(.42,fract((vL.x+vL.y)*3.-uTime*.9)):1.;vec3 c=v1*(t.r*2.6+t.b*.85)+vec3(1.)*t.r*.7+v2*t.g*2.6*run;vec3 bg=v1*.035+v2*.02;gl_FragColor=vec4(applyFog(vec3(.012)+(bg+c*f*vF.y)*pw,vW),1.);}`);
const scrMat=mkMat(SGN_VS,/*glsl*/`uniform sampler2D uAtlas;varying vec2 vU,vL;flat varying vec3 v1,v2;varying vec3 vW;flat varying vec2 vF;
void main(){float asp=vU.x;vec2 p=vL;float d=distance(vW,uCam);vec2 g=vec2(48.*max(vF.y,.4),48./max(vF.y,.4)*1.);float fine=1.-smoothstep(.2,.6,fwidth(p.x*g.x));vec2 pp=mix(p,(floor(p*g)+.5)/g,.9*fine);
float ty=vF.x,t=uTime;vec3 c;vec2 q=(pp-.5)*vec2(vF.y,1.);
if(ty<.5){float row=floor(pp.y*5.);float sp=(mod(row,2.)<1.?1.:-1.)*(.05+.04*h11(row));vec2 u=vec2(fract(pp.x*.5*vF.y+t*sp+h11(row*3.)),fract(pp.y*5.));float id=floor(mod(row+floor(t*.1),6.));vec4 a=texture2D(uAtlas,vec2(u.x,(id+1.-u.y)*128./2048.));c=mix(v1,v2,mod(row,2.))*(a.r*2.+a.b*.6)+v1*.05;}
else if(ty<1.5){float n=0.;for(int i=0;i<4;i++){float fi=float(i);vec2 o=vec2(sin(t*.23+fi*2.1)*.35*vF.y,cos(t*.31+fi*1.7)*.35);n+=.045/abs(length(q-o)-.12-.05*sin(t+fi));}c=mix(v1,v2,.5+.5*sin(q.y*6.+t))*min(n,2.4)*.75;}
else if(ty<2.5){float r=length(q)*2.;float e=1.-smoothstep(.0,.04,abs(length(q*vec2(1.,1.9))-.36));float ir=1.-smoothstep(.12,.14,length(q-vec2(sin(t*.4)*.09,0.)));float bl=step(.03,fract(t*.17));c=v1*(e*1.8+ir*2.2*bl)+v2*.12*(1.-r)+v1*.18*step(.5,fract(q.y*9.-t*.4))*step(.42,abs(q.y));}
else{float bx=floor(pp.x*14.),h=.15+.75*abs(sin(t*(1.+h11(bx))+bx*1.3))*h11(bx+floor(t*3.));c=mix(v1,v2,pp.y)*step(pp.y,h)*step(.15,fract(pp.x*14.))*(.6+pp.y*1.4);}
float led=mix(1.,.55+.9*smoothstep(.6,.1,length(fract(p*g)-.5)),fine);float roll=.88+.12*sin(p.y*9.-t*3.);
gl_FragColor=vec4(applyFog((c*led*roll*1.5+v1*.03)*power(vW.xz),vW),1.);}`);
const coneMat=mkMat(/*glsl*/`attribute vec3 aC1;varying vec3 vC,vW;varying float vY;varying vec3 vN2;void main(){vec4 w=instanceMatrix*vec4(position,1.);vC=aC1;vY=uv.y;vW=w.xyz;vN2=normalize(mat3(instanceMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,
 /*glsl*/`varying vec3 vC,vW,vN2;varying float vY;void main(){float d=distance(vW,uCam);float f=abs(dot(normalize(vN2),normalize(uCam-vW)));gl_FragColor=vec4(vC*pow(max(vY,0.),1.7)*f*f*.17*(.55+.6*uRain)*power(vW.xz)*exp(-d*.012)*smoothstep(.5,3.,d),1.);}`,{transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending});

// 바닥: 도로·인도·차선·웅덩이를 전부 계산으로 그림
const gndMat=mkMat(/*glsl*/`varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,/*glsl*/`
uniform sampler2D uRefl,uBlk,uDyn;uniform vec4 uDynC;uniform mat4 uReflM;uniform float uReflOn;varying vec3 vW;
float ln(float d,float w){float a=max(fwidth(d)*1.1,1e-3);return 1.-smoothstep(w-a*.2,w+a,abs(d));}
vec3 rip(vec2 p){vec2 s=vec2(0.);float hh=0.;for(int k=0;k<2;k++){vec2 q=p*(1.5+float(k)*.9)+float(k)*7.3;vec2 i=floor(q),f=fract(q)-.5;float r=h21(i);float t=fract(uTime*(.9+r*.5)+r);vec2 o=(h22(i)-.5)*.5;float d=length(f-o);float w=sin((d-t*.45)*42.)*smoothstep(.09,.0,abs(d-t*.45))*(1.-t);s+=normalize(f-o+1e-4)*w;hh+=w;}return vec3(s,hh);}
void main(){vec2 p=vW.xz;vec2 g=p/uGrid.x+uGrid.y;vec2 ix=clamp(floor(g+.5),0.,uGrid.y*2.);vec2 d=p-(ix-uGrid.y)*uGrid.x;vec2 h=vec2(ix.x==uGrid.y?14.:9.,ix.y==uGrid.y?14.:9.);vec2 a=abs(d);
float lim=step(max(abs(p.x),abs(p.y)),uGrid.z+14.);bool rx=a.x<h.x&&abs(p.y)<uGrid.z+h.y&&abs(p.x)<uGrid.z+9.1,rz=a.y<h.y&&abs(p.x)<uGrid.z+h.x&&abs(p.y)<uGrid.z+9.1,hb=p.y>uHarb.x&&p.y<uHarb.y;if(hb){rz=false;d.y=40.;a.y=40.;}
float dist=distance(vW,uCam);float nz=fbm(p*.6),fine=vn(p*7.)*exp(-dist*.05);vec3 alb;float wet,ro;vec3 em=vec3(0.);float pw=power(p);vec3 tn=tintAt(p);
if(rx||rz){alb=vec3(.050,.050,.056)*(.75+.5*nz)*(.85+.35*fine);wet=.5;
 float cr=smoothstep(.03,.0,abs(vn(p*.35+3.)-.5))*exp(-dist*.03);alb*=1.-.4*cr*(1.-uDay*.75);
 vec3 wp=vec3(.62,.6,.55)*(.55+.45*vn(p*3.)),ye=vec3(.75,.36,.12)*(.6+.4*vn(p*3.));float m=0.,y=0.;
 if(rx&&rz){}else{vec2 q=rx?d:d.yx;float hh=rx?h.x:h.y,oh=rx?h.y:h.x;float e=hb?20.:abs(q.y)-oh; // q.x 가로, e 교차로 끝에서 거리
  bool av=hh>10.;float al=hb?p.y:q.y;if(e>1.4&&e<5.2)m=step(abs(q.x),hh-.8)*smoothstep(.5,.42,abs(fract(q.x*.5)-.5)*1.6);
  else if(e>6.){m=max(m,(hb?0.:ln(e-6.6,.22))*step(0.,q.x*(rx?1.:-1.)*-sign(q.y)*-1.)*step(abs(q.x),hh-.4));if(e>7.4){if(av){y=max(ln(abs(q.x)-6.9,.1),ln(abs(q.x)-6.6,.08));}else y=max(ln(q.x-.18,.07),ln(q.x+.18,.07));
   float lp=av?10.4+3.6:0.;m=max(m,ln(abs(q.x)-(hh-1.9),.07));if(av)m=max(m,ln(abs(q.x)-10.4-1.9,.06)*step(.5,fract(al*.125)));}}}
 alb=mix(alb,wp,m*.85);alb=mix(alb,ye,y*.9);ro=.42;
}else{vec2 in2=a-h;float cb=min(rx?99.:in2.x>0.?in2.x:99.,in2.y>0.?in2.y:99.);float ed=min(in2.x>0.?in2.x:99.,in2.y>0.?in2.y:99.);bool side=ed<5.&&max(abs(p.x),abs(p.y))<uGrid.z+34.;
 vec2 tl=fract(p*vec2(1.1,1.1)+vec2(0.,step(.5,fract(p.x*.55))*.5));float gr=smoothstep(.0,.05,min(min(tl.x,1.-tl.x),min(tl.y,1.-tl.y)))*.5+.5;gr=mix(gr,.92,smoothstep(10.,40.,dist));
 vec3 bk=texture2D(uBlk,(floor(p/uGrid.x+uGrid.y)+.5)/(uGrid.y*2.)).rgb;float ty=bk.r*255.;wet=.42;ro=.5;
 if(side||max(abs(p.x),abs(p.y))>uGrid.z){alb=vec3(.12,.115,.118)*gr*(.7+.5*nz);if(ed<.32)alb=vec3(.2)*(.8+.3*nz);else if(ed>1.&&ed<1.42)alb=vec3(.42,.25,.07)*(.55+.45*step(.25,length(fract(p*3.)-.5)));if(ty<.5&&ed>.36&&ed<.46)em+=vec3(.75,.88,1.)*1.6;}
 else if(ty>.5&&ty<1.5){float gn=fbm(p*1.7);alb=mix(vec3(.02,.045,.022),vec3(.045,.075,.03),gn);wet=.1;ro=.95;vec2 c=(floor(p/uGrid.x)+.5)*uGrid.x;float r=length(p-c);if(abs(r-11.)<2.2||r<4.5||abs(p.x-c.x)<1.6||abs(p.y-c.y)<1.6){alb=vec3(.11,.1,.095)*gr;wet=.4;ro=.5;}}
 else if(ty<.5){vec2 b=abs(fract(p*.25)-.5);alb=vec3(.2,.21,.225)*(1.-.5*step(.485,max(b.x,b.y)))*(.8+.3*nz);wet=.62;ro=.2;}
 else{alb=vec3(.07,.066,.07)*(.6+.7*nz);wet=.45;}
}
 if(uDay>.5){
  if(!(rx||rz)){vec3 bk=texture2D(uBlk,(floor(p/uGrid.x+uGrid.y)+.5)/(uGrid.y*2.)).rgb;float ty=bk.r*255.;vec2 in2=a-h;float ed=min(in2.x>0.?in2.x:99.,in2.y>0.?in2.y:99.);bool inn=ed>5.&&max(abs(p.x),abs(p.y))<uGrid.z+14.;if(inn&&ty>38.)discard;
   if(!inn)alb=vec3(.35,.31,.25)*(.8+.3*nz)*(alb.r/.115*.35+.65);if(ed<.32)alb=vec3(.52,.49,.43);else if(ed>1.&&ed<1.42)alb=vec3(.62,.42,.12);
   if(inn&&ty<.5){vec2 b=abs(fract(p*.25)-.5);alb=vec3(.48,.43,.35)*(1.-.22*step(.485,max(b.x,b.y)))*(.9+.16*nz);}
   else if(inn&&ty<1.5){alb=alb.g>alb.r?mix(vec3(.12,.24,.05),vec3(.24,.36,.10),fbm(p*1.7)):vec3(.52,.44,.31);}
   else if(inn&&ty>2.5&&ty<3.5){float gr=smoothstep(.42,.56,fbm(p*.16+3.));alb=mix(vec3(.46,.40,.30),mix(vec3(.13,.25,.06),vec3(.26,.37,.11),fbm(p*1.9)),gr);}
   else if(inn&&ty>3.5&&ty<4.5)alb=mix(vec3(.13,.26,.06),vec3(.25,.37,.11),fbm(p*1.5));
   else if(inn&&ty>4.5&&ty<5.5)alb=vec3(.50,.42,.29)*(.85+.25*nz);
   else if(inn){vec2 q=p*vec2(1.6,3.2);q.x+=step(.5,fract(q.y*.5))*.5;vec2 fq=abs(fract(q)-.5);alb=mix(vec3(.50,.32,.22),vec3(.60,.42,.30),h21(floor(q)))*(1.-.35*step(.44,max(fq.x,fq.y))*exp(-dist*.03));}}
  else{alb=max(alb*vec3(2.5,2.45,2.35),vec3(.0));}
  vec2 du=(p-uDynC.xy)*uDynC.z;float dy=max(abs(du.x),abs(du.y))<.49?textureLod(uDyn,du+.5,0.).r:1.;
  vec3 c=alb*dayLight(vec3(0.,1.,0.),vW,sunSoft(vW)*dy);gl_FragColor=vec4(applyFog(c,vW),1.);return;}
 // 웅덩이와 반사
 float pud=smoothstep(.52+.07*uTwi,.66+.05*uTwi,fbm(p*.11+4.)+.12*nz)*uWet;if(!(rx||rz))pud*=.7;float w=clamp(wet*mix(.45,1.,uWet)+pud*.8,0.,1.);ro=mix(ro,.02,pud);alb*=mix(1.,.55,w*.7);
 vec3 c=shade(alb,vec3(0.,1.,0.),vW,0.);
 vec3 V=normalize(uCam-vW);float fr=.035+.965*pow(1.-max(V.y,0.),5.);float k=mix(fr*.75+.05,fr+.13,pud)*w*1.15*(1.-.42*uTwi);
 vec3 nr=(dist<45.?rip(p)*uRain*exp(-dist*.06):vec3(0.))*mix(.35,1.,pud);vec2 jn=(vec2(vn(p*2.3),vn(p*2.3+40.))-.5)*mix(.05,.012,pud)*(1.-.45*uTwi)+nr.xy*.02;
 vec3 rf;if(uReflOn>.5){vec4 q=uReflM*vec4(vW,1.);vec2 u=q.xy/q.w+jn;float lod=ro*5.5;float sm=ro*.05;rf=textureLod(uRefl,u,lod).rgb*.4+textureLod(uRefl,u+vec2(0.,sm),lod).rgb*.25+textureLod(uRefl,u-vec2(0.,sm),lod).rgb*.2+textureLod(uRefl,u+vec2(0.,sm*2.2),lod+.6).rgb*.15;}
 else{vec3 rd=reflect(-V,normalize(vec3(jn.x*3.,1.,jn.y*3.)));vec2 far=p+rd.xz/max(rd.y,.12)*4.;rf=texture2D(uLM,muv(far)).rgb*1.5*pw+tn*.16*pw;k*=1.3;}
 c+=rf*k*1.25+nr.z*.03*tn*uRain*pw;
 gl_FragColor=vec4(applyFog(c+em*pw,vW),1.);}`,{u:{uBlk:{value:null}}});
const seaMat=mkMat(/*glsl*/`varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,/*glsl*/`uniform sampler2D uRefl;uniform mat4 uReflM;uniform float uReflOn;varying vec3 vW;
void main(){vec2 p=vW.xz;float d=distance(vW,uCam);
if(uDay>.5){vec3 V=normalize(uCam-vW);float far=exp(-d*.006);vec2 n=(vec2(vn(p*.35+uTime*.5),vn(p*.35-uTime*.45+30.))-.5)*.5+(vec2(vn(p*1.7+uTime*1.3),vn(p*1.7-uTime*1.2+9.))-.5)*.45*far;vec3 N=normalize(vec3(n.x*.34,1.,n.y*.34));
 float off=max(max(abs(p.x),abs(p.y))-uGrid.w,0.);float bch=p.y>uGrid.w-30.?p.y-972.:max(abs(p.x)-uGrid.w,-p.y-uGrid.w)+16.;bool riv=max(abs(p.x),abs(p.y))<uGrid.w-4.&&p.y<uGrid.w-30.;float dep=riv?.28:smoothstep(-6.,190.,bch);
 vec3 w=mix(vec3(.20,.62,.56),vec3(.015,.17,.33),dep);w*=(.35+.65*sunVis(vec3(p.x,-2.6,p.y)+uSun*.6));w=mix(w,w*vec3(1.1,.62,.55),uDusk);
 vec3 R=reflect(-V,N);R.y=abs(R.y)+.02;R=normalize(R);float fr=.03+.97*pow(clamp(1.-max(dot(N,V),0.),0.,1.),5.);vec3 rf=skyDay(R);if(uReflOn>.5){vec4 q=uReflM*vec4(vW,1.);vec2 u=q.xy/q.w+n*vec2(.03,.07);vec3 pr=textureLod(uRefl,u,1.2).rgb;rf=mix(rf,pr,.75);}
 vec3 c=mix(w,rf,clamp(fr*.9+.05,0.,1.));
 float lobe=pow(max(dot(normalize(reflect(-V,vec3(0.,1.,0.))),uSun),0.),4.);float sp=0.;for(int i=0;i<2;i++){float fi=float(i);vec2 g=p*(1.05-.5*fi)+vec2(uTime*.35,-uTime*.22)*(1.+fi);vec2 id=floor(g),f=fract(g)-.5;float h=h21(id+fi*17.);float tw=pow(max(sin(uTime*(2.2+h*3.5)+h*40.),0.),7.);sp+=tw*smoothstep(.34,.0,length((f-(h22(id)-.5)*.5)*vec2(1.,1.7)));}
 c+=uSunC*(sp*(lobe*2.6+.10)+pow(max(dot(R,uSun),0.),420.)*2.2)*power(p)*exp(-d*.0007);
 if(!riv&&p.y>uGrid.w-30.){float s=bch+2.2*sin(p.x*.05+uTime*.4)+vn(p*.3)*4.;float wv=fract(s*.055+uTime*.09);float foam=smoothstep(.86,.98,wv)*smoothstep(52.,2.,s)+smoothstep(3.2,.4,abs(s-2.*sin(uTime*.7)));foam*=.55+.6*vn(p*2.2);c=mix(c,vec3(1.0,1.02,1.0)*1.15,clamp(foam,0.,.85));}
 gl_FragColor=vec4(applyFog(c,vW),1.);return;}
vec2 n=vec2(fbm(p*.07+uTime*.13),fbm(p*.07-uTime*.11+31.))-.47;n+=(vec2(vn(p*.7+uTime),vn(p*.7-uTime+9.))-.5)*.4*exp(-d*.01);vec3 V=normalize(uCam-vW);float fr=.03+.97*pow(1.-max(V.y,0.),4.);
vec3 rf=vec3(0.);if(uReflOn>.5){vec4 q=uReflM*vec4(vW,1.);vec2 u=q.xy/q.w+n*vec2(.03,.11);rf=textureLod(uRefl,u,2.5).rgb*.6+textureLod(uRefl,u+n.yx*.06,3.5).rgb*.4;if(uTwi>.5){vec3 s2=vec3(0.);for(int i=0;i<4;i++){float f=float(i);s2+=textureLod(uRefl,u+vec2(n.y*.02,.012+f*.030+n.x*.05),2.2+f*.4).rgb;}rf=rf*.4+s2*.25*.8;rf=rf*.60+max(rf-vec3(.30),0.)*1.7;}}else rf=uTwi>.5?skyTwi(reflect(-V,normalize(vec3(n.x*.3,1.,n.y*.3)))):tintAt(uCam.xz)*.12*uPower;
vec3 c=vec3(.004,.013,.02)*(.3+uPower)+rf*fr*1.3+vec3(.02,.03,.05)*uMoon*fr*2.;if(uTwi>.5){vec3 R2=reflect(-V,normalize(vec3(n.x*.5,1.,n.y*.5)));R2.y=abs(R2.y)+.03;c+=vec3(.010,.030,.050)*mix(1.,.3,uNite)+skyTwi(normalize(R2))*(uReflOn>.5?.03+.05*fr:.06+.30*fr)+vec3(1.2,.42,.16)*pow(max(dot(normalize(R2),WST),0.),14.)*(.25+.75*smoothstep(.55,.8,vn(p*.9+uTime)))*.7*(1.-uNite);}gl_FragColor=vec4(applyFog(c,vW),1.);}`);
const skyMat=mkMat(/*glsl*/`varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*viewMatrix*vec4(position*2000.+uCam,1.);gl_Position=p.xyww;}`,/*glsl*/`varying vec3 vD;
void main(){vec3 d=normalize(vD);float y=max(d.y,0.);
if(uDay>.5){vec3 k=skyDay(d);float s=dot(d,uSun);if(d.y>.005){vec2 u=d.xz/(d.y+.10);vec2 o=vec2(uTime*.006,uTime*.002);float c=fbm(u*.62+o)*.72+fbm(u*2.1-o*1.7+9.)*.33;float m=smoothstep(.50,.70,c)*smoothstep(.0,.13,d.y);vec2 ul=u+uSun.xz*.16;float l=fbm(ul*.62+o)*.72+fbm(ul*2.1-o*1.7+9.)*.33;float sh=clamp(.60+(c-l)*3.2,0.,1.);
 vec3 cc=mix(vec3(.60,.68,.80),vec3(1.55,1.50,1.42),sh);cc=mix(cc,mix(vec3(.48,.24,.38),vec3(1.9,.78,.42),sh),uDusk);k=mix(k,cc,m*.92);}
 k+=uSunC*smoothstep(.99945,.9997,s)*7.;gl_FragColor=vec4(k,1.);return;}vec3 t=(tintAt(uCam.xz)*1.4+tintAt(uCam.xz+d.xz*70.)*.8+tintAt(uCam.xz*.6+d.xz*150.)*.5+tintAt(uCam.xz*.3)*.3)/3.;float pw=uPower;
vec2 u=d.xz/(y+.16);float c=fbm(u*.7+uTime*.006),c2=fbm(u*2.1-uTime*.009+5.);float cl=smoothstep(.32,.85,c*.75+c2*.35);
vec3 k=t*(.11*exp(-y*3.2)+.30*exp(-y*10.))*mix(.03,1.,pw)+t*cl*.16*exp(-y*1.3)*pw+vec3(.006,.008,.018)+vec3(.02,.03,.06)*uMoon*(.3+cl*.4);
float s1=0.;for(int i=0;i<2;i++){float a=uTime*(.05+.03*float(i))+float(i)*2.4;vec3 ax=normalize(vec3(cos(a)*.4,1.,sin(a)*.4));vec3 o=vec3(0.);float z=dot(d,ax);s1+=smoothstep(.9994,1.,z)*exp(-y*1.);}k+=t*s1*.5*pw;
{vec3 md=normalize(vec3(.34,.46,.82));float a=dot(d,md);float disc=smoothstep(.99935,.99955,a);float cut=smoothstep(.9990,.9994,dot(d,normalize(md+vec3(.019,.012,.0))));k+=vec3(1.,.95,.82)*max(disc-cut*disc*.96,0.)*4.*uMoon*uMoon+vec3(.5,.55,.8)*pow(max(a,0.),260.)*.35*uMoon*uMoon;}
float dk=1.-pw;if(uTwi>.5){dk=max(dk*.5,.10+.22*uNite);k=skyTwi(d)+vec3(1.,.95,.82)*0.;float cc=fbm(u*.55+uTime*.004)*.7+fbm(u*1.9-uTime*.006+7.)*.36;float cm=smoothstep(.50,.78,cc)*smoothstep(.02,.16,d.y);float ww=dot(normalize(d.xz+1e-4),vec2(-.932,.361))*.5+.5;vec3 lit=mix(vec3(.23,.15,.32),vec3(1.05,.36,.22),ww*ww*ww)*mix(1.,.12,uNite)+t*.10*pw;k=mix(k,lit*(.55+.75*smoothstep(.45,.85,fbm(u*1.3+3.))),cm*.72);cl=cm;{vec3 md=normalize(vec3(.52,.40,-.62));float a=dot(d,md);float disc=smoothstep(.99965,.99978,a);float cut=smoothstep(.9994,.9997,dot(d,normalize(md+vec3(-.016,.010,.0))));k+=vec3(1.,.93,.78)*max(disc-cut*disc*.97,0.)*3.+vec3(.4,.4,.6)*pow(max(a,0.),420.)*.18;}}if(dk>.01){vec2 sp=vec2(atan(d.z,d.x)*60.,d.y*70.);vec2 i=floor(sp),f=fract(sp)-.5;float r=h21(i);float st=step(.86,r)*smoothstep(.16*(r-.4),.0,length(f-(h22(i)-.5)*.6))*(.6+.4*sin(uTime*(1.+r*4.)+r*40.));
 float band=exp(-pow(dot(d,normalize(vec3(.5,.45,-.7)))*3.2,2.));float mw=band*(.35+fbm(d.xz*7.+d.y*3.)*.9);vec2 s3=sp*2.4+7.;vec2 i3=floor(s3),f3=fract(s3)-.5;float r3=h21(i3+50.);float fi=step(.80,r3)*smoothstep(.17,.0,length(f3-(h22(i3)-.5)*.6))*(.25+band);
 k+=dk*smoothstep(.02,.3,d.y)*(vec3(.88,.93,1.)*st*5.+vec3(.17,.18,.34)*mw*.62+vec3(.9,.88,1.)*fi*1.5)*(1.-cl*.55*pw);}
gl_FragColor=vec4(k,1.);}`,{side:THREE.BackSide,depthWrite:false});
const flyMat=mkMat(/*glsl*/`uniform float uFlyR;attribute float aM;attribute vec4 aA;attribute vec3 aC1;flat varying float vM;varying vec3 vC,vW,vN;void main(){float a=aA.x,t=mod(aA.y+uTime*aA.w,uFlyR*2.)-uFlyR;vec3 l=position*step(.05,uPower);float s=sin(a),c=cos(a);vec3 b=vec3(c*l.x+s*l.z,l.y,-s*l.x+c*l.z);vN=vec3(c*normal.x+s*normal.z,normal.y,-s*normal.x+c*normal.z);
float o=aA.z;vec4 i=instanceMatrix[3];vec3 w=b+vec3(s*t+c*o,i.y+sin(uTime*.7+aA.y)*.8,c*t-s*o);vC=aC1;vM=aM;vW=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,/*glsl*/`flat varying float vM;varying vec3 vC,vW,vN;void main(){int m=int(vM+.5);vec3 c=shade(m==1?vec3(.02,.03,.05):m==2?vec3(.03):mix(vec3(.22),vC,.4)*.7,normalize(vN),vW,.3);if(m==0&&uDay>.5)c=shade(mix(vC,vec3(.9),.25),normalize(vN),vW,.2);if(m==3)c=vec3(1.,.95,.85)*mix(9.,1.6,uDay);else if(m==4)c=vec3(1.,.12,.06)*mix(8.,1.2,uDay);else if(m==5)c=vC*mix(4.,1.3,uDay);gl_FragColor=vec4(applyFog(c*uPower,vW),1.);}`,{side:THREE.DoubleSide});
const jelMat=mkMat(/*glsl*/`uniform float uK;varying vec3 vW,vN;varying vec2 vU;void main(){vec3 p=position;float t=uTime*.8;vU=uv;if(uK<.5){float b=1.+.10*sin(t*1.6)*(1.-p.y);p.xz*=b;p.y*=1.-.08*sin(t*1.6);}else{float k=1.-uv.y;p.x+=sin(t+k*5.+position.z*3.)*k*.35;p.z+=cos(t*.9+k*4.+position.x*3.)*k*.35;}
vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,/*glsl*/`uniform float uK;varying vec3 vW,vN;varying vec2 vU;void main(){float f=pow(max(1.-abs(dot(normalize(vN),normalize(uCam-vW))),0.),1.6);float sc=.7+.3*sin(vW.y*5.-uTime*5.);vec3 a=vec3(.25,1.,.82),b=vec3(1.,.42,.62);float ln=smoothstep(.10,.0,abs(fract(vU.x*16.)-.5)-.0)*.8;
vec3 c=uK<.5?mix(a,b,vU.y)*(f*1.3+ln*.35+.05):mix(b,a,vU.y)*(.5*vU.y+.05);gl_FragColor=vec4(c*sc*uPower*1.15*exp(-distance(vW,uCam)*.0016),1.);}`,{transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,u:{uK:{value:0}}});
const rainMat=mkMat(/*glsl*/`attribute float aS;varying float vA;varying vec3 vW;uniform vec3 uVel;void main(){vec3 b=vec3(44.,26.,44.);vec3 p=position*b;float v=19.+aS*9.;p.y-=uTime*v;p=mod(p-uCam,b)-b*.5+uCam;float e=mod(float(gl_VertexID),2.);vec3 dr=vec3(uVel.x*.012,-1.,uVel.z*.012);p-=dr*e*(.35+aS*.45);vW=p;float d=distance(p,uCam);vA=smoothstep(.8,3.,d)*smoothstep(22.,8.,d)*(.4+.6*aS);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 /*glsl*/`varying float vA;varying vec3 vW;void main(){vec3 l=texture2D(uLM,muv(vW.xz)).rgb*power(vW.xz);gl_FragColor=vec4((vec3(.05,.055,.07)+l*.55+tintAt(vW.xz)*.12)*vA*uRain,1.);}`,{transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,u:{uVel:{value:new V3()}}});
const shdMat=mkMat(/*glsl*/`attribute vec3 aCol;attribute vec2 aE;varying vec2 vU;varying float vK;void main(){vU=uv*2.-1.;vK=aE.x;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}`,/*glsl*/`varying vec2 vU;varying float vK;void main(){vec2 q=abs(vU);float d=length(max(q-.35,0.))/.65;gl_FragColor=vec4(0.,0.,0.,smoothstep(1.,.1,d)*vK);}`,{transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});
const decMat=mkMat(/*glsl*/`attribute vec3 aCol;attribute vec2 aE;varying vec2 vU;varying vec3 vC,vW;varying vec2 vE;void main(){vU=uv;vC=aCol;vE=aE;vec4 w=instanceMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,/*glsl*/`varying vec2 vU;varying vec3 vC,vW;varying vec2 vE;void main(){vec2 p=vU*2.-1.;float a;if(vE.y<.5)a=pow(max(1.-length(p),0.),1.8);else if(vE.y<1.5){a=smoothstep(1.,.2,abs(p.x)/(.35+.65*max(vU.y,0.)))*pow(max(1.-vU.y,0.),1.2)*smoothstep(0.,.08,vU.y);}else if(vE.y<2.5){float r=length(p);a=smoothstep(.1,.0,abs(r-.86))+.18*step(r,.86)*r+.8*step(.86,r)*0.;}else{float r=length(p);a=smoothstep(.16,.0,abs(r-.84))*1.2;}gl_FragColor=uDay>.5?vec4(vC*1.25,clamp(a*min(vE.x,1.6)*.75,0.,.9)*exp(-distance(vW,uCam)*.004)):vec4(vC*a*vE.x*exp(-distance(vW,uCam)*.005),1.);}`,{transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6});
const colMat=mkMat(/*glsl*/`attribute vec3 aCol;attribute vec2 aE;varying vec2 vU;varying vec3 vC,vW;void main(){vU=uv;vC=aCol*aE.x;vec4 w=instanceMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,/*glsl*/`varying vec2 vU;varying vec3 vC,vW;void main(){float a=pow(clamp(1.-vU.y,0.,1.),2.2)*(.7+.3*sin(vU.y*50.-uTime*5.));gl_FragColor=uDay>.5?vec4(vC*1.1,clamp(a*.85,0.,.85)*exp(-distance(vW,uCam)*.0012)):vec4(vC*a*exp(-distance(vW,uCam)*.0022),1.);}`,{transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});

// 동적 묶음들
const DB={};
// 도시 하나의 움직이지 않는 것들. 만들어 두고 켜고 끈다
function buildStatic(wg,W){
  const inst=(g,m,n)=>{const x=new THREE.InstancedMesh(g.clone(),m,n);x.frustumCulled=false;return x;},attr=(x,k,s,f)=>{const a=new Float32Array(x.count*s);for(let i=0;i<x.count;i++){const v=f(i);for(let j=0;j<s;j++)a[i*s+j]=v[j];}x.geometry.setAttribute(k,new THREE.InstancedBufferAttribute(a,s));};
  const cc=h=>{const c=col(h);return[c.r,c.g,c.b];};
  {const g=G_BOX.clone();g.translate(0,.5,0);const B=city.b,m=inst(g,bldMat,B.length);B.forEach((b,i)=>m.setMatrixAt(i,tmat(b.x,b.y0,b.z,b.w,b.h,b.d)));attr(m,'aA',4,i=>[B[i].seed,B[i].style,B[i].lit,B[i].shop]);attr(m,'aC',3,i=>cc(B[i].wall));attr(m,'aN',3,i=>cc(B[i].neon));wg.add(m);city.bm=m;}
  const chunk=(list,geo,mt,per,fn,small)=>{const m={};for(const o of list){const k=Math.floor(o[0]/330)+','+Math.floor(o[2]/330);(m[k]=m[k]||[]).push(o);}for(const k in m){const b=new Batch(geo,mt,m[k].length*per);for(const o of m[k])fn(b,o);b.flush(false);b.m.frustumCulled=true;b.m.computeBoundingSphere();wg.add(b.m);if(WI)(W.far=W.far||[]).push({m:b.m,x:b.m.boundingSphere.center.x,z:b.m.boundingSphere.center.z,r:b.m.boundingSphere.radius,t:geo===G_ICO||geo===G_BOX,n:small});}};
  {const g=G_BOX.clone();g.translate(0,.5,0);chunk(city.box,g,litMat,1,(b,[x,y,z,sx,sy,sz,c,em,fl,ry,rx,rz])=>b.push(tmat(x,y,z,sx,sy,sz,ry,rx,rz),col(c),em,fl));}
  {const g=G_CYL.clone();g.translate(0,.5,0);chunk(city.cyl,g,litMat,1,(b,[x,y,z,r,h,c,em])=>b.push(tmat(x,y,z,r,h,r),col(c),em));}
  if(WI===2)chunk(city.lan,G_ICO,litMat,1,(b,[x,y,z,r,c])=>b.push(tmat(x,y,z,r,r*1.15,r),col(c),2.1));else if(city.lan.length){const b=new Batch(G_SPH,litMat,city.lan.length);for(const[x,y,z,r,c]of city.lan)b.push(tmat(x,y,z,r,r*1.15,r),col(c),2.3);b.flush(false);wg.add(b.m);}
  if(WI){const r=RNG(5);chunk(city.trees,G_BOX,litMat,1,(b,[x,y,z,s])=>b.push(tmat(x,y+s*.9,z,s*.17,s*1.9,s*.17),col('#6a5747')));chunk(city.trees,G_ICO,litMat,2,(b,[x,y,z,s,c])=>{for(let k=0;k<2;k++)b.push(tmat(x+r.r(-.4,.4)*s,y+s*(1.95+k*.55),z+r.r(-.4,.4)*s,s*r.r(.85,1.12),s*r.r(.65,.85),s*r.r(.85,1.12),r()*6),col(c),0,.22);});}
  else{const b=new Batch(G_ICO,litMat,city.trees.length*3),t=new Batch(G_BOX,litMat,city.trees.length),r=RNG(5);for(const[x,y,z,s,c]of city.trees){t.push(tmat(x,y+s*.9,z,s*.16,s*1.9,s*.16),col('#4a3a32'));for(let k=0;k<3;k++)b.push(tmat(x+r.r(-.5,.5)*s,y+s*(1.9+k*.45),z+r.r(-.5,.5)*s,s*r.r(.7,1),s*r.r(.55,.8),s*r.r(.7,1),r()*6),col(c),0,.25);}b.flush(false);t.flush(false);wg.add(b.m,t.m);}
  for(const[A,M]of[[city.sign,signMat],[city.scr,scrMat]])if(A.length){const m=inst(G_PL,M,A.length);A.forEach((s,i)=>m.setMatrixAt(i,tmat(s.x,s.y,s.z,s.w,s.h,1,s.ry)));attr(m,'aUV',4,i=>A[i].uv||[0,0,1,1]);attr(m,'aC1',3,i=>cc(A[i].c1));attr(m,'aC2',3,i=>cc(A[i].c2));attr(m,'aF',2,i=>A[i].ty===undefined?[A[i].f,A[i].b]:[A[i].ty,A[i].w/A[i].h]);wg.add(m);}
  {const g=new THREE.CylinderGeometry(.35,4.6,7.1,14,1,true);g.translate(0,3.6,0);const C=city.cone,m=inst(g,coneMat,C.length);C.forEach((s,i)=>m.setMatrixAt(i,tmat(s[0],0,s[1],1,1,1)));attr(m,'aC1',3,i=>cc(C[i][2]));m.renderOrder=6;wg.add(m);W.cones=m;}
  {const d=new Uint8Array(NL*NL*4),PK=WI===2?Object.fromEntries(Object.entries(SP3).filter(e=>e[1]==='park').map(e=>[e[0],1])):DAY?Object.fromEntries(Object.entries(SP2).filter(e=>e[1]==='park').map(e=>[e[0],1])):{'1,1':1,'4,2':1,'10,4':1,'1,10':1,'4,7':1};for(let j=0;j<NL;j++)for(let i=0;i<NL;i++){const q=(j*NL+i)*4;d[q]=DAY&&i===RB?40:PK[i+','+j]?1:distB(i,j)===0?0:2+distB(i,j);d[q+3]=255;}const t=new THREE.DataTexture(d,NL,NL);t.needsUpdate=true;W.blk=t;
    const g=new THREE.PlaneGeometry(ISL*2,DAY?ISL+SHORE:ISL*2,1,1);g.rotateX(-PI/2);if(DAY)g.translate(0,0,(SHORE-ISL)/2);const m=new THREE.Mesh(g,gndMat);m.renderOrder=1;if(DAY){const q=new THREE.Group();q.add(m,...landMeshes());wg.add(q);W.ground=q;const u=new THREE.Mesh(hillGeo(),landMat);wg.add(u);}else if(WI===2){W.ground=ground3(wg);}else{wg.add(m);W.ground=m;}
  }
  {const FN=WI===2?170:DAY?190:230,m=inst(carGeo(WI===2?'skyfish':'jamjari'),flyMat,FN),r=RNG(9);const lanes=WI===2?[[0,-60,72],[PI,60,80],[PI/2,-420,150],[-PI/2,300,46],[PI/2,340,54],[0,620,66],[PI,-640,120],[PI/2,900,74],[-PI/2,-900,176],[.75,0,150],[.75+PI,16,160]]:DAY?[[0,-48,58],[PI,48,64],[PI/2,-150,70],[-PI/2,150,78],[0,420,60],[PI,-430,66],[PI/2,520,62],[-PI/2,-540,72],[.6,0,128],[.6+PI,14,136]]:[[0,-42,46],[0,-52,58],[PI,42,50],[PI,60,66],[PI/2,-126,62],[PI/2,126,52],[-PI/2,42,74],[-PI/2,-42,84],[.7,0,120],[.7+PI,14,126]];const LA=[];for(let i=0;i<FN;i++){const l=lanes[i%lanes.length];const y=l[2]+r.r(-3,3);m.setMatrixAt(i,tmat(0,y,0,1,1,1));LA.push([l[0],r.r(0,U.uFlyR.value*2),l[1]+r.r(-2,2),r.r(17,24)]);const q=LA[i];city.fly.push({a:q[0],p:q[1],o:q[2],v:q[3],y,hid:0});}city.flyM=m;attr(m,'aA',4,i=>LA[i]);attr(m,'aC1',3,()=>cc(r.p(WI===2?['#ffd35c','#ff5a3c','#ffffff','#39d0c0','#ff7fb0']:DAY?['#ff8a6b','#4fb8c4','#ffd35c','#ffffff','#8fc77a']:['#ff8a3c','#5df2c4','#a9d4ff','#ff5fa8'])));wg.add(m);}
  if(WI===0){const j=new THREE.Group(),a=new THREE.SphereGeometry(1,40,18,0,TAU,0,PI*.52),m1=new THREE.Mesh(a,jelMat);j.add(m1);const m2=jelMat.clone();m2.uniforms=Object.assign({},jelMat.uniforms,{uK:{value:1}});for(let k=0;k<9;k++){const g=new THREE.CylinderGeometry(.05,.012,2.2+k%3*.5,5,14,true);g.translate(0,-1.1-(k%3)*.25,0);const q=k/9*TAU,rr=k%2?.6:.3,m=new THREE.Mesh(g,m2);m.position.set(Math.cos(q)*rr,0,Math.sin(q)*rr);j.add(m);}j.scale.setScalar(26);j.position.set(-150,96,150);j.traverse(o=>{o.frustumCulled=false;o.renderOrder=7;});wg.add(j);W.jelly=j;}
  wedges(wg);if(DAY)dayDecor(wg,chunk);else if(WI===2)duskDecor(wg,chunk);
}
// 낮 도시에만 있는 것: 박공지붕, 파라솔, 유리 돔
const glassMat=mkMat(LIT_VS,/*glsl*/`varying vec3 vC,vN,vW;varying vec2 vE;void main(){vec3 n=normalize(vN),V=normalize(vW-uCam);if(dot(n,V)>0.)n=-n;vec3 r=reflect(V,n);float f=.10+.9*pow(clamp(1.-abs(dot(V,n)),0.,1.),3.);r.y=abs(r.y);vec3 c=mix(vC,skyDay(r),.65)*(.6+.4*sunVis(vW+n))+uSunC*pow(max(dot(r,uSun),0.),180.)*1.5;gl_FragColor=vec4(applyFog(c,vW),clamp(f+.16,0.,.92));}`,{transparent:true,depthWrite:false,side:THREE.DoubleSide});
function priGeo(){const g=new THREE.BufferGeometry(),a=.5,v=[[-a,0,-a],[a,0,-a],[a,0,a],[-a,0,a],[-a,1,0],[a,1,0]],q=[];for(const f of[[3,2,5],[3,5,4],[1,0,4],[1,4,5],[0,3,4],[2,1,5]])for(const i of f)q.push(...v[i]);g.setAttribute('position',new THREE.Float32BufferAttribute(q,3));g.computeVertexNormals();return g;}
function dayDecor(wg,chunk){const g=priGeo();chunk(city.pri,g,litMat,1,(b,[x,y,z,sx,sy,sz,c,ry])=>b.push(tmat(x,y,z,sx,sy,sz,ry),col(c)));
  const pg=new THREE.ConeGeometry(1.35,.5,8,1,true).toNonIndexed();pg.computeVertexNormals();const pa=pg.attributes.position.array,odd=[],even=[];for(let i=0;i<pa.length/9;i++){const t=Array.from(pa.slice(i*9,i*9+9));(Math.floor(i/2)%2?odd:even).push(...t);}for(const[t,k]of[[even,0],[odd,1]]){const e=new THREE.BufferGeometry();e.setAttribute('position',new THREE.Float32BufferAttribute(t,3));e.computeVertexNormals();chunk(city.par,e,litMat,1,(b,[x,y,z,s,c])=>b.push(tmat(x,y+.2*s,z,s,s,s),col(k?'#fff8ea':c),0,.1));}
  const dg=new THREE.SphereGeometry(1,20,9,0,TAU,0,PI/2),d=new Batch(dg,glassMat,city.dome.length);for(const[x,y,z,s]of city.dome){d.push(tmat(x,y,z,s,s*.92,s),col('#bfe6dc'));}d.flush(false);d.m.renderOrder=5;wg.add(d.m);
  const fr=[];for(const[x,y,z,s]of city.dome){for(let k=0;k<8;k++)for(let j=0;j<6;j++){const a0=j/6*PI/2,a1=(j+1)/6*PI/2,am=(a0+a1)/2,t=k/8*TAU,h=s*1.004,R0=Math.cos(am)*h,yy=Math.sin(am)*h*.92;fr.push([x+Math.cos(t)*R0,y+yy,z+Math.sin(t)*R0,h*(a1-a0)*1.02,.09,.12,-t,am]);}for(const e of[.0,.38,.74])for(let k=0;k<16;k++){const t=(k+.5)/16*TAU,R0=Math.cos(e*PI/2)*s;fr.push([x+Math.cos(t)*R0,y+Math.sin(e*PI/2)*s*.92,z+Math.sin(t)*R0,.1,.1,R0*TAU/16*1.02,-t,0]);}}
  const E2=new THREE.Euler(),Q2=new THREE.Quaternion(),M2=new M4();const bg=G_BOX.clone();chunk(fr,bg,litMat,1,(b,[x,y,z,sx,sy,sz,t,am])=>{E2.set(0,t,am?PI/2+am-PI/2+ (PI/2-am)*2-PI/2+am:0,'YXZ');Q2.setFromEuler(E2);if(am){E2.set(0,t,PI/2+am,'YXZ');Q2.setFromEuler(E2);}M2.compose(_p.set(x,y,z),Q2,_s.set(sx,sy,sz));b.push(M2,col('#f7f9f3'));});}
// 모래사장과 언덕
const landMat=mkMat(/*glsl*/`varying vec3 vW,vN;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normal;gl_Position=projectionMatrix*viewMatrix*w;}`,/*glsl*/`varying vec3 vW,vN;uniform sampler2D uDyn;uniform vec4 uDynC;
void main(){vec2 p=vW.xz;vec3 n=normalize(vN);float d=distance(vW,uCam),nz=fbm(p*.09),fi=vn(p*6.)*exp(-d*.05);vec3 a;
if(p.y>0.){float wet=smoothstep(-2.1,-2.95,vW.y+.25*sin(p.x*.05+uTime*.4));a=mix(vec3(.56,.42,.25),vec3(.66,.51,.32),nz)*(.9+.16*fi);a*=1.-.08*smoothstep(.35,.5,abs(fract(p.y*.8+vn(p*.4)*3.)-.5))*exp(-d*.03);a=mix(a,vec3(.30,.22,.13),wet*.8);n=normalize(n+vec3(vn(p*3.)-.5,0.,vn(p*3.+7.)-.5)*.22*exp(-d*.06));}
else{float st=smoothstep(.90,.72,n.y);a=mix(vec3(.13,.27,.05),vec3(.30,.40,.10),nz);a=mix(a,vec3(.42,.47,.16),smoothstep(.55,.8,fbm(p*.021+7.))*.7);a*=.82+.3*fi;a=mix(a,vec3(.46,.38,.28),st*.75);float pt=abs(p.x-sin((p.y+uGrid.w)*.0105)*150.);a=mix(a,vec3(.60,.48,.32)*(.85+.25*fi),smoothstep(5.2,4.,pt)*step(-1330.,p.y));vec2 fq=p*2.2,fc=floor(fq);float fh=h21(fc),fl=step(.80-.25*nz,fh)*(1.-smoothstep(.10,.10+.06+d*.012,length(fract(fq)-.5-(vec2(fh,h21(fc+5.))-.5)*.5)))*exp(-d*.035)*step(st,.3);a=mix(a,mix(vec3(.95,.80,.22),mix(vec3(.95,.93,.88),vec3(.92,.45,.60),step(.6,h21(fc+9.))),step(.4,h21(fc+3.))),fl*.9);}
vec2 du=(p-uDynC.xy+uSun.xz/uSun.y*vW.y)*uDynC.z;float dy=p.y>0.&&max(abs(du.x),abs(du.y))<.49?textureLod(uDyn,du+.5,0.).r:1.;gl_FragColor=vec4(applyFog(a*dayLight(n,vW,sunSoft(vW+vec3(0.,.3,0.))*dy),vW),1.);}`);
function gridGeo(x0,x1,z0,z1,nx,nz,f){const g=new THREE.PlaneGeometry(1,1,nx,nz),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=lerp(x0,x1,p.getX(i)+.5),z=lerp(z1,z0,p.getY(i)+.5);p.setXYZ(i,x,f(x,z),z);}g.computeVertexNormals();return g;}
const landMeshes=()=>[[-ISL,RX0-.5],[RX1+.5,ISL]].map(([a,b])=>new THREE.Mesh(gridGeo(a,b,SHORE-.02,1030,2,12,(x,z)=>-(z-SHORE)*.032-.01),landMat));
const hillGeo=()=>gridGeo(-ISL-60,ISL+60,-1710,-ISL+1,150,100,(x,z)=>{const h=hillY(x,z);return inRiver(x)&&z>-1480?-7:h-.04;});
// 달리는 차와 사람의 그림자: 해 방향으로 땅에 눌러 그린다
const dynMat=new THREE.ShaderMaterial({uniforms:{uSun:U.uSun,uDynC:U.uDynC},vertexShader:'uniform vec3 uSun;uniform vec4 uDynC;void main(){vec4 w=instanceMatrix*vec4(position,1.);vec2 g=w.xz-uSun.xz/uSun.y*w.y;gl_Position=vec4((g-uDynC.xy)*uDynC.z*2.,0.,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(0.,0.,0.,1.);}',depthTest:false,depthWrite:false,side:THREE.DoubleSide}),dynCam=new THREE.OrthographicCamera();dynCam.layers.set(2);
function dynShadows(){if(!WI||!PO.dyn)return;const f=U.uCam.value,e=cam.matrixWorld.elements,k=pp();U.uDynC.value.set(k.x-e[8]*22,k.z-e[10]*22,1/88,0);const on=DB.shd.m.visible;scene.overrideMaterial=dynMat;R.setClearColor(0xffffff,1);R.setRenderTarget(PO.dyn);R.render(scene,dynCam);scene.overrideMaterial=null;R.setClearColor(0x000000,1);}
// 비탈 모양(점프대·지붕)과 그 밖의 정적 도형
function wedges(wg){const g=wedGeo(),b=new Batch(g,litMat,Math.max(1,city.wed.length));for(const[x,y,z,sx,sy,sz,c,ry,em]of city.wed)b.push(tmat(x,y,z,sx,sy,sz,ry||0),col(c),em||0);b.flush(false);wg.add(b.m);}
function wedGeo(){const g=new THREE.BufferGeometry(),a=.5,v=[[-a,0,-a],[a,0,-a],[a,0,a],[-a,0,a],[-a,1,a],[a,1,a]],q=[];for(const[i,j,k]of[[0,1,5],[0,5,4],[3,2,5].reverse(),[3,5,4].reverse(),[1,2,5].reverse(),[0,4,3],[0,2,1].reverse(),[0,3,2].reverse()])q.push(...v[i],...v[j],...v[k]);g.setAttribute('position',new THREE.Float32BufferAttribute(q,3));g.computeVertexNormals();return g;}
// 두 도시가 같이 쓰는 움직이는 것들
function buildDyn(){
  {const s=new THREE.PlaneGeometry(5000,5000);s.rotateX(-PI/2);const w=new THREE.Mesh(s,seaMat);w.position.y=-3;scene.add(w);DB.sea=w;}
  {const m=new THREE.Mesh(new THREE.SphereGeometry(1,32,20),skyMat);m.frustumCulled=false;m.renderOrder=-5;scene.add(m);}
  {const n=2600,g=new THREE.BufferGeometry(),p=new Float32Array(n*6),s=new Float32Array(n*2);for(let i=0;i<n;i++){const x=Math.random(),y=Math.random(),z=Math.random(),q=Math.random();p.set([x,y,z,x,y,z],i*6);s[i*2]=s[i*2+1]=q;}g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('aS',new THREE.BufferAttribute(s,1));const m=new THREE.LineSegments(g,rainMat);m.frustumCulled=false;m.renderOrder=9;scene.add(m);DB.rain=m;}
  const add=(k,g,m,n,o=0)=>{const b=DB[k]=new Batch(g,m,n);b.m.renderOrder=o;scene.add(b.m);return b;};
  const cap=new THREE.CapsuleGeometry(.5,1,3,8);cap.scale(1,.5,1);cap.translate(0,-.5,0); // 위 끝이 원점, 아래로 1
  add('limb',cap,litMat,1200);add('box',G_BOX,litMat,1700);add('ball',G_SPH,litMat,420);add('ico',G_ICO,litMat,60);
  {const p=[[.0,0],[.155,0],[.165,.1],[.15,.22],[.2,.42],[.205,.5],[.12,.58],[.06,.61],[0,.61]].map(a=>new THREE.Vector2(a[0],a[1])),g=new THREE.LatheGeometry(p,10);g.scale(1,1,.66);add('torso',g,litMat,130);}
  {const g=new THREE.CylinderGeometry(.17,.27,.5,10,2,true);g.scale(1,1,.8);g.translate(0,-.25,0);add('coat',g,litMat,130);litMat.side=THREE.DoubleSide;}
  {const g=new THREE.ConeGeometry(.72,.3,9,1,true);add('umb',g,litMat,60);}
  add('glow',G_BOX,glowMat,260,8);add('orb',G_SPH,glowMat,160,8);
  {const g=G_PL.clone();g.rotateX(-PI/2);add('shd',g,shdMat,180,2);const h=G_PL.clone();h.rotateX(-PI/2);add('dec',h,decMat,160,3);}
  {const p=[[1.1,0],[2.6,2.2],[5.4,5.6],[7.6,9.6],[8.2,13],[7.4,16.6],[4.8,19.4],[0,20.6]].map(a=>new THREE.Vector2(a[0],a[1])),g=new THREE.LatheGeometry(p,16).toNonIndexed();g.computeVertexNormals();const a=g.attributes.position.array,n=g.attributes.normal.array,S=[[[],[]],[[],[]]];for(let i=0;i<a.length/9;i++){const k=(Math.floor(((Math.atan2(a[i*9]+a[i*9+3]+a[i*9+6],a[i*9+2]+a[i*9+5]+a[i*9+8])/TAU+1)%1)*16+1e-3))%2;S[k][0].push(...a.slice(i*9,i*9+9));S[k][1].push(...n.slice(i*9,i*9+9));}['balA','balB'].forEach((k,i)=>{const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(S[i][0],3));b.setAttribute('normal',new THREE.Float32BufferAttribute(S[i][1],3));add(k,b,litMat,8);});}
  {const g=new THREE.CylinderGeometry(1,1,1,24,1,true);g.translate(0,.5,0);add('colm',g,colMat,30,8);}
}
// 입자
const PT={n:0,cap:1500,list:[]};
function buildParts(){const mk=(o,fs)=>{const g=new THREE.BufferGeometry(),c=PT.cap;for(const[k,s]of[['position',3],['aC1',3],['aS',2]])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(c*s),s).setUsage(THREE.DynamicDrawUsage));
    const m=new THREE.Points(g,mkMat(/*glsl*/`attribute vec3 aC1;attribute vec2 aS;varying vec3 vC,vW;varying float vA;uniform float uPx;void main(){vC=aC1;vA=aS.y;vW=position;vec4 v=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=min(aS.x*uPx/max(-v.z,.1),260.);}`,fs,Object.assign({transparent:true,depthWrite:false,u:{uPx:PT.px}},o)));m.frustumCulled=false;m.renderOrder=8;scene.add(m);return m;};
  PT.px={value:600};PT.a=mk({blending:THREE.AdditiveBlending},/*glsl*/`varying vec3 vC,vW;varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vC*vA*pow(max(1.-d,0.),1.6),1.);}`);
  PT.b=mk({},/*glsl*/`varying vec3 vC,vW;varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;float a=pow(max(1.-d,0.),1.2)*vA;vec3 l=texture2D(uLM,muv(vW.xz)).rgb*power(vW.xz)*1.2;gl_FragColor=vec4(applyFog(vC*(.12+l),vW),a);}`);}
// spark(색 밝기 포함) / smoke
function part(x,y,z,vx,vy,vz,c,size,life,o={}){if(PT.list.length>=PT.cap)PT.list.shift();PT.list.push({x,y,z,vx,vy,vz,c,s:size,l:life,m:life,g:o.g??0,dr:o.dr??1,k:o.k??3,gr:o.gr??0,sm:!!o.sm,b:o.b||0});}
function burst(x,y,z,n,sp,c,size,life,o={}){for(let i=0;i<n;i++){const a=rnd(TAU),u=rnd(-1,1),r=Math.sqrt(1-u*u),v=sp*rnd(.3,1);part(x,y,z,Math.cos(a)*r*v,(u*(o.up?.5:1)+(o.up||0))*v,Math.sin(a)*r*v,c,size*rnd(.6,1.3),life*rnd(.5,1.1),o);}}
function updParts(dt){const L2=PT.list;let j=0;for(let i=0;i<L2.length;i++){const p=L2[i];p.l-=dt;if(p.l<=0)continue;p.vy-=p.g*dt;const d=Math.exp(-p.dr*dt);p.vx*=d;p.vz*=d;p.vy*=d;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.s+=p.gr*dt;if(p.b&&p.y<.05&&p.vy<0){p.y=.05;p.vy*=-p.b;}L2[j++]=p;}L2.length=j;
  let a=0,b=0;const wr=(m,i,p,al)=>{const g=m.geometry.attributes;g.position.array.set([p.x,p.y,p.z],i*3);g.aC1.array.set([p.c.r*(p.sm?1:p.k),p.c.g*(p.sm?1:p.k),p.c.b*(p.sm?1:p.k)],i*3);g.aS.array.set([p.s,al],i*2);};
  for(const p of L2){const t=p.l/p.m;p.sm?wr(PT.b,b++,p,Math.min(1,t*1.6)*.42*Math.min(1,(1-t)*8)):wr(PT.a,a++,p,Math.min(1,t*1.8));}
  for(const[m,n]of[[PT.a,a],[PT.b,b]]){m.geometry.setDrawRange(0,n);m.visible=n>0;for(const k of['position','aC1','aS']){const t=m.geometry.attributes[k];t.clearUpdateRanges();t.addUpdateRange(0,n*t.itemSize);t.needsUpdate=true;}}}

// ── 후처리: 반사, 환경맵, 번짐, 색 보정
const PO={};
const fsMat=(fs,u,o={})=>new THREE.ShaderMaterial(Object.assign({uniforms:u,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'precision highp float;varying vec2 v;'+fs,depthTest:false,depthWrite:false},o));
function initPost(){
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array([0,0,2,0,0,2]),2));
  PO.q=new THREE.Mesh(g);PO.q.frustumCulled=false;PO.sc=new THREE.Scene();PO.sc.add(PO.q);PO.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  PO.down=fsMat(`uniform sampler2D t;uniform vec2 px;uniform float th;vec3 s(vec2 o){vec3 c=texture2D(t,v+o*px).rgb;c=min(c,vec3(30.));if(th>0.){float l=max(c.r,max(c.g,c.b));c*=max(l-th,0.)/max(l,1e-4);c/=1.+l*.12;}return c;}
   void main(){vec3 c=s(vec2(0.))*.125+(s(vec2(-1,-1))+s(vec2(1,-1))+s(vec2(-1,1))+s(vec2(1,1)))*.125+(s(vec2(-2,0))+s(vec2(2,0))+s(vec2(0,2))+s(vec2(0,-2)))*.0625+(s(vec2(-2,-2))+s(vec2(2,-2))+s(vec2(-2,2))+s(vec2(2,2)))*.03125;gl_FragColor=vec4(c,1.);}`,{t:{value:null},px:{value:new THREE.Vector2()},th:{value:0}});
  PO.up=fsMat(`uniform sampler2D t;uniform vec2 px;uniform float k;void main(){vec3 c=texture2D(t,v).rgb*.25;c+=(texture2D(t,v+px*vec2(1,0)).rgb+texture2D(t,v-px*vec2(1,0)).rgb+texture2D(t,v+px*vec2(0,1)).rgb+texture2D(t,v-px*vec2(0,1)).rgb)*.125;c+=(texture2D(t,v+px).rgb+texture2D(t,v-px).rgb+texture2D(t,v+px*vec2(1,-1)).rgb+texture2D(t,v+px*vec2(-1,1)).rgb)*.0625;gl_FragColor=vec4(c*k,1.);}`,{t:{value:null},px:{value:new THREE.Vector2()},k:{value:1}},{blending:THREE.AdditiveBlending,transparent:true});
  PO.fin=fsMat(`uniform sampler2D t,b;uniform float time,ab,gl,sat,hurt,asp,day;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
   vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
   void main(){vec2 u=v;vec2 d=u-.5;if(gl>0.){float r=floor(u.y*40.);float q=step(.72,h(vec2(r,floor(time*24.))))*gl;u.x+=(h(vec2(r,floor(time*30.)))-.5)*.06*q;}
   float a=(ab*.010+.0012+gl*.006)*dot(d,d)*4.;vec3 c=vec3(texture2D(t,u-d*a).r,texture2D(t,u).g,texture2D(t,u+d*a).b);if(ab>.02){for(int i=1;i<5;i++)c+=texture2D(t,u-d*ab*.022*float(i)*dot(d,d)*4.).rgb;c/=5.;}
   c+=texture2D(b,u).rgb*mix(.62,.30,day);c*=mix(1.12,.86,day);c=aces(c);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,sat);c=pow(c,vec3(1./2.2));c=mix(c,c*c*(3.-2.*c),.28);c+=vec3(.018,.004,.022)*(1.-l)*(1.-day);
   float vg=1.-dot(d*vec2(1.,.9),d*vec2(1.,.9))*mix(.95,.30,day);c*=vg;c+=vec3(.5,.04,.0)*hurt*dot(d,d)*2.;c+=(h(v+fract(time))-.5)*.022;gl_FragColor=vec4(c,1.);}`,{t:{value:null},b:{value:null},time:U.uTime,ab:{value:0},gl:{value:0},sat:{value:1.12},hurt:{value:0},asp:{value:1},day:U.uDay});
  PO.rcam=new THREE.PerspectiveCamera();PO.dyn=new THREE.WebGLRenderTarget(1024,1024,{depthBuffer:false,samples:4});U.uDyn.value=PO.dyn.texture;for(const k of['limb','box','ball','torso','coat','umb','ico'])DB[k].m.layers.enable(2);for(const v of VB)v.m.layers.enable(2);
  PO.cube=new THREE.WebGLCubeRenderTarget(128,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});PO.cc=new THREE.CubeCamera(.4,900,PO.cube);PO.cc.coordinateSystem=THREE.WebGLCoordinateSystem;PO.cc.updateCoordinateSystem();U.uEnv.value=PO.cube.texture;PO.face=0;
}
function resize(){
  const w=innerWidth,h=innerHeight;const dpr=Math.min(devicePixelRatio||1,Q.lvl===2?1.6:Q.lvl===1?1.3:1)*Q.scale;R.setPixelRatio(1);const W=Math.max(320,w*dpr|0),H=Math.max(200,h*dpr|0);R.setSize(W,H,false);cam.aspect=w/h;cam.updateProjectionMatrix();
  for(const k of['main','refl'])PO[k]&&PO[k].dispose();(PO.mips||[]).forEach(m=>m.dispose());
  const o={type:THREE.HalfFloatType};PO.main=new THREE.WebGLRenderTarget(W,H,Object.assign({samples:Q.lvl===2?4:Q.lvl===1?2:0},o));const rs=Q.lvl===2?.55:.4;PO.refl=new THREE.WebGLRenderTarget(W*rs|0,H*rs|0,Object.assign({generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter},o));U.uRefl.value=PO.refl.texture;U.uReflOn.value=Q.lvl>0?1:0;
  PO.mips=[];let a=W>>1,b=H>>1;for(let i=0;i<(Q.lvl?6:5)&&a>6&&b>6;i++){PO.mips.push(new THREE.WebGLRenderTarget(a,b,Object.assign({depthBuffer:false},o)));a>>=1;b>>=1;}
  PT.px.value=H/(2*Math.tan(cam.fov*PI/360));const hi=Q.lvl===2;if(!!bldMat.defines.HI!==hi){hi?bldMat.defines.HI=1:delete bldMat.defines.HI;bldMat.needsUpdate=true;}
}
const pass=(m,rt)=>{PO.q.material=m;R.setRenderTarget(rt);R.render(PO.sc,PO.cam);};
function renderFrame(opt={}){
  R.info.reset();cam.updateMatrixWorld();U.uCam.value.setFromMatrixPosition(cam.matrixWorld);
  const hide=v=>{DB.ground.visible=DB.sea.visible=DB.rain.visible=DB.shd.m.visible=DB.dec.m.visible=v;DB.cones.visible=v;if(WI)DB.rain.visible=false;};dynShadows();
  PO.fr=(PO.fr||0)+1;if(Q.lvl>1||opt.env||Q.lvl&&PO.fr%2){ // 자동차 광택용 환경맵: 한 프레임에 한 면씩
    hide(false);DB.ground.visible=true;const dyn=['limb','box','ball','torso','coat','umb','ico'].map(k=>DB[k].m).concat(VB.map(v=>v.m));const vs=dyn.map(m=>m.visible);dyn.forEach(m=>m.visible=false);const on=U.uReflOn.value;U.uReflOn.value=0;
    PO.cc.position.set(opt.ex??U.uCam.value.x,2.2,opt.ez??U.uCam.value.z);PO.cc.updateMatrixWorld();const old=U.uCam.value.clone();U.uCam.value.copy(PO.cc.position);
    for(let i=0;i<(opt.env?6:1);i++){R.setRenderTarget(PO.cube,PO.face);R.render(scene,PO.cc.children[PO.face]);PO.face=(PO.face+1)%6;}
    U.uCam.value.copy(old);dyn.forEach((m,i)=>m.visible=vs[i]);U.uReflOn.value=on;hide(true);}
  if(Q.lvl>0&&U.uCam.value.y>.05){ // 젖은 바닥 거울 반사
    const c=PO.rcam,e=cam.matrixWorld.elements;c.projectionMatrix.copy(cam.projectionMatrix);c.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
    const p=U.uCam.value,f=new V3(-e[8],-e[9],-e[10]),up=new V3(e[4],e[5],e[6]);c.position.set(p.x,-p.y,p.z);c.up.set(up.x,-up.y,up.z);c.lookAt(p.x+f.x,-(p.y+f.y),p.z+f.z);c.updateMatrixWorld();
    U.uReflM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    if(WI===2){ // 물가 벽이 거울 카메라를 가리지 않게, 땅보다 낮은 것은 비스듬한 근평면으로 잘라 낸다
      const P=c.projectionMatrix.elements,q4=new THREE.Vector4(0,1,0,-.06),M=c.matrixWorld.elements,k=[M[1],M[5],M[9],M[13]-.06];q4.set(k[0],k[1],k[2],k[3]);const s=v=>v>0?1:v<0?-1:0,Q4=new THREE.Vector4((s(q4.x)+P[8])/P[0],(s(q4.y)+P[9])/P[5],-1,(1+P[10])/P[14]);q4.multiplyScalar(2/q4.dot(Q4));P[2]=q4.x;P[6]=q4.y;P[10]=q4.z+1;P[14]=q4.w;}
    hide(false);const v=U.uCam.value.clone();R.setRenderTarget(PO.refl);R.render(scene,c);U.uCam.value.copy(v);hide(true);}
  R.setRenderTarget(PO.main);R.render(scene,cam);
  let src=PO.main;PO.mips.forEach((m,i)=>{PO.down.uniforms.t.value=src.texture;PO.down.uniforms.px.value.set(1/src.width,1/src.height);PO.down.uniforms.th.value=i?0:DAY?1.7:.85;pass(PO.down,m);src=m;});
  R.autoClear=false;for(let i=PO.mips.length-1;i>0;i--){const m=PO.mips[i];PO.up.uniforms.t.value=m.texture;PO.up.uniforms.px.value.set(1/m.width,1/m.height);PO.up.uniforms.k.value=i>3?.85:.8;pass(PO.up,PO.mips[i-1]);}R.autoClear=true;
  PO.fin.uniforms.t.value=PO.main.texture;PO.fin.uniforms.b.value=PO.mips[0].texture;pass(PO.fin,null);
}
