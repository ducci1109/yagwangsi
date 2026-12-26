// ───────────────────────── 4. 사람과 탈것의 생김새 ─────────────────────────
const _B=new M4(),_a=new M4(),_b=new M4(),_c=new M4(),_d=new M4();
const T=(m,x,y,z,o)=>{const e=m.elements,r=o.elements;if(o!==m)for(let i=0;i<12;i++)r[i]=e[i];const a=e[0]*x+e[4]*y+e[8]*z+e[12],b=e[1]*x+e[5]*y+e[9]*z+e[13],c=e[2]*x+e[6]*y+e[10]*z+e[14];r[12]=a;r[13]=b;r[14]=c;r[15]=1;return o;};
const _r=new M4(),_sc=new M4();
const RX=(m,a)=>m.multiply(_r.makeRotationX(a)),RY=(m,a)=>m.multiply(_r.makeRotationY(a)),RZ=(m,a)=>m.multiply(_r.makeRotationZ(a)),SC=(m,x,y,z,o)=>o.copy(m).multiply(_sc.makeScale(x,y,z));
const SKIN=['#f0c8a4','#d9a77e','#b97f58','#8a5a3e','#f4d5b8'],CLO=['#2e3340','#5b2f3a','#334d48','#7a5a34','#57506a','#8f8a86','#1f2028','#5f4038','#3b5a7a'],HAIR=['#191317','#3a241c','#6b4a34','#c9c2ba','#7a2f4a','#2f5a5a','#b8622c'];
const newLook=(o={})=>Object.assign({skin:pick(SKIN),top:pick(CLO),leg:pick(CLO),hair:pick(HAIR),neon:pick(DIST[rnd(5)|0].neon),coat:rnd()<.45,hat:rnd()<.2?1:0,umb:rnd()<.5,h:rnd(.93,1.06),bag:rnd()<.25},o);
/* 사람 하나 그리기. p: {x,y,z,yaw}, k: 자세 {ph:걸음 위상, sp:속도, aim, pitch, ride, down, crouch, gun, air, ghost, lamp} */
function drawHuman(p,k,q){
  const g=k.ghost;const L1=(b,m,c,e=0)=>g?DB[b==='box'?'glow':'orb'].push(m,col('#5df2c4'),g):DB[b].push(m,col(c),e,e?0:.55);
  const S=q.h||1,sp=k.sp||0,ph=k.ph||0,run=clamp(sp/7),mv=clamp(sp/2.2);
  mat(p.x,p.y,p.z,S,S,S,p.yaw,p.rx||0,p.rz||0,_B);let hipY=.93;
  if(k.down!==undefined){const d=clamp(k.down*3);T(_B,0,.16*d,0,_B);RX(_B,-PI/2*d);}
  else if(k.roll){T(_B,0,.55,0,_B);RX(_B,k.roll*TAU);T(_B,0,-.55,0,_B);}
  const sw=Math.sin(ph)*(.42+.42*run)*mv,bob=abs(Math.cos(ph))*.045*mv;if(k.ride)hipY=k.ride===2?.62:.78;else T(_B,0,bob-.03*mv,0,_B);
  if(k.air&&!k.ride)hipY+=.02;const lean=k.ride===2?.62:k.ride?.0:run*.22*mv+(k.flinch||0)*-.35;
  // 다리
  for(const s of[-1,1]){const a=s*sw;T(_B,s*.095,hipY,0,_a);let th=-a,kn=clamp(Math.sin(ph+(s>0?0:PI)-1.1),0,1)*(.7+.75*run)*mv+.05;if(k.ride){th=k.ride===2?-1.25:-1.45;kn=k.ride===2?1.65:1.35;RZ(_a,s*(k.wide?.62:k.ride===2?.26:.08));}else if(k.air){th=s>0?-.75:.1;kn=s>0?1.1:.55;}
    RX(_a,th);L1('limb',SC(_a,.155,.45,.155,_b),q.leg);T(_a,0,-.44,0,_a);RX(_a,kn);L1('limb',SC(_a,.115,.45,.115,_b),q.leg);T(_a,0,-.45,.05,_b);L1('box',SC(_b,.1,.09,.26,_c),q.shoe||'#1b1a20');if(q.glowShoe)L1('box',SC(T(_b,0,-.035,0,_c),.105,.022,.265,_d),q.neon,3);}
  // 몸통
  T(_B,0,hipY-.04,0,_a);RX(_a,lean);if(k.twist)RY(_a,k.twist);L1('torso',SC(_a,1,1,1,_b),q.top);if(q.coat&&!g){T(_a,0,.14,0,_b);RX(_b,k.ride?-.5:-.06-run*.28*mv);DB.coat.push(SC(_b,1,k.ride?.6:1.05,1.05,_c),col(q.top),0,.55);}
  if(q.stripe){L1('box',SC(T(_a,0,.36,0,_b),.41,.035,.285,_c),q.neon,2.6);L1('box',SC(T(_a,0,.24,0,_b),.33,.035,.235,_c),q.neon,2.6);}
  if(q.bag){L1('box',SC(T(_a,0,.33,-.21,_b),.34,.42,.2,_c),q.bagC||'#3a3a44');L1('box',SC(T(_a,0,.44,-.315,_b),.22,.05,.01,_c),q.neon,2.4);}
  if(q.armor){L1('box',SC(T(_a,0,.36,.03,_b),.37,.32,.27,_c),q.armor);for(const s of[-1,1])L1('ball',SC(T(_a,s*.235,.47,0,_b),.11,.095,.115,_c),q.armor);}
  // 머리
  T(_a,0,.60,.0,_c);_d.copy(_c);RX(_d,-lean-(k.pitch||0)*.5);const H=_d.clone();L1('ball',SC(T(H,0,.12,.01,_b),.098,.125,.112,_c),q.skin);
  if(q.hat===1)L1('ball',SC(T(H,0,.16,-.005,_b),.115,.11,.13,_c),q.neon==='#ffffff'?'#444':q.top);
  else if(q.hat===2){L1('ball',SC(T(H,0,.135,0,_b),.128,.145,.14,_c),q.armor||'#2a2a30');L1('box',SC(T(H,0,.13,.105,_b),.17,.045,.06,_c),q.neon,5);}
  else if(q.hat===3){L1('ball',SC(T(H,0,.14,0,_b),.12,.13,.13,_c),'#3a3038');L1('ball',SC(T(H,0,.2,.12,_b),.055,.055,.055,_c),q.neon,8);for(const s of[-1,1]){T(H,s*.11,.25,-.02,_b);RZ(_b,-s*.7);L1('box',SC(_b,.018,.24,.05,_c),q.neon,2);}}
  else if(q.hat===4){L1('ball',SC(T(H,0,.15,-.01,_b),.112,.1,.12,_c),q.hair);if(!g){DB.umb.push(SC(T(H,0,.25,0,_b),.56,.75,.56,_c),col(q.neon),0,.3);L1('ball',SC(T(H,0,.37,0,_b),.03,.03,.03,_c),'#fff8ea');}}
  else{L1('ball',SC(T(H,0,.165,-.02,_b),.112,.105,.122,_c),q.hair);if(q.pony){T(H,0,.16,-.12,_b);RX(_b,.5+run*.5*mv);L1('limb',SC(_b,.075,.27,.075,_c),q.hair);}}
  if(q.hat!==2&&q.hat!==3&&!g&&abs(p.x-cam.position.x)<34&&abs(p.z-cam.position.z)<34){for(const s of[-1,1]){L1('box',SC(T(H,s*.038,.125,.107,_b),.021,.03,.014,_c),'#1d1216');L1('box',SC(T(H,s*.038,.158,.104,_b),.036,.009,.014,_c),q.hat?'#1d1216':q.hair);}L1('box',SC(T(H,0,.062,.1,_b),.036,.008,.016,_c),'#8a4038');if(!q.hat)L1('box',SC(T(H,0,.205,.075,_b),.17,.05,.07,_c),q.hair);if(q.lampArm){L1('box',SC(T(H,.098,.13,.03,_b),.02,.05,.05,_c),q.neon,5);}}
  if(q.visor)L1('box',SC(T(H,0,.135,.1,_b),.165,.026,.035,_c),q.neon,4);
  // 팔
  for(const s of[-1,1]){T(_a,s*.215,.505,0,_b);let sh=s*sw*.95,el=-.35-run*.9*mv,sp2=s*.09;
    if(k.glide){sh=s<0?-2.95:-.35;el=s<0?-.12:-.5;sp2=s<0?.1:s*.7;}
    else if(k.ride===2){sh=-1.15-lean;el=-.35;sp2=s*.12;}else if(k.ride){sh=-1.0;el=-.75;sp2=-s*.12;}
    else if(k.gun===4&&s<0){sh=-.95-(k.aim?(k.pitch||0):0)-lean;el=-1.55;sp2=-.12;}
    else if(k.aim){if(s<0){sh=-PI/2+(k.pitch||0)*-1-lean;el=-.05;sp2=.12;}else{sh=-1.25+(k.pitch||0)*-1-lean;el=-.75;sp2=-.5;}if(k.recoil)sh-=k.recoil*.3;}
    else if(k.air){sh=-.5+s*.5;el=-.6;sp2=s*.5;}
    else if(q.umb&&k.umb&&s<0){sh=-.9;el=-1.35;sp2=0;}
    if(k.phone&&s<0){sh=-1.05;el=-1.5;sp2=.25;}
    RZ(_b,sp2);RX(_b,sh);const am=s>0&&q.lampArm;L1('limb',SC(_b,.108,.31,.108,_c),am?'#d9d2c8':q.top);T(_b,0,-.29,0,_b);if(am)L1('box',SC(_b,.1,.03,.1,_c),q.neon,5);RX(_b,el);L1('limb',SC(_b,.088,.29,.088,_c),am?'#d9d2c8':q.sleeve||q.top);if(am)L1('box',SC(T(_b,0,-.14,.04,_c),.03,.2,.03,_d),q.neon,6);
    T(_b,0,-.29,0,_b);L1('ball',SC(_b,.05,.06,.05,_c),am?'#fff1df':q.skin,am?1.5:0);
    if(s<0&&k.gun===4&&!g){ // 어깨에 메는 고래 바주카
      T(_a,-.29,.66,.04,_c);RX(_c,-lean-(k.aim?(k.pitch||0):.32)-(k.recoil||0)*.22);T(_c,0,0,-(k.recoil||0)*.16,_c);const Z=(b,x,y,z,sx,sy,sz,c,e=0)=>DB[b].push(SC(T(_c,x,y,z,_d),sx,sy,sz,new M4()),col(c),e,e?0:.5);
      Z('ball',0,.02,.16,.155,.15,.66,'#2f6690');Z('ball',0,-.035,.2,.135,.115,.6,'#e6ded0');Z('ball',0,.01,.66,.13,.125,.16,'#24506f');Z('box',0,.0,.79,.15,.13,.05,'#14181f');Z('box',0,.0,.815,.1,.085,.02,'#6fc3ff',5);
      for(const q of[-1,1]){Z('box',q*.146,.045,.5,.02,.035,.045,'#fff1c9',6);Z('box',q*.17,-.06,.26,.12,.02,.17,'#24506f');Z('box',q*.13,.05,-.62,.22,.025,.16,'#2f6690');Z('box',q*.2,.06,-.7,.1,.025,.1,'#24506f');Z('box',q*.15,.02,.05,.012,.018,.42,'#6fc3ff',3.5);}
      Z('box',0,.18,.22,.03,.07,.12,'#14181f');Z('box',0,.225,.24,.06,.05,.05,'#6fc3ff',2.5);Z('box',0,-.17,.24,.045,.16,.06,'#14181f');if(k.muz){T(_c,0,0,.95,_d);k.muz.setFromMatrixPosition(_d);}}
    else if(s<0&&k.gun!==undefined&&!g){RX(_b,-PI/2*0);const G=k.gun;T(_b,0,-.1,.03,_c);const gl=[.26,.46,.72,.55][G]||.26,gc=WC[G]||'#5df2c4';DB.box.push(SC(T(_c,0,-gl*.35,0,_d),.05,gl,.085+(G===3?.05:0),new M4()),col('#26252c'),0,.4);DB.box.push(SC(T(_c,.028,-gl*.35,0,_d),.012,gl*.8,.03,new M4()),col(gc),5);T(_c,0,-gl*.85,0,_c);k.muz&&k.muz.setFromMatrixPosition(_c);}
    if(s<0&&k.phone)DB.box.push(SC(T(_b,0,-.05,.05,_c),.07,.13,.012,new M4()),col('#cfe4ff'),2.4);
    if(q.umb&&k.umb&&s<0){const e=_b.elements;DB.box.push(tmat(e[12],e[13]+.45,e[14],.016,1.05,.016),col('#ddd'));const S2=k.glide?1.75:1;DB.umb.push(tmat(e[12],e[13]+.98,e[14],S2,S2,S2),col(k.glide?'#ff9a4a':q.neon),k.glide?.5:.42);}}
}
const WC=['#5df2c4','#ff6b3d','#b58cff','#ff7fc0','#6fc3ff'];
const HARU={skin:'#e8b994',top:'#e8662c',leg:'#2b2733',hair:'#201820',neon:'#fff1c9',coat:true,hat:0,umb:false,h:1,bag:true,bagC:'#2b2733',stripe:true,pony:true,lampArm:true,glowShoe:true,shoe:'#e8ded0'},HARUG=Object.assign({},HARU,{umb:true});

// ── 탈것 모양: 단면을 이어 붙여 만든 각진 차체
class Geo{constructor(){this.p=[];this.m=[];}
  t(a,b,c,m){this.p.push(...a,...b,...c);this.m.push(m,m,m);}q(a,b,c,d,m){this.t(a,b,c,m);this.t(a,c,d,m);}
  box(x,y,z,sx,sy,sz,m,tp=1,tz=1){const a=sx/2,b=sy/2,c=sz/2,A=a*tp,C=c*tz,v=[[x-a,y-b,z-c],[x+a,y-b,z-c],[x+a,y-b,z+c],[x-a,y-b,z+c],[x-A,y+b,z-C],[x+A,y+b,z-C],[x+A,y+b,z+C],[x-A,y+b,z+C]];
    for(const f of[[3,2,6,7],[1,0,4,5],[2,1,5,6],[0,3,7,4],[7,6,5,4],[0,1,2,3]])this.q(v[f[0]],v[f[1]],v[f[2]],v[f[3]],m);return this;}
  sb(x,...r){this.box(x,...r);return this.box(-x,...r);}
  loft(S,mf){const X=a=>[-a[0],a[1],a[2]];for(let s=0;s<S.length-1;s++){const A=S[s],B=S[s+1];for(let i=0;i<A.length-1;i++){const m=mf(s,i);this.q(A[i],A[i+1],B[i+1],B[i],m);this.q(X(A[i]),X(B[i]),X(B[i+1]),X(A[i+1]),m);}}
    for(const[P,f]of[[S[S.length-1],1],[S[0],0]]){const c=[0,(P[0][1]+P[P.length-1][1])/2,P[0][2]],m=mf(f?'f':'b',0);for(let i=0;i<P.length-1;i++){if(f){this.t(c,P[i],P[i+1],m);this.t(c,X(P[i+1]),X(P[i]),m);}else{this.t(c,P[i+1],P[i],m);this.t(c,X(P[i]),X(P[i+1]),m);}}}return this;}
  build(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('aM',new THREE.Float32BufferAttribute(this.m,1));g.computeVertexNormals();return g;}}
// 재질 번호 0 차체 1 유리 2 검은 부품 3 앞등 4 뒷등 5 네온 6 금속 7 경광등 8 네온색 도장
const st=(z,yb,wb,ym,wm,yt,wt,cr=.02)=>[[0,yb,z],[wb,yb,z],[wm,ym,z],[wt,yt,z],[0,yt+cr,z]],cb=(z,yb,wb,yt,wt)=>[[0,yb,z],[wb,yb,z],[wt,yt,z],[0,yt+.02,z]];
// 깃털 한 장: a에서 b까지 뻗은 납작한 마름모
function blade(g,a,b,w,m,s=[1,0,0],t=.4){const c=[0,1,2].map(i=>a[i]+(b[i]-a[i])*t);g.q(a,c.map((v,i)=>v+s[i]*w),b,c.map((v,i)=>v-s[i]*w),m);}
function birdGeo(k){const g=new Geo();
  if(k==='in'){g.box(.85,0,.1,1.8,.1,.22,9,1,.6).box(.85,.0,.225,1.75,.035,.035,5);g.q([0,.035,.1],[1.72,.035,.1],[1.72,.02,-.4],[0,.02,-.5],9);
    for(let i=0;i<7;i++){const x=.1+i*.26,L0=1.15+i*.05;blade(g,[x,.01-i*.002,-.15],[x+.12,-.03,-.2-L0],.165,i%2?8:9);blade(g,[x+.07,.016,-.2-L0*.62],[x+.118,-.02,-.2-L0*.99],.05,5);}for(let i=0;i<6;i++)blade(g,[.12+i*.29,.05,.02],[.2+i*.29,.035,-.62],.14,i%2?9:8);}
  else if(k==='out'){g.box(.6,0,.08,1.3,.08,.18,9,1,.6).box(.6,.0,.185,1.25,.03,.03,5);g.q([0,.03,.08],[1.22,.03,.08],[1.1,.02,-.36],[0,.02,-.4],9);
    for(let i=0;i<9;i++){const u=i/8,t=lerp(1.5,.16,u),L0=1.25+Math.sin(u*2.4)*.95,d=[Math.cos(t),0,-Math.sin(t)],s=[Math.sin(t),0,Math.cos(t)],a=[.06+u*1.15,.012-i*.004,-.04],e=q=>[a[0]+d[0]*L0*q,a[1]-.03*q,a[2]+d[2]*L0*q];blade(g,a,e(1),.15,i%2?9:8,s,.5);const p=e(.66),r=e(.985);p[1]+=.012;r[1]+=.012;blade(g,p,r,.045,5,s);}for(let i=0;i<4;i++)blade(g,[.1+i*.28,.045,.02],[.22+i*.3,.03,-.55],.13,i%2?8:9);}
  else if(k==='seg'){g.q([-.085,0,0],[.085,0,0],[.12,0,-1],[-.12,0,-1],9);g.box(0,.012,-.5,.03,.016,1,5);for(const s of[-1,1])blade(g,[s*.07,.004,-.25],[s*.27,-.01,-.95],.05,8,[1,0,0]);}
  else{blade(g,[0,0,.05],[0,0,-1.25],.36,9,[1,0,0],.55);blade(g,[0,.014,-.22],[0,.014,-1.05],.22,8,[1,0,0],.55);blade(g,[0,.026,-.42],[0,.026,-.92],.1,5,[1,0,0],.5);}
  return g.build();}
function carGeo(k){if(k==='skyfish')return superGeo('ingeo',2);const g=new Geo();
  if(k==='jebi'){ // 스포츠
    g.loft([st(-2.2,.42,.72,.62,.9,.9,.8),st(-1.3,.2,.92,.62,.99,.95,.86),st(0,.18,.93,.56,.95,.86,.84),st(1.25,.18,.92,.5,.99,.74,.84),st(2.05,.22,.86,.42,.93,.54,.74),st(2.32,.28,.7,.36,.8,.42,.62)],()=>0);
    g.loft([cb(-1.7,.92,.66,.96,.6),cb(-.75,.9,.76,1.2,.54),cb(.1,.85,.78,1.21,.53),cb(1.3,.7,.7,.75,.62)],(s,i)=>i===2&&s===1?0:s==='f'||s==='b'?2:1);
    g.box(0,1.06,-2.0,1.8,.05,.34,2).sb(.62,.98,-2.0,.05,.16,.2,2);g.box(0,.3,2.26,1.2,.1,.16,2).sb(.97,.3,0,.06,.09,2.1,5);g.box(0,.74,-2.215,1.5,.05,.05,4).sb(.55,.62,-2.2,.3,.04,.05,4);g.sb(.62,.45,2.2,.34,.035,.16,3).sb(.72,.385,2.12,.2,.03,.2,3);g.box(0,.24,-2.12,1.3,.16,.2,2);g.sb(.3,.8,1.1,.2,.03,.7,2);g.box(0,.42,-2.23,.5,.03,.03,5);
  }else if(k==='baekro'||k==='patrol'){ // 세단
    g.loft([st(-2.35,.42,.78,.66,.9,.94,.84),st(-1.5,.22,.92,.64,.97,1.0,.88),st(.2,.2,.93,.6,.96,.96,.88),st(1.4,.2,.93,.58,.97,.9,.84),st(2.2,.26,.88,.52,.93,.72,.8),st(2.4,.34,.8,.46,.86,.6,.72)],()=>0);
    g.loft([cb(-1.75,.98,.74,1.02,.68),cb(-1.0,.97,.8,1.42,.6),cb(.35,.94,.82,1.44,.6),cb(1.2,.9,.78,.94,.7)],(s,i)=>i===2&&s===1?0:s==='f'||s==='b'?2:1);
    g.sb(.58,1.18,-.3,.03,.44,.05,2);g.box(0,.68,2.36,1.5,.045,.1,3).sb(.68,.58,2.33,.24,.08,.1,3);g.box(0,.82,-2.37,1.6,.05,.05,4).sb(.7,.72,-2.34,.24,.12,.06,4);g.box(0,.42,2.36,1.3,.16,.12,2).box(0,.4,-2.3,1.4,.16,.14,2).sb(.96,.3,0,.04,.05,2.4,5).sb(1.0,1.0,.75,.16,.12,.12,2);
    if(k==='patrol'){g.box(0,1.52,-.3,1.16,.1,.26,2).sb(.34,1.58,-.3,.44,.11,.22,7).box(0,.5,2.5,1.3,.5,.1,6).sb(.5,.55,2.52,.08,.62,.14,6);g.sb(.975,.72,-.4,.02,.2,2.3,8).box(0,.97,1.6,1.1,.02,.7,8);}
  }else if(k==='jorak'){ // 소형
    g.loft([st(-1.6,.4,.7,.7,.82,1.05,.76),st(-1.0,.22,.82,.68,.88,1.06,.8),st(.5,.22,.82,.62,.88,.96,.8),st(1.3,.26,.8,.58,.86,.84,.72),st(1.62,.34,.7,.5,.76,.68,.62)],()=>0);
    g.loft([cb(-1.56,1.02,.72,1.08,.68),cb(-1.25,1.04,.75,1.52,.6),cb(.2,1.0,.76,1.56,.6),cb(.95,.92,.7,.98,.64)],(s,i)=>i===2&&s===1?0:s==='f'||s==='b'?2:1);
    g.sb(.5,.7,1.52,.26,.16,.12,3).sb(.62,.82,-1.6,.14,.36,.06,4).box(0,.42,1.6,.9,.12,.08,2).box(0,.42,-1.58,1.1,.14,.08,2).sb(.86,.32,0,.03,.05,1.5,5).sb(.56,1.3,-.5,.03,.46,.06,2).box(0,1.6,-.5,.7,.04,1.1,8);
  }else if(k==='geobuk'){ // 밴
    g.loft([st(-2.35,.34,.9,.8,.97,1.95,.86),st(-2.2,.24,.92,.8,1.0,2.06,.88),st(.9,.24,.92,.75,1.0,2.06,.88),st(1.25,.24,.92,.72,1.0,1.5,.92),st(2.05,.28,.9,.62,.96,1.02,.86),st(2.3,.36,.8,.56,.88,.86,.74)],()=>0);
    g.loft([cb(.86,1.42,.93,2.03,.83),cb(1.2,1.4,.94,1.98,.8),cb(2.0,1.0,.84,1.08,.76)],(s,i)=>s==='f'||s==='b'?2:1);
    g.sb(.99,1.25,-.8,.03,.5,2.3,8).sb(1.0,1.25,-.8,.02,.06,2.6,5).box(0,1.0,2.14,1.6,.05,.1,3).sb(.68,.78,2.24,.24,.16,.12,3).sb(.82,1.2,-2.36,.12,.7,.05,4).box(0,.46,2.3,1.4,.2,.1,2).box(0,.4,-2.36,1.7,.2,.1,2).box(0,2.13,-.6,1.4,.1,2.4,2).sb(.55,2.2,-.6,.06,.08,2.2,5).box(0,1.3,-2.365,.03,1.3,.02,2).sb(1.08,1.28,1.3,.16,.26,.1,2);
  }else if(k==='koppul'){ // 트럭
    g.box(0,.72,-1,2.0,.3,6.4,2);g.box(0,2.15,-1.5,2.4,2.6,5.4,0).box(0,3.47,-1.5,2.42,.06,5.42,5).sb(1.22,1.1,-1.5,.03,.08,5.2,5).sb(1.21,2.2,-1.5,.02,1.1,3.6,8);
    g.loft([st(1.3,.5,1.02,1.2,1.12,2.4,1.02),st(2.5,.5,1.02,1.2,1.12,2.5,.98),st(3.1,.5,1.0,1.2,1.1,1.5,1.05),st(3.25,.55,.95,1.1,1.02,1.4,1.0)],()=>0);g.loft([cb(1.5,1.5,1.1,2.3,1.03),cb(2.45,1.5,1.11,2.36,.99),cb(3.12,1.46,1.02,1.52,1.0)],()=>1);
    g.sb(.78,1.0,3.24,.3,.14,.08,3).box(0,1.28,3.26,1.8,.05,.06,3).sb(1.0,1.0,-4.22,.18,.4,.05,4).box(0,.6,3.2,2.1,.3,.2,6).sb(1.22,1.8,2.9,.18,.5,.12,2);
  }else if(k==='jamjari'){ // 나는 차: 둥근 눈 두 개와 네 날개
    g.loft([st(-2.6,.66,.08,.74,.14,.84,.09),st(-1.5,.5,.26,.7,.4,.92,.3),st(-.6,.32,.62,.62,.8,.98,.62),st(.8,.28,.74,.58,.9,.92,.72),st(1.7,.34,.62,.56,.76,.78,.58),st(2.15,.42,.4,.54,.5,.66,.38)],()=>0);
    g.loft([cb(-.85,.96,.52,1.02,.44),cb(-.15,.95,.62,1.5,.42),cb(.8,.9,.64,1.48,.42),cb(1.85,.74,.5,.8,.42)],(s,i)=>i===2&&s===1?0:s==='f'||s==='b'?2:1);
    for(const[z,x,w]of[[.75,1.3,1.1],[-1.0,1.15,.9]]){g.sb(x,.8,z,w,.06,.42,0).sb(x+w*.5,.72,z,.34,.2,.86,2).sb(x+w*.5,.6,z,.26,.05,.7,5).sb(x+w*.5,.835,z,.3,.03,.5,5);}
    g.sb(.34,.56,2.13,.24,.1,.08,3).box(0,.76,-2.62,.34,.1,.06,4).sb(.5,.66,-1.52,.2,.06,.05,4).sb(.6,.16,.1,.07,.07,2.3,6).sb(.55,.28,.8,.05,.26,.05,6).sb(.55,.28,-.6,.05,.26,.05,6).box(0,.3,.1,.9,.05,1.5,5).box(0,1.0,-1.7,.05,.34,.7,8);
  }else if(k==='jujak'){ // 주작 몸통: 가슴이 부풀고 목이 솟은 새
    g.loft([st(-1.2,1.02,.05,1.08,.1,1.15,.06),st(-.75,.86,.2,1.02,.32,1.22,.2),st(-.1,.7,.28,1.0,.5,1.32,.3),st(.5,.72,.28,1.04,.48,1.36,.28),st(.92,.92,.2,1.2,.34,1.5,.2),st(1.16,1.2,.13,1.42,.22,1.68,.14),st(1.3,1.5,.1,1.68,.155,1.88,.11),st(1.42,1.78,.09,1.92,.14,2.08,.1)],()=>9);
    g.loft([st(1.3,1.86,.07,1.99,.13,2.12,.08),st(1.52,1.85,.1,2.0,.17,2.18,.1),st(1.74,1.88,.08,1.99,.125,2.11,.08),st(1.88,1.92,.05,1.98,.075,2.05,.05)],()=>9);
    g.loft([st(1.84,1.9,.05,1.97,.075,2.05,.05),st(2.08,1.88,.03,1.94,.05,2.0,.03),st(2.26,1.81,.008,1.85,.014,1.89,.008)],()=>8);
    g.sb(.148,2.03,1.64,.03,.06,.1,3).sb(.12,2.1,1.6,.05,.02,.26,8);
    for(const[x,h,z,m]of[[0,.62,.55,9],[.07,.5,.72,5],[-.07,.5,.72,5],[.13,.34,.9,9],[-.13,.34,.9,9]])blade(g,[x*.6,2.1,1.55],[x*2.6,2.1+h,1.5-z],.075,m,[0,.75,.66]);
    g.sb(.5,1.02,.15,.025,.035,1.0,5).sb(.36,1.24,.72,.03,.03,.34,5);for(let i=0;i<4;i++)g.box(0,.82+i*.17,.80+i*.13-(i===0?.12:0),.3-i*.05,.03,.05,5);
    g.box(0,1.37,-.02,.5,.08,.8,2).box(0,1.44,-.4,.46,.13,.1,8).box(0,1.44,.34,.3,.1,.08,8).sb(.3,1.2,-.02,.05,.4,.1,2);
    g.sb(.2,.48,.02,.075,.56,.08,8).sb(.2,.19,.1,.09,.09,.2,8);for(const q of[-.08,0,.08])g.sb(.2+q,.05,.24,.045,.07,.3,8);g.sb(.2,.05,-.08,.045,.07,.16,8);
  }else if(k==='gaori'){ // 나는 차: 납작하고 넓은 고속형
    g.loft([st(-2.3,.42,.3,.5,.52,.6,.3),st(-1.4,.34,.8,.46,1.75,.64,.62),st(-.4,.3,.95,.44,2.1,.78,.74),st(.7,.3,.85,.44,1.6,.76,.66),st(1.7,.34,.62,.46,.92,.64,.52),st(2.45,.4,.42,.47,.52,.54,.38)],()=>0);
    g.loft([cb(-1.2,.68,.5,.72,.42),cb(-.3,.78,.6,1.12,.38),cb(.6,.76,.58,1.08,.38),cb(1.7,.62,.44,.66,.36)],(s,i)=>i===2&&s===1?0:s==='f'||s==='b'?2:1);
    g.box(0,.52,-3.1,.09,.09,1.7,2).box(0,.52,-3.98,.16,.16,.1,4).sb(.42,.47,2.62,.14,.08,.5,0).sb(1.35,.5,-1.52,.7,.06,.08,4).sb(.3,.47,2.47,.22,.05,.05,3).sb(1.66,.47,.62,.1,.05,.7,5).sb(1.92,.46,-.6,.12,.05,.9,5).box(0,.27,-.3,1.3,.05,2.6,5).sb(.9,.28,-.5,.5,.12,1.2,2).sb(.9,.8,-1.3,.05,.34,.6,8);
  }else if(k==='bangah'){ // 바이크
    g.loft([st(-.95,.72,.04,.8,.1,.88,.06),st(-.5,.5,.12,.68,.17,.86,.12),st(.1,.34,.16,.62,.2,.98,.14),st(.55,.45,.12,.72,.18,1.02,.12),st(.95,.72,.05,.8,.1,.9,.05)],()=>0);
    g.box(0,.9,-.42,.24,.09,.75,2).box(0,1.06,.52,.62,.05,.06,2).box(0,1.12,.62,.24,.2,.05,1).box(0,.85,.98,.16,.09,.06,3).box(0,.8,-1.0,.22,.05,.06,4).sb(.17,.5,.05,.03,.05,.8,5).sb(.13,.42,-.1,.12,.3,.5,2).sb(.09,.55,.78,.04,.7,.07,6).sb(.1,.42,-.62,.04,.1,.7,6);}
  return g.build();}
const VSPEC={
  jebi:{n:'제비',l:2.3,w:.95,acc:23,v:66,grip:7.4,hp:100,m:1.1,wh:[[.84,1.35],[.84,-1.35]],r:.35,st:.62},
  baekro:{n:'백로',l:2.4,w:.95,acc:16,v:52,grip:7,hp:120,m:1.4,wh:[[.84,1.45],[.84,-1.45]],r:.35,st:.58},
  patrol:{n:'야경차',l:2.5,w:.95,acc:19,v:57,grip:7.6,hp:160,m:1.6,wh:[[.84,1.45],[.84,-1.45]],r:.35,st:.6},
  jorak:{n:'조약돌',l:1.65,w:.85,acc:14,v:42,grip:7.6,hp:80,m:.9,wh:[[.74,1.05],[.74,-1.05]],r:.31,st:.68},
  geobuk:{n:'거북',l:2.35,w:.98,acc:15,v:47,grip:6.6,hp:150,m:1.8,wh:[[.86,1.4],[.86,-1.4]],r:.37,st:.58},
  koppul:{n:'코뿔소',l:3.8,w:1.2,acc:10,v:35,grip:6,hp:320,m:4,wh:[[1.0,2.3],[1.0,-1.6],[1.0,-3.0]],r:.5,st:.5,cy:-.5},
  jamjari:{n:'잠자리',l:2.35,w:1.15,acc:19,v:50,grip:7,hp:120,m:1.1,wh:[],r:.35,st:.6,fly:1},
  jujak:{n:'주작',l:1.75,w:.85,acc:30,v:80,grip:7,hp:260,m:1.2,wh:[],r:.35,st:.6,fly:1,mount:1},
  gaori:{n:'가오리',l:2.5,w:1.5,acc:28,v:76,grip:7,hp:160,m:1.3,wh:[],r:.35,st:.6,fly:1},
  bangah:{n:'방아깨비',l:1.15,w:.4,acc:26,v:62,grip:9,hp:70,m:.35,wh:[[0,.86],[0,-.8]],r:.36,st:.7,bike:1}};
const VEH_VS=/*glsl*/`attribute float aM;attribute vec3 aP,aN;attribute vec4 aS;flat varying float vM;flat varying vec3 vP,vNe;varying vec3 vN,vW,vL;flat varying vec4 vS;
void main(){vec3 p=position;float dm=aS.z;if(dm>.15){vec3 q=floor(p*2.6);p+=(vec3(h21(q.xy+q.z),h21(q.yz+3.),h21(q.zx+7.))-.5)*.22*(dm-.15);}vec4 w=instanceMatrix*vec4(p,1.);vM=aM;vP=aP;vNe=aN;vS=aS;vL=position;vW=w.xyz;vN=mat3(instanceMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`;
const vehMat=mkMat(VEH_VS,/*glsl*/`uniform samplerCube uEnv;flat varying float vM;flat varying vec3 vP,vNe;varying vec3 vN,vW,vL;flat varying vec4 vS;
void main(){vec3 n=normalize(vN),v=normalize(vW-uCam);float nv=clamp(-dot(n,v),0.,1.);vec3 r=reflect(v,n);float pw=power(vW.xz);int m=int(vM+.5);vec3 c,e=vec3(0.);float F=pow(1.-nv,5.);
 vec3 en=textureLod(uEnv,r,1.2).rgb;float dm=vS.z;
 if(m==0||m==8){vec3 a=m==8?vNe*.55+.05:vP;float dirt=smoothstep(.75,.2,vL.y)*.35+dm*.6*step(.45,vn(vL.zy*5.));a*=1.-dirt;float dr=uRain*step(.86,vn(vL.xz*38.))*.25;c=shade(a*.8,n,vW,.25)+en*(mix(vec3(.10),a,.35)*.55+F*.8+dr*.3)*(1.-dirt*.7);}
 else if(m==1){c=vec3(.004)+en*(.16+F*.9)+vNe*.02*pw;}
 else if(m==2)c=shade(vec3(.022),n,vW,.15)+en*(.02+F*.12);
 else if(m==6)c=shade(vec3(.25),n,vW,0.)+en*.5;
 else if(m==3){c=vec3(.2);e=vec3(1.,.93,.82)*6.5*vS.y;}
 else if(m==4){c=vec3(.10,.0,.0);e=vec3(1.,.05,.03)*(1.5*vS.y+6.*vS.x);}
 else if(m==5){c=vec3(.02);e=vNe*2.6*vS.y;}
 else if(m==9){c=shade(vP,n,vW,.6);e=mix(vP,vNe,.12)*(.30+.22*F)*(.88+.12*sin(uTime*5.+vL.z*3.));}
 else {c=vec3(.08);float b=step(.5,fract(uTime*2.6+(vL.x>0.?.5:0.)));e=mix(vec3(.25,1.,.75),vec3(1.),step(.5,fract(uTime*7.)))*9.*b*vS.w*vS.y;}
 if(uDay>.5)e*=m==3?.16:m==4?mix(.25,1.,vS.x):m==5?.38:m==7?1.:.55;
 gl_FragColor=vec4(applyFog(c+e,vW),1.);}`,{side:THREE.DoubleSide});
class VBatch{constructor(geo,cap,mt=vehMat){this.cap=cap;this.n=0;const m=this.m=new THREE.InstancedMesh(geo,mt,cap);this.at={};for(const[k,s]of[['aP',3],['aN',3],['aS',4]]){this.at[k]=new THREE.InstancedBufferAttribute(new Float32Array(cap*s),s);geo.setAttribute(k,this.at[k]);}m.frustumCulled=false;m.count=0;scene.add(m);}
  push(M,p,n,a,b,c,d){const i=this.n;if(i>=this.cap)return;M.toArray(this.m.instanceMatrix.array,i*16);this.at.aP.array.set([p.r,p.g,p.b],i*3);this.at.aN.array.set([n.r,n.g,n.b],i*3);this.at.aS.array.set([a,b,c,d],i*4);this.n++;}
  flush(){const m=this.m;m.count=this.n;m.visible=this.n>0;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.instanceMatrix.needsUpdate=true;for(const k in this.at)this.at[k].needsUpdate=true;this.n=0;}}
const VB=[],VBK={};
function buildVehicles(){for(const k in VSPEC){if(VSPEC[k].sup)continue;VBK[k]=new VBatch(carGeo(k),34);VB.push(VBK[k]);}
  const g=new Geo(),n=14;for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,P=(r,q,x)=>[x,Math.sin(q)*r,Math.cos(q)*r];const o=(x0,x1,r0,r1,m)=>g.q(P(r0,a,x0),P(r1,a,x1),P(r1,b,x1),P(r0,b,x0),m);
    o(-.34,.34,1,1,2);for(const s of[-1,1]){const f=(r0,r1,x0,x1,m)=>s>0?g.q(P(r0,a,x0),P(r1,a,x1),P(r1,b,x1),P(r0,b,x0),m):g.q(P(r0,b,-x0),P(r1,b,-x1),P(r1,a,-x1),P(r0,a,-x0),m);f(1,.74,.34,.36,2);f(.74,.66,.36,.35,5);f(.66,.1,.35,.3,i%2?6:2);f(.1,0,.3,.3,6);}}
  VBK.wheel=new VBatch(g.build(),260);VB.push(VBK.wheel);for(const[k,q]of[['in',6],['out',6],['seg',50],['eye',16]]){VBK['b_'+k]=new VBatch(birdGeo(k),q);VB.push(VBK['b_'+k]);}}
const PAINT=['#c9c6c0','#23252d','#7a2430','#2f5c66','#b0642e','#4a4f78','#8a8f6a','#5c3a5e','#d8b23c','#3d6b4f'];
// 주작: 날갯짓, 접기, 꼬리 물결
const _bM=new M4();
function drawBird(c){const dt=G.dt||0,t=G.t,P=col(c.paint),N=col(c.neon),air=!c.onG||c.mode==='come',sp=hyp(c.vx,c.vz),up=c.lift||0;c.fold=damp(c.fold??(air?0:1),air?0:1,6,dt);
  c.fa=damp(c.fa??.3,air?clamp(.2+(up>0?.42:0)+(c.boost?.22:0)+(c.mode==='come'?.3:0)+(sp<9&&up>=0?.26:0)-(up<0?.13:0),.05,.72):.03,3.5,dt);const o=c.fp||0;c.fp=o+dt*(4.6+c.fa*8);if(air&&Math.floor((o-1.6)/TAU)!==Math.floor((c.fp-1.6)/TAU)&&c.fa>.12)SFX.flap(att(c.x,c.z)*(.4+c.fa));
  const s=Math.sin(c.fp),s2=Math.sin(c.fp-1.0),f=c.fold,bob=-s*.2*c.fa+(air?0:Math.sin(t*1.7)*.012);mat(c.x,c.y+bob,c.z,1,1,1,c.yaw,-c.pitch,c.roll,_bM);const br=c.brakeL?1:0;VBK.jujak.push(_bM,P,N,0,1,0,0);
  T(_bM,0,.84,.0,_a);c.seat=[_a.elements[12],_a.elements[13],_a.elements[14]];
  for(const q of[1,-1]){T(_bM,q*.38,1.2,.36,_a);_a.multiply(_sc.makeScale(q,1,1));RY(_a,1.32*f+(1-f)*(.06+clamp(sp/80)*.28));RZ(_a,(1-f)*(s*c.fa+.12)-f*.22);const k=1-.34*f;VBK.b_in.push(SC(_a,k,k,k,_b),P,N,0,1,0,0);T(_a,1.68*k,0,0,_c);RY(_c,.16*f+(1-f)*(.1+clamp(sp/80)*.42));RZ(_c,(1-f)*(s2*c.fa*1.15-.06)-f*.06);VBK.b_out.push(SC(_c,k,k,k,_d),P,N,0,1,0,0);
    if(air&&rnd()<.25+c.fa*.5){T(_c,2.6*k,0,-.5,_d);const e=_d.elements;part(e[12],e[13],e[14],c.vx*.3+rnd(-.5,.5),rnd(-.4,.6),c.vz*.3+rnd(-.5,.5),col(rnd()<.6?'#ff7a2a':'#ffcf6a'),.13,rnd(.5,1),{k:5,g:-1});}}
  for(let i=-2;i<=2;i++){T(_bM,i*.055,1.08,-1.05,_a);RY(_a,-i*(.13+.05*Math.sin(t*1.3))+(c.yr||0)*.12);const n=i%2?2:3,droop=air?-.03+c.pitch*.4:-.2-.02*abs(i);RX(_a,droop+Math.sin(t*2.2+i)*.03);for(let j=0;j<n;j++){VBK.b_seg.push(SC(_a,1-j*.08,1,1,_b),P,N,0,1,0,0);T(_a,0,0,-.98,_a);RX(_a,(air?Math.sin(t*3.1-j*1.1+i*.8)*.12:.05)+(air?0:.045));RY(_a,Math.sin(t*2.1-j*.9+i)*.07+(c.yr||0)*.1);}VBK.b_eye.push(_a,P,N,0,1,0,0);
    if(air&&sp>14&&rnd()<.4){const e=_a.elements;part(e[12],e[13],e[14],rnd(-.6,.6),rnd(-.3,.7),rnd(-.6,.6),col('#ff8a3a'),.2,rnd(.5,1.1),{k:4.5,g:-.8});}}
  const gh=c.gy??0;if(c.y<gh+9&&gh>-1){const k=1-clamp((c.y-gh)/9);DB.shd.push(tmat(c.x,gh+.03,c.z,air?5.5:2.2,1,3.6,c.yaw),col('#000'),.7*k);if(!DAY)DB.dec.push(tmat(c.x,gh+.06,c.z,8,1,8),col('#ff8a3a'),.55*k,0);}}
function drawCar(c){
  if(c.rm)return;if(c.sp.mount){drawBird(c);return;}
  const s=c.sp,bk=s.bike;mat(c.x,c.y,c.z,1,1,1,c.yaw,-c.pitch,c.roll,_B);const on=c.emp>0||c.hp<=0?0:1,ne=col(c.neon);
  if(s.sup)drawSuper(c);else{T(_B,0,(c.sus||0),0,_a);VBK[c.model].push(_a,col(c.hp<=0?'#1a1718':c.paint),ne,c.brakeL?1:0,on,1-clamp(c.hp/c.maxHp),c.siren?1:0);
  for(const[x,z]of s.wh)for(const q of x?[-1,1]:[0]){T(_B,x*q,s.r,z,_b);if(z>0)RY(_b,(c.steer||0)*s.st*.8);RX(_b,c.wr||0);const w=s.r*(bk?.62:.78);VBK.wheel.push(SC(_b,w,s.r,s.r,_c),col('#111'),ne,0,on,0,0);}}
  if(c.hp>0){const gh=c.gy??0;if(c.y<gh+3)DB.shd.push(tmat(c.x,gh+.03,c.z,s.w*2.7,1,s.l*2.35,c.yaw),col('#000'),DAY?.5:.85);
    if(on&&c.y<gh+6&&!DAY){DB.dec.push(tmat(c.x,gh+.05,c.z,s.w*4,1,s.l*2.9,c.yaw),ne,.5,0);const f=s.l+4.6;DB.dec.push(tmat(c.x+Math.sin(c.yaw)*f,gh+.06,c.z+Math.cos(c.yaw)*f,s.w*3.4,1,-9.5,c.yaw),col('#fff0d8'),.42,1);
      DB.dec.push(tmat(c.x-Math.sin(c.yaw)*(s.l+.9),gh+.06,c.z-Math.cos(c.yaw)*(s.l+.9),s.w*2.6,1,2.6,c.yaw),col('#ff2a1a'),c.brakeL?.9:.3,0);}}
  if(c.driver&&c!==pl.car){if(bk){drawHuman({x:c.x,y:c.y-.02,z:c.z-0,yaw:c.yaw},{ride:2},c.look);}}
}
