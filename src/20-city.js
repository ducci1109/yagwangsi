// ───────────────────────── 2. 도시 만들기 (데이터) ─────────────────────────
const newCity=()=>({b:[],box:[],cyl:[],lan:[],sign:[],scr:[],cone:[],glow:[],solids:[],cells:Array.from({length:(NL+2)**2},()=>[]),trees:[],ramps:[],lights:[],
  garages:[],homes:[],pads:[],fly:[],clinics:[],booths:[],races:[],shards:[],tower:{x:0,z:0},parks:[],wed:[],pri:[],dome:[],mills:[],gates:[],big:[],hip:[],boats:[],show:[],tents:[]});
let city=newCity();
const cellI=v=>clamp(Math.floor((v+HALF)/PIT)+1,0,NL+1)|0;
function solid(x0,x1,z0,z1,h,y0=0){const s={x0,x1,z0,z1,h,y0};city.solids.push(s);for(let i=cellI(x0-2);i<=cellI(x1+2);i++)for(let j=cellI(z0-2);j<=cellI(z1+2);j++)city.cells[j*(NL+2)+i].push(s);return s;}
const box=(x,y,z,sx,sy,sz,c,em=0,fl=0,ry=0,rx=0,rz=0)=>city.box.push([x,y,z,sx,sy,sz,c,em,fl,ry,rx,rz]); // y는 바닥
const cyl=(x,y,z,r,h,c,em=0,r2)=>city.cyl.push([x,y,z,r,h,c,em]);
const glow=(x,z,r,c,i=.5)=>city.glow.push([x,z,r,c,i]);

// 간판 글자 (전부 이 게임을 위해 지은 가게 이름)
const HS1=['달빛분식','심야약국','야광노래방','번개전당포','안개여관','고철다방','우주세탁소','밤샘의원','은하수리점','통통라면','구름이발관','소금커피','별난국수','전파상회','참새오락실','부엉이책방','정비소','개조소','백야전력','차고','윤슬시 가는 길','24시간','향나루 가는 길','등대식당'];
const VS1=['국수','약국','노래','전당포','여관','다방','세탁','의원','수리','라면','이발','커피','책방','오락','충전소','사주','만물상','술집','빙수','꽃집','시계','안경','열쇠','사진','목욕탕','철물','만두','당구','미싱','전구','떡집','우산'];
const vUV=i=>[(i%16)/16,(768+(i/16|0)*512)/2048,1/16,512/2048], hUV=i=>[(i%4)/4,(i/4|0)*128/2048,1/4,128/2048], iUV=i=>[i/8,1792/2048,1/8,256/2048];
const HMAP=i=>({16:0,17:5,19:9,20:1,22:2}[i]??i); // 정비소·개조소·차고 간판은 진짜 그 가게에만
async function drawAtlas(HS,VS,IC){
  const c=cvs(2048,2048),g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,2048,2048);
  const F='"Do Hyeon","Noto Serif TC","Noto Serif CJK TC","Noto Sans CJK KR","PingFang TC","Apple SD Gothic Neo",sans-serif';
  try{await Promise.race([Promise.all([document.fonts.load('80px "Do Hyeon"',HS.join('')+VS.join('')),IC?document.fonts.load('900 80px "Noto Serif TC"',(HS.join('')+VS.join('')).replace(/[^一-鿿]/g,'')):0]),new Promise(r=>setTimeout(r,3500))]);}catch(e){}
  g.globalCompositeOperation='lighter';g.textAlign='center';g.textBaseline='middle';
  const txt=(s,x,y,sz,w)=>{g.font=`400 ${sz}px ${F}`;g.save();g.shadowBlur=26;g.shadowColor='#00f';g.fillStyle='#00f';g.fillText(s,x,y,w);g.restore();g.fillStyle='#f00';g.fillText(s,x,y,w);};
  HS.forEach((s,i)=>{const x=(i%4)*512,y=(i/4|0)*128;g.save();g.beginPath();g.rect(x,y,512,128);g.clip();txt(s,x+256,y+66,s.length>5?78:92,450);
    g.strokeStyle='#0f0';g.lineWidth=6;if(i%3===0)g.strokeRect(x+12,y+12,488,104);else if(i%3===1){g.fillStyle='#0f0';g.fillRect(x+20,y+114,472,6);}else{g.beginPath();g.arc(x+22,y+64,8,0,TAU);g.arc(x+490,y+64,8,0,TAU);g.fillStyle='#0f0';g.fill();}g.restore();});
  VS.forEach((s,i)=>{const x=(i%16)*128,y=768+(i/16|0)*512,n=s.length,st=n>2?146:190;g.save();g.beginPath();g.rect(x,y,128,512);g.clip();
    [...s].forEach((ch,k)=>txt(ch,x+64,y+256+(k-(n-1)/2)*st,104,112));g.strokeStyle='#0f0';g.lineWidth=6;if(i%2)g.strokeRect(x+7,y+7,114,498);else{g.fillStyle='#0f0';g.fillRect(x+16,y+14,96,7);g.fillRect(x+16,y+490,96,7);}g.restore();});
  // 그림 간판 8개: 그릇, 나방, 눈, 번개, 컵, 물고기, 달, 등불
  const ic=IC?IC(g):[()=>{g.beginPath();g.arc(0,0,70,0,PI);g.closePath();g.stroke();g.moveTo(-90,0);g.lineTo(90,0);for(const k of[-30,0,30]){g.moveTo(k,-20);g.quadraticCurveTo(k+18,-45,k,-70);}g.stroke();},
    ()=>{for(const s of[-1,1]){g.beginPath();g.moveTo(0,-10);g.quadraticCurveTo(s*90,-90,s*88,-10);g.quadraticCurveTo(s*60,20,0,10);g.quadraticCurveTo(s*60,40,s*46,76);g.quadraticCurveTo(s*10,60,0,20);g.stroke();}g.beginPath();g.moveTo(0,-30);g.lineTo(0,60);g.stroke();},
    ()=>{g.beginPath();g.moveTo(-90,0);g.quadraticCurveTo(0,-80,90,0);g.quadraticCurveTo(0,80,-90,0);g.stroke();g.beginPath();g.arc(0,0,26,0,TAU);g.stroke();},
    ()=>{g.beginPath();g.moveTo(20,-90);g.lineTo(-44,14);g.lineTo(0,14);g.lineTo(-20,90);g.lineTo(46,-18);g.lineTo(2,-18);g.closePath();g.stroke();},
    ()=>{g.strokeRect(-54,-40,90,100);g.beginPath();g.arc(40,6,30,-1.4,1.4);g.stroke();},
    ()=>{g.beginPath();g.moveTo(-84,0);g.quadraticCurveTo(0,-80,56,0);g.quadraticCurveTo(0,80,-84,0);g.moveTo(56,0);g.lineTo(92,-36);g.lineTo(92,36);g.closePath();g.stroke();g.beginPath();g.arc(-44,-8,7,0,TAU);g.stroke();},
    ()=>{g.beginPath();g.arc(0,0,78,.6,TAU-1.0);g.quadraticCurveTo(-20,0,64,44);g.stroke();},
    ()=>{g.beginPath();g.ellipse(0,0,56,70,0,0,TAU);g.ellipse(0,0,24,70,0,0,TAU);g.stroke();g.strokeRect(-26,-88,52,14);g.strokeRect(-26,74,52,14);}];
  ic.forEach((f,i)=>{for(const [s,b,w] of[['#00f',30,16],['#f00',0,12]]){g.save();g.translate(i*256+128,1920);g.strokeStyle=s;g.shadowColor=s;g.shadowBlur=b;g.lineWidth=w;g.lineCap=g.lineJoin='round';f();g.restore();}});
  const t=new THREE.CanvasTexture(c);t.flipY=false;t.anisotropy=8;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;return t;
}

const FACE4=[[0,1],[1,0],[0,-1],[-1,0]];
function genCity(){
  const r=RNG(20261222);
  // 간판: n 방향을 보는 평면
  const sign=(x,y,z,w,h,ry,uv,c1,c2,back=true,bright=1)=>{city.sign.push({x,y,z,w,h,ry,uv,c1,c2,f:r()<.12?r():0,b:bright});if(back)box(x-Math.sin(ry)*.13,y-h/2,z-Math.cos(ry)*.13,w+.16,h+.16,.16,'#191520',0,0,ry);};
  const blade=(x,y,z,w,h,ry,uv,c1,c2)=>{ // 벽에서 튀어나온 세로 간판(양면)
    box(x,y-h/2,z,w+.14,h+.14,.18,'#191520',0,0,ry);const s=Math.sin(ry)*.11,c=Math.cos(ry)*.11,f=r()<.12?r():0;
    city.sign.push({x:x+s,y,z:z+c,w,h,ry,uv,c1,c2,f,b:1},{x:x-s,y,z:z-c,w,h,ry:ry+PI,uv,c1,c2,f,b:1});};
  const screen=(x,y,z,w,h,ry,ty,c1,c2)=>{city.scr.push({x,y,z,w,h,ry,ty,c1,c2,s:r()});box(x-Math.sin(ry)*.25,y-h/2-.2,z-Math.cos(ry)*.25,w+.5,h+.4,.4,'#17151d',0,0,ry);glow(x+Math.sin(ry)*9,z+Math.cos(ry)*9,20,c1,.42);};
  // 건물 한 덩어리
  const bld=(x,z,w,d,h,o={})=>{const b={x,z,w,d,y0:o.y0||0,h,style:o.style||0,lit:o.lit??.45,shop:o.shop||0,wall:o.wall,neon:o.neon,seed:r()*97};city.b.push(b);if(!o.ghost)solid(x-w/2,x+w/2,z-d/2,z+d/2,(o.y0||0)+h,o.y0||0);return b;};
  const roof=(b,D)=>{const t=b.y0+b.h;for(let k=r.i(1,3);k--;){const s=r.r(1.2,2.6);box(b.x+r.r(-.3,.3)*b.w,t,b.z+r.r(-.3,.3)*b.d,s,r.r(1,2),s*r.r(.7,1.4),'#4a4750');}
    if(r.c(.35)){const h=r.r(4,11),ax=b.x+r.r(-.3,.3)*b.w,az=b.z+r.r(-.3,.3)*b.d;box(ax,t,az,.14,h,.14,'#55525c');box(ax,t+h,az,.32,.32,.32,'#ff3322',7,0);}
    if(b.w>9&&r.c(.3)){const c=r.p(D.neon);for(const s of[-1,1]){box(b.x,t,b.z+s*b.d/2,b.w,.16,.16,c,3.4);box(b.x+s*b.w/2,t,b.z,.16,.16,b.d,c,3.4);}}};
  // 네 면 중 길을 보는 면에 간판 달기
  const FACE=[[0,1],[1,0],[0,-1],[-1,0]];
  const faces=(b,lot,D,dens)=>{for(const [nx,nz] of FACE){const px=b.x+nx*b.w/2,pz=b.z+nz*b.d/2;
      const st=nx?(nx>0?lot.x1-px:px-lot.x0)<1.2:(nz>0?lot.z1-pz:pz-lot.z0)<1.2;if(!st&&!r.c(dens*.35))continue;
      const W=nx?b.d:b.w,ry=Math.atan2(nx,nz),tx=nz,tz=-nx,c1=r.p(D.neon),c2=r.p(D.neon);
      if(r.c(dens)){const w=Math.min(W*.8,r.r(4.5,8)),o=r.r(-.5,.5)*(W-w);sign(px+nx*.3+tx*o,5.5,pz+nz*.3+tz*o,w,w/4,ry,hUV(HMAP(r.i(0,23))),c1,c2);glow(px+nx*3,pz+nz*3,11,c1,.5);}
      for(let k=0;k<2;k++)if(b.h>11&&r.c(dens*.75)){const h=Math.min(b.h-7,r.r(4,9)),w=h/4,o=(k?1:-1)*(W/2-.5),y=r.r(7.5+h/2,Math.max(7.6+h/2,Math.min(b.h*.8,24)-h/2)),c=r.p(D.neon);
        blade(px+nx*(w/2+.35)+tx*o,y,pz+nz*(w/2+.35)+tz*o,w,h,nx?0:PI/2,vUV(r.i(0,31)),c,r.p(D.neon));glow(px+nx*4,pz+nz*4,10,c,.34);}
      if(r.c(dens*.22)&&b.h>9){const s=r.r(2.6,4.2);sign(px+nx*.3,Math.min(b.h-s*.6,r.r(9,16)),pz+nz*.3,s,s,ry,iUV(r.i(0,7)),c2,c1);}
      if(st&&r.c(.5)){box(px+nx*.7,3.1,pz+nz*.7,nx?1.5:W*.7,.12,nx?W*.7:1.5,r.p(['#5a2a2e','#2d4a48','#6b5433','#3a3550']),0,0,0,nx?0:-.16*nz,nx?-.16*nx*-1:0);}
      if(st&&r.c(.45)){const o=r.r(-.4,.4)*W,vx=px+nx*.5+tx*o,vz=pz+nz*.5+tz*o;box(vx,0,vz,nx?.8:1.1,1.95,nx?1.1:.8,'#34323c');box(vx+nx*.42,.5,vz+nz*.42,nx?.04:.95,1.3,nx?.95:.04,c2,2.6,r());glow(vx+nx*2,vz+nz*2,5,c2,.4);}
    }};
  const SP={'6,5':'tower','2,3':'garage','9,2':'garage','3,9':'garage','8,8':'garage','2,8':'clinic','8,3':'clinic','4,4':'clinic','9,9':'clinic','1,1':'park','4,2':'park','10,4':'park','1,10':'park','4,7':'park','7,10':'yard','10,10':'yard','10,8':'yard'};
  for(let bj=0;bj<12;bj++)for(let bi=0;bi<12;bi++){
    const di=distB(bi,bj),D=DIST[di],sp=SP[bi+','+bj],lot={x0:L(bi)+hw(bi)+5,x1:L(bi+1)-hw(bi+1)-5,z0:L(bj)+hw(bj)+5,z1:L(bj+1)-hw(bj+1)-5};
    const W=lot.x1-lot.x0,H=lot.z1-lot.z0,cx=(lot.x0+lot.x1)/2,cz=(lot.z0+lot.z1)/2;
    let hole=null;
    if(sp==='garage'||sp==='clinic'){hole={x0:cx-12,x1:cx+12,z0:lot.z1-21,z1:lot.z1+2};
      const gz=lot.z1-10,c=sp==='garage'?'#8fb8ff':'#ffd36b';
      if(sp==='garage'){box(cx,0,lot.z1-19.5,22,6.4,2.6,'#5a5560');solid(cx-11,cx+11,lot.z1-20.8,lot.z1-18.2,6.4);box(cx,5.4,gz-1,20,.5,16,'#3c3944');
        for(const s of[-1,1]){box(cx+s*9.6,0,lot.z1-3,.6,5.4,.6,'#6a6570');box(cx+s*9.6,5.3,gz-1,.2,.2,16,c,4);box(cx+s*4,5.25,gz-1,.3,.12,13,'#eaf4ff',3.5);solid(cx+s*9.6-.3,cx+s*9.6+.3,lot.z1-3.3,lot.z1-2.7,5.4);}
        sign(cx,7.3,lot.z1-2.7,13,3.25,0,hUV(16),c,'#ff8a3c');for(let k=0;k<3;k++)box(cx-8+k*2.2,0,lot.z1-17.6,1.6,1.1,.9,['#a33b2a','#2c5d66','#7a6a3a'][k]);
        glow(cx,gz,17,c,.8);city.garages.push({x:cx,z:gz});}
      else{bld(cx,lot.z1-15,18,11,7.5,{style:4,lit:.8,wall:'#6b6470',neon:c});box(cx,0,lot.z1-9.4,3,2.7,.2,'#fff1df',2.4);sign(cx,5,lot.z1-9.1,11,2.75,0,hUV(17),c,'#ff5fa8');
        for(const s of[-1,1]){box(cx+s*7.5,0,lot.z1-9.2,.2,7.5,.2,c,4.5);box(cx+s*6,0,lot.z1-3,1.6,.6,1.6,'#4b4650');city.trees.push([cx+s*6,.6,lot.z1-3,.7,'#4f8a6a']);}
        glow(cx,lot.z1-6,14,c,.8);city.clinics.push({x:cx,z:lot.z1-5});}}
    const ok=(x,z,w,d)=>!hole||x+w/2<hole.x0||x-w/2>hole.x1||z+d/2<hole.z0||z-d/2>hole.z1;
    if(sp==='tower'){ // 백야타워
      city.tower={x:cx,z:cz+16};const tz=cz-9;const w0='#dfe7ef',n0='#ffffff';
      bld(cx,tz,34,30,14,{style:4,lit:.95,wall:w0,neon:n0});bld(cx,tz,24,22,120,{y0:14,style:4,lit:.8,wall:w0,neon:n0});bld(cx,tz,18,17,90,{y0:134,style:4,lit:.85,wall:w0,neon:n0});bld(cx,tz,11,11,60,{y0:224,style:4,lit:.95,wall:w0,neon:n0});
      box(cx,284,tz,1.2,46,1.2,'#eaf4ff',5);for(const[y,w,d]of[[14,34.4,30.4],[134,24.4,22.4],[224,18.4,17.4],[284,11.4,11.4]]){for(const s of[-1,1]){box(cx,y,tz+s*d/2,w,.5,.5,'#dcebff',3);box(cx+s*w/2,y,tz,.5,.5,d,'#dcebff',3);}}
      for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])box(cx+a*12.1,14,tz+b*11.1,.35,120,.35,'#dcebff',2.4);
      sign(cx,11,tz+15.4,20,5,0,hUV(18),'#dcebff','#7fb8ff',false,.8);screen(cx,60,tz+11.4,16,30,0,2,'#eaf4ff','#7fb8ff');screen(cx-12.4,80,tz,14,26,-PI/2,2,'#eaf4ff','#7fb8ff');screen(cx+12.4,80,tz,14,26,PI/2,2,'#eaf4ff','#7fb8ff');
      for(let k=0;k<6;k++){const a=k/6*TAU,x=cx+Math.cos(a)*21,z=cz+16+Math.sin(a)*9;box(x,0,z,1.4,.9,1.4,'#c9d2da');box(x,.9,z,1.0,.12,1.0,'#fff',5);solid(x-.7,x+.7,z-.7,z+.7,.9);}
      glow(cx,cz+16,40,'#cfe0f5',.55);continue;}
    if(sp==='park'){city.parks.push({x:cx,z:cz});for(let k=0;k<26;k++){const x=r.r(lot.x0+2,lot.x1-2),z=r.r(lot.z0+2,lot.z1-2);if(hyp(x-cx,z-cz)<9)continue;city.trees.push([x,0,z,r.r(1.1,2),r.p(['#3f7a58','#5a8a4c','#9a4f66','#4a7f7c'])]);}
      box(cx,0,cz,6,.7,6,'#6b6a70');box(cx,.7,cz,4.6,.1,4.6,D.neon[0],1.6);cyl(cx,.7,cz,.5,5,'#77757c');box(cx,5.6,cz,2.2,.3,2.2,D.neon[1],5);glow(cx,cz,26,D.neon[0],.6);solid(cx-3,cx+3,cz-3,cz+3,.7);
      for(let k=0;k<8;k++){const a=k/8*TAU+.2,x=cx+Math.cos(a)*11,z=cz+Math.sin(a)*11;box(x,.35,z,2,.12,.6,'#8a6f5a',0,0,-a+PI/2);box(x,0,z,1.6,.35,.2,'#3a3840',0,0,-a+PI/2);}
      city.ramps.push({x:cx+18,z:cz,w:5,len:9,h:2.4,d:bi%2?1:-1});continue;}
    if(di===3){ // 초롱시장: 낮고 빽빽, 가운데 십자 골목
      const n=4,pw=(W-5)/n,pd=(H-5)/n;for(let a=0;a<n;a++)for(let b=0;b<n;b++){const x=lot.x0+pw*(a+.5)+(a>=2?5:0),z=lot.z0+pd*(b+.5)+(b>=2?5:0),w=pw-r.r(.1,.9),d=pd-r.r(.1,.9);if(!ok(x,z,w,d))continue;
        const h=r.c(.12)?r.r(26,40):r.r(7.5,21),bb=bld(x,z,w,d,h,{style:r.c(.5)?1:0,lit:r.r(.35,.7),shop:1,wall:r.p(D.wall),neon:r.p(D.neon)});faces(bb,lot,D,.85);roof(bb,D);if(r.c(.3)&&h<22)bld(x+r.r(-1,1),z+r.r(-1,1),w*.6,d*.6,r.r(3,6),{y0:h,style:1,lit:.7,wall:r.p(D.wall),neon:r.p(D.neon)});}
      for(let k=0;k<5;k++){const t=(k+.5)/5;for(const v of[0,1]){const ax=v?cx:lerp(lot.x0,lot.x1,t),az=v?lerp(lot.z0,lot.z1,t):cz;for(let q=-1;q<=1;q++)city.lan.push([ax+(v?q*1.4:0),4.6-abs(q)*-.25,az+(v?0:q*1.4),.3,r.p(D.neon)]);box(ax,4.95,az,v?5:.03,.03,v?.03:5,'#201a20');glow(ax,az,6,r.p(D.neon),.45);}}
    }else if(di===1){ // 고가단지: 판상형 아파트
      const alt=(bi+bj)%2,m=3;for(let k=0;k<m;k++){const w=(alt?W:12),d=(alt?12:H),x=alt?cx:lot.x0+6+k*(W-12)/(m-1),z=alt?lot.z0+6+k*(H-12)/(m-1):cz;if(!ok(x,z,w,d)){ // 구멍이 있으면 반만
          if(alt){for(const s of[-1,1]){const ww=(W-26)/2;if(ww>6){const b=bld(cx+s*(13+ww/2),z,ww,12,r.r(30,46),{style:1,lit:.6,shop:1,wall:r.p(D.wall),neon:r.p(D.neon)});faces(b,lot,D,.5);roof(b,D);}}}
          else if(k!==1){}continue;}
        const h=r.r(42,78),b=bld(x,z,w,d,h,{style:1,lit:r.r(.5,.75),shop:1,wall:r.p(D.wall),neon:r.p(D.neon)});faces(b,lot,D,.42);roof(b,D);
        const c=r.p(D.neon);for(const s of[-1,1])box(alt?x+s*w/2:x+s*w/2,0,alt?z+d/2:z+d/2,.25,h,.25,c,2.2);}
      for(let k=0;k<6;k++){const x=r.r(lot.x0+3,lot.x1-3),z=alt?lot.z0+6+(k%2+.5)*(H-12)/2:r.r(lot.z0,lot.z1);if(alt)city.trees.push([x,0,z,r.r(1,1.7),'#5a8a4c']);}
    }else if(di===2){ // 용접골: 공장, 굴뚝, 탱크
      for(let a=0;a<2;a++)for(let b=0;b<2;b++){const w=(W-6)/2,d=(H-6)/2,x=lot.x0+w/2+a*(w+6),z=lot.z0+d/2+b*(d+6);if(!ok(x,z,w,d))continue;
        if(r.c(.24)){for(let q=0;q<4;q++){const tx=x+(q%2?1:-1)*w*.24,tz=z+(q>1?1:-1)*d*.24,R=r.r(3.6,5),h=r.r(6,13);cyl(tx,0,tz,R,h,r.p(['#6d6473','#7a6a58','#566070']));cyl(tx,h,tz,R*1.02,.3,D.neon[1],2.4);solid(tx-R*.8,tx+R*.8,tz-R*.8,tz+R*.8,h);}glow(x,z,18,D.neon[1],.5);continue;}
        const h=r.r(10,24),bb=bld(x,z,w,d,h,{style:3,lit:r.r(.2,.5),shop:r.c(.5)?1:0,wall:r.p(D.wall),neon:r.p(D.neon)});faces(bb,lot,D,.5);roof(bb,D);
        if(r.c(.5)){const sx=x+r.r(-.3,.3)*w,sz=z+r.r(-.3,.3)*d,sh=r.r(26,58);cyl(sx,h,sz,1.6,sh-h,'#5d5560');for(let q=1;q<4;q++)cyl(sx,h+(sh-h)*q/4,sz,1.68,.5,'#ff6a1f',3.5);city.lights.push([sx,sh,sz]);}
        if(r.c(.4))for(let q=0;q<3;q++)box(x,2+q*1.1,z+d/2+.5+q*.1,w*.9,.4,.4,'#7a7280');}
    }else if(di===4){ // 등대항: 창고, 컨테이너
      if(sp==='yard'||r.c(.42)){for(let a=0;a<3;a++)for(let b=0;b<5;b++){const x=lot.x0+8+a*(W-16)/2,z=lot.z0+4+b*(H-8)/4;if(!ok(x,z,12,2.6)||r.c(.14))continue;const n=r.i(1,3);for(let k=0;k<n;k++){box(x+(k?r.r(-.5,.5):0),k*2.65,z,12,2.6,2.5,r.p(['#a3482c','#2c6b70','#c08a34','#4b5a8a','#8a8f93','#7a3350']));}solid(x-6,x+6,z-1.3,z+1.3,n*2.65);}
        glow(cx,cz,26,D.neon[0],.4);const px=lot.x0+3,pz=lot.z1-3;box(px,0,pz,.5,16,.5,'#77787c');box(px,15.6,pz,3,.5,1,'#fff1df',7);glow(px+4,pz-4,24,'#ffd08a',.5);
        if(sp==='yard')city.ramps.push({x:cx,z:cz+(H-8)/8,w:5,len:10,h:2.75,d:1});}
      else for(let a=0;a<2;a++){const w=W*.94,d=(H-7)/2,x=cx,z=lot.z0+d/2+a*(d+7);if(!ok(x,z,w,d)){for(const s of[-1,1]){const ww=(W-26)/2,b=bld(cx+s*(13+ww/2),z,ww,d,r.r(8,15),{style:3,lit:.4,shop:1,wall:r.p(D.wall),neon:r.p(D.neon)});faces(b,lot,D,.6);roof(b,D);}continue;}
        const b=bld(x,z,w,d,r.r(8,18),{style:r.c(.5)?3:2,lit:.4,shop:1,wall:r.p(D.wall),neon:r.p(D.neon)});faces(b,lot,D,.6);roof(b,D);}
    }else{ // 백야구: 흰 고층
      const two=!hole&&r.c(.5),put=(x,z,w,d,h)=>{const wl=r.p(D.wall),nc=r.p(D.neon),st=r.p([4,2,0,4]);const p=bld(x,z,w,d,r.r(8,13),{style:4,lit:.9,shop:1,wall:wl,neon:nc});faces(p,lot,D,.4);const b=bld(x,z,w*.8,d*.8,h*.62,{y0:p.h,style:st,lit:r.r(.5,.8),wall:wl,neon:nc});const t=bld(x,z,w*.58,d*.58,h*.38,{y0:p.h+b.h,style:st,lit:r.r(.5,.85),wall:wl,neon:nc});roof(t,D);
        for(const s of[-1,1]){box(x+s*w*.4,p.h,z+s*d*.4,.3,b.h,.3,nc,3.2);box(x,p.h+b.h,z+s*d*.4,w*.8,.25,.25,nc,3.6);}
        if(r.c(.6)){const s=r.c(.5);screen(s?x:x+w*.4+.5,p.h+r.r(14,24),s?z+d*.4+.5:z,s?w*.55:d*.55,r.r(12,20),s?0:PI/2,r.i(0,3),r.p(['#ff8a3c','#5df2c4','#ff7fc0','#eaf4ff']),r.p(['#7fb8ff','#ffd24a','#ff4a4a']));}};
      if(two){put(lot.x0+12,cz-H*.2,24,26,r.r(60,150));put(lot.x1-12,cz+H*.2,24,26,r.r(60,150));for(const s of[-1,1])for(let k=0;k<3;k++)city.trees.push([cx+s*(10+k*4),0,cz-s*H*.33,1.3,'#8fc7b0']);}
      else if(hole)put(cx,lot.z0+14,W*.8,27,r.r(80,140));else put(cx,cz,W*.8,H*.8,r.r(90,190));
      if(r.c(.7))for(const s of[-1,1])for(let k=0;k<4;k++){const x=lerp(lot.x0,lot.x1,(k+.5)/4),z=s>0?lot.z1+1.5:lot.z0-1.5;box(x,0,z,1.8,.5,1.8,'#c9d2da');box(x,.42,z,1.86,.06,1.86,'#eaf4ff',3);city.trees.push([x,.5,z,1.05,'#9fd0bd']);}
    }
    if(di===3&&r.c(.5)||di===4&&r.c(.25)){const b=city.b[city.b.length-1];if(b.h>12)screen(b.x,b.h-4,b.z+b.d/2+.6,Math.min(b.w*.9,9),5,0,r.i(0,3),r.p(D.neon),r.p(D.neon));}
  }
  // 가로등, 신호등 기둥, 시장 등줄
  for(let v=0;v<2;v++)for(let i=0;i<=12;i++)for(let k=0;k<12;k++)for(let q=0;q<3;q++){const t=L(k)+14+q*28,s=(q+k)%2?1:-1,o=L(i)+s*(hw(i)+.9);if(abs(((t+HALF)%PIT)-0)<12)continue;const x=v?t:o,z=v?o:t,D=DIST[distAt(x+(v?0:s*8),z+(v?s*8:0))],dx=v?0:-s,dz=v?-s:0;
      box(x,0,z,.16,7.4,.16,'#3a3742');box(x+dx*1.1,7.3,z+dz*1.1,v?.14:2.3,.14,v?2.3:.14,'#3a3742');box(x+dx*2,7.2,z+dz*2,v?.4:1,.1,v?1:.4,D.lamp,9);city.cone.push([x+dx*2,z+dz*2,D.lamp]);glow(x+dx*2.4,z+dz*2.4,14,D.lamp,.55);}
  for(let i=0;i<=12;i++)for(let j=0;j<=12;j++)for(const[a,b]of[[1,1],[-1,-1]]){const x=L(i)+a*(hw(i)+.8),z=L(j)+b*(hw(j)+.8);box(x,0,z,.2,5.6,.2,'#3a3742');}
  for(let i=0;i<=5;i++)for(let k=6;k<12;k++)for(let q=0;q<3;q++)for(const v of[0,1]){const t=L(k)+21+q*21,li=v?k-0:i;let x,z,w;if(v){const j=6+i;if(j>11)continue;x=L(i)+21+q*21;z=L(j);w=hw(j);if(j<7&&q>9)continue;}else{x=L(i);z=t;w=hw(i);}
      if(v&&i>5)continue;box(x,8.1,z,v?.04:w*2+2,.04,v?w*2+2:.04,'#201a20');for(let m=-3;m<=3;m++){const o=m/3*(w-.5),y=7.7-(1-(m/3)**2)*.9;city.lan.push([x+(v?0:o),y,z+(v?o:0),.42,DIST[3].neon[(m+k+q+10)%5]]);}glow(x,z,15,DIST[3].neon[(k+q)%5],.42);}
  // 고가도로 두 줄 (동서 8m, 남북 15.5m)
  for(const v of[0,1]){const Y=v?15.5:8,F=v?262:346,E=403,bx=(t,y,o,l,h,w,c,em,rz=0)=>v?box(o,y,t,w,h,l,c,em,0,0,-rz,0):box(t,y,o,l,h,w,c,em,0,0,0,rz);
    for(let t=-F;t<F;t+=F/8){bx(t+F/16,Y-.9,0,F/8+.02,.9,12.4,'#5b5863',0);for(const s of[-1,1]){bx(t+F/16,Y,s*6,F/8,.7,.35,'#6e6a76',0);bx(t+F/16,Y+.7,s*6,F/8,.1,.2,v?'#5df2c4':'#ff8a3c',4.5);bx(t+F/16,Y-1,s*5.6,F/8,.1,.3,v?'#5df2c4':'#ff8a3c',3);}}
    for(const s of[-1,1]){const len=hyp(E-F,Y),an=Math.atan2(Y,E-F),c=s*(E+F)/2;bx(c,Y/2-.9-.02,0,len,.9,12.4,'#5b5863',0,-s*an);for(const q of[-1,1]){bx(c,Y/2-.05,q*6,len,.7,.35,'#6e6a76',0,-s*an);bx(c,Y/2+.6,q*6,len,.1,.2,'#fff1df',4,-s*an);}
      const nn=16;for(let k=0;k<nn;k++){const y=Y*k/nn;const a=E-(E-F)*(k+1)/nn,b=E-(E-F)*k/nn;if(y<.75||y>4.4)continue;const lo=Math.min(s*a,s*b),hi=Math.max(s*a,s*b);v?solid(-6,6,lo,hi,y-.05):solid(lo,hi,-6,6,y-.05);}}
    for(let k=-12;k<=12;k++){const t=k*28;const near=abs(((t+HALF+42)%PIT)-42);if(near<16||abs(t)>F||(v&&abs(t)<20))continue;const x=v?0:t,z=v?t:0;box(x,0,z,1.7,Y-.9,1.7,'#514e59');box(x,2.6,z,1.76,.16,1.76,v?'#5df2c4':'#ff8a3c',4);solid(x-.85,x+.85,z-.85,z+.85,Y-1);glow(x,z,9,v?'#5df2c4':'#ff8a3c',.4);}}
  // 섬 가장자리, 등대, 크레인
  for(const s of[-1,1]){box(0,-4,s*(ISL-.5),ISL*2,4,1,'#4a4850');box(s*(ISL-.5),-4,0,1,4,ISL*2,'#4a4850');box(0,-.25,s*ISL,ISL*2,.12,.1,'#5df2c4',2.6);box(s*ISL,-.25,0,.1,.12,ISL*2,'#5df2c4',2.6);
    for(let k=-34;k<=34;k++){const t=k*15.5;if(k%5===0)continue;box(t,0,s*(ISL-1),.12,1,.12,'#6a6772');box(t+7,.95,s*(ISL-1),12,.08,.08,'#6a6772');box(s*(ISL-1),0,t,.12,1,.12,'#6a6772');box(s*(ISL-1),.95,t+7,.08,.08,12,'#6a6772');}}
  cyl(LH.x,-4,LH.z,22,4.05,'#5d5a62');cyl(LH.x,.04,LH.z,21.4,.02,'#4e4b55');cyl(LH.x+6,0,LH.z+6,4.2,3,'#c9c2b8');cyl(LH.x+6,3,LH.z+6,3,24,'#e8ded0');for(let k=0;k<3;k++)cyl(LH.x+6,7+k*7,LH.z+6,3.06,2.4,'#b8432c');cyl(LH.x+6,27,LH.z+6,3.9,.5,'#4a4650');cyl(LH.x+6,27.5,LH.z+6,2,3.4,'#ffe2ae',6);cyl(LH.x+6,30.9,LH.z+6,2.6,1.2,'#b8432c');
  solid(LH.x+2.6,LH.x+9.4,LH.z+2.6,LH.z+9.4,32);bld(LH.x-9,LH.z+9,9,7,5,{style:1,lit:.9,wall:'#8a7a6a',neon:'#ffd08a'});sign(LH.x-9,6.2,LH.z+5.3,7,1.75,PI,hUV(23),'#ffd08a','#2fe6d0');glow(LH.x,LH.z,30,'#ffd08a',.75);glow(519,516,24,'#ffb27a',.8);box(513.5,0,524,.16,7.4,.16,'#3a3742');box(514.6,7.3,524,2.3,.14,.14,'#3a3742');box(515.5,7.2,524,1,.1,.4,'#ffb27a',9);city.cone.push([515.5,524,'#ffb27a']);
  for(const z of[210,330]){const x=523;for(const[a,b]of[[-5,-6],[5,-6],[-5,6],[5,6]])box(x+a,0,z+b,1,30,1,'#b8542c');box(x,30,z,12,1.6,14,'#b8542c');box(x+12,31.6,z,52,1.6,2.4,'#b8542c');box(x+37,31,z,1,.5,1,'#ff3322',8);box(x-13,31,z,1,.5,1,'#ff3322',8);box(x+22,14,z,.1,17,.1,'#222');box(x+22,11.4,z,2.5,2.6,12,'#2c6b70');}
  for(const s of[-1,1])for(let k=0;k<66;k++){const a=(k+r()*.6)/66*TAU+(s>0?.02:0),R=r.r(1050,1700),w=r.r(24,64);bld(Math.cos(a)*R,Math.sin(a)*R,w,r.r(24,60),r.r(40,s>0?250:120),{ghost:1,style:r.p([0,1,2,4]),lit:.5,wall:'#4a4a58',neon:r.p(DIST[r.i(0,4)].neon),y0:-3});}
  // 활동 지점
  city.booths=[[3,10],[9,11],[2,4],[8,2],[6,8]].map(([i,j])=>({x:L(i)+hw(i)+2.6,z:L(j)+hw(j)+2.6,i,j}));
  for(const b of city.booths){box(b.x+1,0,b.z+1,1.1,2.4,1.1,'#2c4a46');box(b.x+1,.7,b.z+.42,.9,1.4,.05,'#5df2c4',3);box(b.x+1,2.4,b.z+1,1.3,.25,1.3,'#5df2c4',4);glow(b.x,b.z,8,'#5df2c4',.6);}
  city.races=[[1,6],[6,11],[10,1]].map(([i,j],k)=>({x:L(i)+hw(i)-3,z:L(j)+hw(j)+10,i,j,k}));
  // 빛조각 30개
  const S=city.shards;for(const t of[-300,-140,30,190,320])S.push([t,8.9,3]);for(const t of[-220,-90,110,235])S.push([-3,16.4,t]);for(const p of city.parks)S.push([p.x,1.9,p.z+4]);
  const rr=RNG(77);for(let k=0;S.length<30&&k<400;k++){const x=rr.r(-520,520),z=rr.r(-520,520);if(!city.solids.some(s=>x>s.x0-1&&x<s.x1+1&&z>s.z0-1&&z<s.z1+1)&&!S.some(q=>hyp(q[0]-x,q[2]-z)<120)&&abs(x-L(nearI(x)))>hw(nearI(x))+2&&abs(z-L(nearI(z)))>hw(nearI(z))+2)S.push([x,1,z]);}
  // 차고 네 곳과 나는 차 승강장: 해안 산책로
  putHomes(sign,[[0,L(11)+28],[1,L(8)+28],[2,L(3)+56],[3,L(7)+28]]);putGate(1,sign,1);putGate(-1,sign,2);rampLooks();
}
const HC='#c58cff';
function putHomes(sign,list){const E0=HALF+9;for(const[sd,t]of list){const V=sd<2,P=(u,v)=>sd===0?[E0+v,t+u]:sd===1?[-E0-v,t-u]:sd===2?[t-u,E0+v]:[t+u,-E0-v],ry=[-PI/2,PI/2,PI,0][sd];
    const bx=(u,v,y,su,sv,h,c,em=0)=>{const[x,z]=P(u,v);box(x,y,z,V?sv:su,h,V?su:sv,c,em);},so=(u,v,su,sv,h,y0=0)=>{const[x,z]=P(u,v),a=(V?sv:su)/2,b=(V?su:sv)/2;solid(x-a,x+a,z-b,z+b,h,y0);};
    bx(0,19.2,0,16,.5,5,'#5a5168');so(0,19.2,16,.5,5);for(const q of[-1,1]){bx(q*7.8,14,0,.5,10.6,5,'#675c74');so(q*7.8,14,.5,10.6,5);bx(q*7.8,8.6,0,.2,.12,5,HC,4);bx(q*3.6,14,4.85,.25,8,.12,'#fff1df',3.2);}
    bx(0,14,5,16.6,11.4,.4,'#3c3944');so(0,14,16.6,11.4,5.4,5);bx(0,8.35,5.05,16.6,.15,.22,HC,4.2);bx(0,14,0,14.6,10,.04,'#2e2b36');for(const q of[-2.2,2.2])bx(q,13.5,.04,.12,8,.02,'#ffd36b',1.6);
    bx(-5.6,18.4,0,3.2,.8,1.7,'#7a3350');bx(-5.6,18.4,1.7,2.6,.6,.5,'#c08a34');bx(5.4,18.4,0,2.6,.8,1.1,'#2c5d66');bx(0,18.8,2.2,5,.1,1.4,HC,1.1);
    const[a,b]=P(0,8.15);sign(a,6.75,b,9,2.25,ry,hUV(19),HC,'#ff8a3c');const[c,d]=P(0,10);glow(c,d,17,HC,.75);
    const[x,z]=P(15.5,11);cyl(x,0,z,3.95,.05,HC,2.2);cyl(x,0,z,3.6,.1,'#34313c');glow(x,z,9,HC,.55);city.pads.push({x,z,yaw:ry,t:0});const[e,f]=P(0,5.5);city.homes.push({x:e,z:f,yaw:ry});}}
// 다른 도시로 가는 터널: 대로 끝 바닷가의 빛나는 문 (s: 1 동쪽, -1 서쪽)
function putGate(s,sign,to){const x=s*(HALF+25),c=['#7a5cff','#ffb347','#ff4f6d'][to];for(const q of[-1,1]){box(x,0,q*9.4,3,10,2.2,DAY?'#e9e2d2':'#5a5168');box(x-s*1.6,.4,q*8.1,.2,9.4,.3,c,DAY?1.6:5);solid(x-1.5,x+1.5,q*9.4-1.1,q*9.4+1.1,10);}
  box(x,10,0,3,2.6,21,DAY?'#e9e2d2':'#5a5168');box(x-s*1.6,9.7,0,.2,.3,16.4,c,DAY?1.6:5);solid(x-1.5,x+1.5,-10.5,10.5,12.6,10);sign(x-s*1.75,11.3,0,12,3,-s*PI/2,hUV([{1:20,2:22},{0:20,2:22},{1:20,0:22}][WI][to]),c,'#fff1df');glow(x-s*8,0,22,c,.8);city.gates.push({x,s,c,to});}
// 빛 지도: 바닥과 사람·차가 받는 네온빛을 위에서 내려다본 그림
function drawLightMap(){
  const R0={};
  const S=WI===2?2048:1024,c=cvs(S,S),g=c.getContext('2d'),k=S/LMW,sp={};g.fillStyle='#000';g.fillRect(0,0,S,S);g.globalCompositeOperation='lighter';
  for(const [x,z,r,h,i] of city.glow){let s=sp[h];if(!s){s=sp[h]=cvs(64,64);const q=s.getContext('2d'),gr=q.createRadialGradient(32,32,0,32,32,32),cc=col(h),f=a=>`rgba(${cc.r*255|0},${cc.g*255|0},${cc.b*255|0},${a})`;gr.addColorStop(0,f(1));gr.addColorStop(.25,f(.62));gr.addColorStop(.55,f(.2));gr.addColorStop(1,f(0));q.fillStyle=gr;q.fillRect(0,0,64,64);}
    g.globalAlpha=i;g.drawImage(s,(x-r+LMW/2)*k,(z-r+LMW/2)*k,r*2*k,r*2*k);}
  const t=new THREE.CanvasTexture(c);t.flipY=false;t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;R0.lm=t;
  const n=100,d=new Uint8Array(n*n*4);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=(i+.5)/n*LMW-LMW/2,z=(j+.5)/n*LMW-LMW/2;let R=0,G=0,B=0,w=0;for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const out=Math.max(abs(x),abs(z))>ISL+20,cc=col(out?'#4a5a86':DIST[distAt(x+a*26,z+b*26)].fog);R+=cc.r;G+=cc.g;B+=cc.b;w++;}const q=(j*n+i)*4;d[q]=R/w*255;d[q+1]=G/w*255;d[q+2]=B/w*255;d[q+3]=255;}
  const u=new THREE.DataTexture(d,n,n,THREE.RGBAFormat);u.magFilter=u.minFilter=THREE.LinearFilter;u.needsUpdate=true;R0.tint=u;return R0;
}
// 높이와 충돌
function deckY(x,z,v){const D=DECK[v];if(!D)return -99;const a=abs(D.v?z:x),o=abs(D.v?x:z);if(o>6.2||a>D.E)return -99;return a<D.F?D.Y:D.Y*(D.E-a)/(D.E-D.F);}
const onIsland=(x,z)=>baseH(x,z)>-1;
const baseH=(x,z)=>WI===2?base3(x,z):DAY?base2(x,z):abs(x)<ISL&&abs(z)<ISL||hyp(x-LH.x,z-LH.z)<22?0:-9;
const footH=(x,z,y)=>{const g=groundH(x,z,y);return g<-3.7?0:g;};
let _ramp=false;
function roadH(x,z,y){let h=baseH(x,z);_ramp=false;for(let v=0;v<2;v++){const d=deckY(x,z,v);if(d>h&&y>d-1.1)h=d;}
  for(const r of city.ramps){const u=(z-r.z)*r.d+r.len/2;if(abs(x-r.x)<r.w/2&&u>0&&u<r.len){const q=r.h*u/r.len;if(q>h&&y>q-.9){h=q;_ramp=true;}}}return h;}
function groundH(x,z,y){let h=roadH(x,z,y);const c=city.cells[cellI(z)*(NL+2)+cellI(x)];for(const s of c)if(s.h>h&&y>s.h-.5&&x>s.x0&&x<s.x1&&z>s.z0&&z<s.z1)h=s.h;return h;}
const _hit={hit:false,nx:0,nz:0,d:0};
function pushOut(o,r,y,H=1.4){ // 원을 건물 밖으로
  _hit.hit=false;const c=city.cells[cellI(o.z)*(NL+2)+cellI(o.x)];
  for(const s of c){if(y>s.h-.45||y+H<s.y0)continue;const qx=clamp(o.x,s.x0,s.x1),qz=clamp(o.z,s.z0,s.z1);let dx=o.x-qx,dz=o.z-qz,d=hyp(dx,dz);if(d>=r)continue;
    if(d<1e-4){const l=o.x-s.x0,rr=s.x1-o.x,t=o.z-s.z0,b=s.z1-o.z,m=Math.min(l,rr,t,b);dx=dz=0;if(m===l)dx=-1;else if(m===rr)dx=1;else if(m===t)dz=-1;else dz=1;o.x+=dx*(m+r);o.z+=dz*(m+r);d=1;}
    else{dx/=d;dz/=d;o.x+=dx*(r-d);o.z+=dz*(r-d);}
    _hit.hit=true;_hit.nx=dx;_hit.nz=dz;_hit.d=r-d;}
  return _hit;}
function rayCity(ax,ay,az,dx,dy,dz,max){ // 광선이 건물에 닿는 거리
  let t=max;const bx=ax+dx*max,bz=az+dz*max;const i0=cellI(Math.min(ax,bx)),i1=cellI(Math.max(ax,bx)),j0=cellI(Math.min(az,bz)),j1=cellI(Math.max(az,bz));
  const ix=1/(dx||1e-9),iy=1/(dy||1e-9),iz=1/(dz||1e-9);
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)for(const s of city.cells[j*(NL+2)+i]){
    let a=(s.x0-ax)*ix,b=(s.x1-ax)*ix,t0=Math.min(a,b),t1=Math.max(a,b);a=(s.z0-az)*iz;b=(s.z1-az)*iz;t0=Math.max(t0,Math.min(a,b));t1=Math.min(t1,Math.max(a,b));a=(s.y0-ay)*iy;b=(s.h-ay)*iy;t0=Math.max(t0,Math.min(a,b));t1=Math.min(t1,Math.max(a,b));
    if(t1>=t0&&t0>0&&t0<t)t=t0;}
  if(dy<0){const g=-ay/dy;if(g>0&&g<t)t=g;}
  if(HILL&&(az<-ISL||bz<-ISL))for(let k=1;k<=16;k++){const q=t*k/16,h=HILL(ax+dx*q,az+dz*q);if(h>0&&ay+dy*q<h-.05){t=t*(k-1)/16;break;}}
  for(const{v,Y,F}of DECK)if(dy){const g=(Y-(dy>0?.9:0)-ay)*iy;if(g>0&&g<t){const x=ax+dx*g,z=az+dz*g;if(abs(v?x:z)<6.2&&abs(v?z:x)<F)t=g;}}
  return t;}
const los=(a,b,ya=1.4,yb=1.2)=>{const dx=b.x-a.x,dy=(b.y+yb)-(a.y+ya),dz=b.z-a.z,l=hyp(dx,dy,dz)||1;return rayCity(a.x,a.y+ya,a.z,dx/l,dy/l,dz/l,l)>=l-.6;};
// 길찾기: 격자 도로를 따라 가는 점들
function route(ax,az,bx,bz){if(WI===2&&(az>L(JH0)+20)!==(bz>L(JH0)+20)||WI===2&&baseH(ax,az)<-1!==baseH(bx,bz)<-1)return route3(ax,az,bx,bz);return routeG(ax,az,bx,bz);}
function routeG(ax,az,bx,bz){const pts=[];const ai=nearI(ax),aj=nearI(az),bi=nearI(bx),bj=nearI(bz);const onV=abs(ax-L(ai))<hw(ai)+7,onH=abs(az-L(aj))<hw(aj)+7,bV=abs(bx-L(bi))<=abs(bz-L(bj));
  let i=ai,j=aj;if(onV&&!onH){j=bj;pts.push([L(i),L(j)]);if(i!==bi){i=bi;pts.push([L(i),L(j)]);}}
  else if(onH&&!onV){i=bi;pts.push([L(i),L(j)]);if(j!==bj){j=bj;pts.push([L(i),L(j)]);}}
  else{pts.push([L(i),L(j)]);if(bV){if(i!==bi){i=bi;pts.push([L(i),L(j)]);}if(j!==bj){j=bj;pts.push([L(i),L(j)]);}}else{if(j!==bj){j=bj;pts.push([L(i),L(j)]);}if(i!==bi){i=bi;pts.push([L(i),L(j)]);}}}
  // 마지막 교차로를 지나쳤다 돌아오는 경우 정리
  while(pts.length>1&&hyp(pts[pts.length-2][0]-bx,pts[pts.length-2][1]-bz)<hyp(pts[pts.length-2][0]-pts[pts.length-1][0],pts[pts.length-2][1]-pts[pts.length-1][1]))pts.pop();
  pts.push([bx,bz]);return pts;}
