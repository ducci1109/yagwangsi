// ───────────────────────── 6. 게임 상태, 자동차 물리, 교통, 행인 ─────────────────────────
const G={mode:'title',t:0,dt:0,heat:0,seen:0,unseen:0,combat:0,shake:0,slow:1,lm:300,up:{hp:0,en:0,emp:0,dmg:0,reg:0,dash:0,jump:0,body:0},gar:[],stat:{ko:0,deliv:0,cars:0},done:false,rainT:40,popT:0,flash:0,gl:0,ab:0,end:0,emps:[],heatHold:0,time:0};
// 이야기·조각·경주 기록은 도시마다 따로. G.story처럼 쓰면 지금 도시 것을 읽고 쓴다
const newWS=()=>({story:0,shards:[],best:[0,0,0]});G.ws=[newWS(),newWS(),newWS()];for(const k of['story','shards','best'])Object.defineProperty(G,k,{get:()=>G.ws[WI][k],set:v=>{G.ws[WI][k]=v;}});
const pl={x:LH.x-6,y:0,z:LH.z-13,vx:0,vy:0,vz:0,yaw:PI,hp:100,en:100,car:null,wep:0,has:[1,0,0,0,0],mag:[12,5,3,4,1],rel:0,fireT:0,aim:0,onG:true,roll:0,dashT:0,dashCd:0,ph:0,sp:0,recoil:0,inv:0,muz:new V3(),jumps:0,aimT:0,step:0,down:undefined};
const maxHp=()=>100+G.up.hp*30,maxEn=()=>100+G.up.en*30;
const inp={mx:0,my:0,lx:0,ly:0,fire:false,aim:false,jump:false,sprint:false,hand:false,gas:0,brake:0,hit:{}};
const hit=k=>{const v=inp.hit[k];inp.hit[k]=false;return v;};
const cars=[],peds=[],foes=[],drones=[],bolts=[],picks=[],tracers=[],rings=[];
const pp=()=>pl.car||pl;
let carId=0;
function mkCar(model,x,z,yaw,o={}){const sp=VSPEC[model];const c=Object.assign({id:++carId,model,sp,x,y:0,z,vx:0,vy:0,vz:0,yaw,yr:0,pitch:0,roll:0,steer:0,thr:0,brk:0,hb:false,boost:false,hp:sp.hp,maxHp:sp.hp,mode:'phys',paint:pick(PAINT),neon:pick(DIST[distAt(x,z)].neon),driver:false,emp:0,burn:0,wr:0,sus:0,gy:0,look:newLook({umb:false,hat:2,coat:false}),idle:0,rev:0,stuck:0,navT:0,slip:0,onG:true},o);c.y=footH(x,z,c.y+.5);if(sp.sup){if(!o.paint)c.paint=pick(SUPC[model]);if(!o.neon)c.neon=SUPN[model];}if(o.hpMul){c.hp=c.maxHp=sp.hp*o.hpMul;}cars.push(c);return c;}
const fwd=c=>[Math.sin(c.yaw),Math.cos(c.yaw)],vfOf=c=>c.vx*Math.sin(c.yaw)+c.vz*Math.cos(c.yaw);
function cityHit(c,s,fx,fz,vf){
  for(const o of s.l>3?[-s.l+s.w,-s.l*.35,s.l*.3,s.l-s.w]:[-s.l+s.w,0,s.l-s.w]){const p={x:c.x+fx*o,z:c.z+fz*o},h=pushOut(p,s.w,c.y,1.3);if(!h.hit)continue;c.x=p.x-fx*o;c.z=p.z-fz*o;const vn=c.vx*h.nx+c.vz*h.nz;if(vn<0){const j=-vn+Math.min(-vn*.22,3.5);c.vx+=h.nx*j;c.vz+=h.nz*j;c.yr+=clamp((fz*h.nx-fx*h.nz)*o*j*.05,-1.6,1.6);
      if(-vn>6){const k=clamp((-vn-5)/30);crashCar(c,(-vn-6)*1.5);SFX.crash(k*att(c.x,c.z)+.05);burst(c.x+fx*o-h.nx*s.w,c.y+.6,c.z+fz*o-h.nz*s.w,8+k*24,9,col('#ffb35c'),.1,.5,{g:12,k:5,b:.4});if(c===pl.car)G.shake=Math.max(G.shake,k*.9);}else if(-vn<2&&abs(vf)>9&&rnd()<.4)part(c.x+fx*o-h.nx*s.w,c.y+.5,c.z+fz*o-h.nz*s.w,rnd(-3,3)-fx*4,rnd(1,4),rnd(-3,3)-fz*4,col('#ffcf8a'),.08,.35,{g:9,k:6});}}
}
// 나는 차: 떠 있는 동안은 전진·선회·상승이 따로 움직인다
function flyMove(c,dt){
  const s=c.sp,pw=c.emp>0||c.hp<=0?0:1;let fx=Math.sin(c.yaw),fz=Math.cos(c.yaw),vf=c.vx*fx+c.vz*fz,vl=c.vx*fz-c.vz*fx;const g0=c.gy=groundH(c.x,c.z,c.y),fl=Math.max(g0,pw?-2.3:-9),h=c.y-fl;let up=c.lift||0;
  if(c.settle){up=-1;c.thr=0;c.steer=0;c.brk=vf>1?1:0;}const mx=s.v*(c.boost?1.35:1);c.onG=h<.06;c.brakeL=c.brk>0&&vf>.5;
  if(pw){if(c.thr)vf+=c.thr*s.acc*(c.boost?1.7:1)*Math.max(0,1-Math.max(vf,0)/mx)*dt*(vf<0?2:1);if(c.brk)vf=vf>.6?Math.max(0,vf-26*c.brk*dt):Math.max(-12,vf-s.acc*.6*c.brk*dt);}
  vf*=Math.exp(-dt*(.04+(c.thr||c.brk?0:.5)));const nl=vl*Math.exp(-(h>1.5?2.1:4.5)*dt);vf+=sgn(vf)*abs(vl-nl)*.35*(abs(vf)>3?1:0);vl=nl;
  c.yr=damp(c.yr,pw?c.steer*(1.6-clamp(abs(vf)/80)*.55)*(vf<-1?-1:1):0,5,dt);c.slip=0;c.vx=fx*vf+fz*vl;c.vz=fz*vf-fx*vl;c.yaw+=c.yr*dt;c.x+=c.vx*dt;c.z+=c.vz*dt;
  if(pw){let tv=up*(c.boost?25:17);if(!up){if(h<1.2&&(c.thr||abs(vf)>6))tv=(1.2-h)*3.2;else if(h<2.4&&abs(vf)<6&&!c.thr)tv=-1.8;}c.vy=damp(c.vy,tv,up?3.4:4.4,dt);}else c.vy-=20*dt;
  const py=c.y;c.y+=c.vy*dt;const g2=Math.max(groundH(c.x,c.z,c.y+.02),pw?-2.3:-9);if(c.y<=g2){if(c.vy<-11){const k=clamp((-c.vy-9)/20);crashCar(c,(-c.vy-11)*2.4);SFX.crash(k*att(c.x,c.z)+.05);if(c===pl.car)G.shake=Math.max(G.shake,k);burst(c.x,g2+.2,c.z,14,6,col('#ffcf8a'),.12,.5,{g:9,b:.3});}c.y=g2;c.vy=Math.max(0,c.vy);}
  for(let v=0;v<2;v++){const d=deckY(c.x,c.z,v);if(d>4&&c.y<d-1.1&&c.y+1.9>d-.9){c.y=Math.min(c.y,d-2.8);c.vy=Math.min(c.vy,0);}}
  if(c.y>250){c.y=250;c.vy=Math.min(c.vy,0);}for(const k of['x','z'])if(c[k]<BND[k+0]||c[k]>BND[k+1]){c[k]=clamp(c[k],BND[k+0],BND[k+1]);c['v'+k]*=-.3;if(c===pl.car)toast('','여기부터는 신호가 안 닿는다');}
  fx=Math.sin(c.yaw);fz=Math.cos(c.yaw);c.pitch=damp(c.pitch,c.onG?0:clamp(c.vy*.013-c.thr*.05+c.brk*.06,-.3,.3),3.5,dt);c.roll=damp(c.roll,c.onG?0:clamp(-c.yr*(vf*.011+.13),-.62,.62),4,dt);cityHit(c,s,fx,fz,vf);
  if(c.settle&&(c.onG||c.y<=-2.2)&&abs(vf)<1.6){c.settle=false;c.vx=c.vz=0;}
  if(pw&&!c.onG){const q=rnd()<.5?-1:1;if(rnd()<.6)part(c.x+fz*q*s.w*1.1,c.y+.35,c.z-fx*q*s.w*1.1,c.vx*.7,c.vy-rnd(3,6),c.vz*.7,col(c.neon),.34,.28,{k:3.5});
    if(h<4&&rnd()<.5)part(c.x+rnd(-2,2),Math.max(fl,-2.6)+.1,c.z+rnd(-2,2),rnd(-3,3),rnd(.5,1.5),rnd(-3,3),col('#aeb6c4'),.6,.6,{sm:1,gr:2.4});}
  if(c.boost&&c.thr&&pw)for(const q of[-1,1])part(c.x-fx*(s.l+.2)+fz*q*.5,c.y+.7,c.z-fz*(s.l+.2)-fx*q*.5,c.vx*.6-fx*9,rnd(-.3,.6),c.vz*.6-fz*9,col(c.neon),.45,.22,{k:6});
}
// 하늘길 교통: 셰이더와 같은 식으로 위치를 계산해 부딪히고 뺏을 수 있게 한다
function flyPos(i){const f=city.fly[i],T0=U.uTime.value,t=(f.p+T0*f.v)%(U.uFlyR.value*2)-U.uFlyR.value,s=Math.sin(f.a),c=Math.cos(f.a);return{x:s*t+c*f.o,y:f.y+Math.sin(T0*.7+f.p)*.8,z:c*t-s*f.o};}
const flyShow=(i,v)=>{const f=city.fly[i];city.flyM.setMatrixAt(i,tmat(0,v?f.y:-900,0,1,1,1));city.flyM.instanceMatrix.needsUpdate=true;};
function updSky(dt){G.sky=null;const T0=pp(),c=pl.car;let bd=c?13:9;for(let i=0;i<city.fly.length;i++){const f=city.fly[i];if(f.hid>0){f.hid-=dt;if(f.hid<=0)flyShow(i,true);continue;}if(T0.y<14)continue;if(abs(f.y-T0.y)>14)continue;const p=flyPos(i),d=hyp(p.x-T0.x,p.y-T0.y,p.z-T0.z);
    if(c&&d<3.1&&!(c.bmp>G.t)){c.bmp=G.t+.8;const k=(c.x-p.x)/(d||1),q=(c.z-p.z)/(d||1);c.vx+=k*9;c.vz+=q*9;c.vy+=(c.y>=p.y?5:-5);crashCar(c,9);SFX.crash(.5);G.shake=Math.max(G.shake,.5);burst((c.x+p.x)/2,p.y+.6,(c.z+p.z)/2,18,8,col('#ffcf8a'),.12,.5,{g:10,k:5});}
    if(d<bd&&pl.down===undefined&&!(c&&!c.sp.fly)){bd=d;G.sky=i;}}}
function takeSky(i){const f=city.fly[i],p=flyPos(i);f.hid=45;flyShow(i,false);if(pl.car)exitCar(true);const c=mkCar(WORLDS[WI].sky,p.x,p.z,f.a,{mode:'phys'});c.y=p.y;c.vx=Math.sin(f.a)*f.v;c.vz=Math.cos(f.a)*f.v;enterCar(c);crime(.2);G.sky=null;G.shake=.3;}
function physCar(c,dt){
  if(c.kin)return;
  if(c.sp.fly&&(c===pl.car||c.settle)){flyMove(c,dt);return;}
  const s=c.sp;let fx=Math.sin(c.yaw),fz=Math.cos(c.yaw),vf=c.vx*fx+c.vz*fz,vl=c.vx*fz-c.vz*fx;const pw=c.emp>0||c.hp<=0?0:1;
  const gy=c.gy=groundH(c.x,c.z,c.y);const was=c.onG;c.onG=c.y<=gy+.08;c.brakeL=c.brk>0&&vf>.5||c.hb;
  if(c.onG){const mx=s.v*(c.boost?1.28:1);if(c.thr&&pw){vf+=c.thr*s.acc*(c.boost?1.75:1)*Math.max(0,1-Math.max(vf,0)/mx)*dt*(vf<0?1.8:1);}
    if(c.brk&&(pw||vf>0)){if(vf>.6)vf=Math.max(0,vf-30*c.brk*dt);else if(pw)vf=Math.max(-13,vf-s.acc*.7*c.brk*dt);}
    vf*=Math.exp(-dt*(.05+(c.thr||c.brk?0:.42)+(c.hb?.75:0)+(pw?0:.6)));const gr=c.hb?1.5:s.grip*(U.uRain.value>.5?.86:1)/(1+Math.max(0,abs(vl)-6)*.06),nl=vl*Math.exp(-gr*dt),v1=Math.max(abs(vf),mx);vf+=sgn(vf)*abs(vl-nl)*.42*(abs(vf)>3?1:0);vf=clamp(vf,-v1,v1);vl=nl;
    const ms=s.st/(1+abs(vf)*.052),ty=clamp(vf*Math.tan(c.steer*ms)/(s.l*1.25)*(c.hb?1.7:1),-2.9,2.9);c.yr=damp(c.yr,ty,c.hb?6:11,dt);}
  else c.yr*=Math.exp(-.5*dt);
  c.slip=abs(vl);c.vx=fx*vf+fz*vl;c.vz=fz*vf-fx*vl;c.yaw+=c.yr*dt;c.x+=c.vx*dt;c.z+=c.vz*dt;c.wr+=vf/s.r*dt;
  const py=c.y,g2=groundH(c.x,c.z,c.y+.02),mv=hyp(c.vx,c.vz)*dt;c.vy-=23*dt;c.y+=c.vy*dt;
  // 점프대가 아니면 언덕마루나 고가 끝에서도 바퀴가 땅을 놓치지 않는다
  if(c.y<=g2||(was&&!c.rmp&&g2>py-.03-mv*(HILL&&c.z<-ISL?1.7:.9)&&g2>-1)){if(c.vy<-9){const k=clamp((-c.vy-8)/20);if(c===pl.car){G.shake=Math.max(G.shake,k*.7);SFX.crash(k*.6);}burst(c.x,g2+.2,c.z,14,6,col('#ffcf8a'),.12,.5,{g:9,b:.3});if(c.vy<-19)crashCar(c,(-c.vy-17)*2.2);}
    // 위로 솟는 힘은 비탈에서만 생긴다. 턱이나 구조물 윗면에 올라설 때는 없다
    const g1=roadH(c.x,c.z,c.y+.02),rp=_ramp,rs=g2-py;c.y=g2;c.vy=g2>g1+.01||abs(rs)>mv*.8+.02?0:clamp(rs/Math.max(dt,.004),-9,rp?17:2);c.rmp=rp;}else c.rmp=false;
  c.gy=g2;const l=s.l*.8;fx=Math.sin(c.yaw);fz=Math.cos(c.yaw);let tp=c.pitch;
  if(c.onG){const a=groundH(c.x+fx*l,c.z+fz*l,c.y+.4),b=groundH(c.x-fx*l,c.z-fz*l,c.y+.4);tp=abs(a-b)<l*1.4&&a>-1&&b>-1?Math.atan2(a-b,2*l):0;tp+=clamp((c.thr*(pw)-c.brk*(vf>1?1.6:0))*.022,-.04,.04);}else tp=clamp(c.vy*.018,-.3,.3);
  c.pitch=damp(c.pitch,tp,c.onG?13:3,dt);c.roll=damp(c.roll,s.bike?clamp(-c.yr*vf*.033,-.85,.85):clamp(c.yr*vf*.0032,-.09,.09),8,dt);
  cityHit(c,s,fx,fz,vf);
  if(c.onG&&c.slip>5&&abs(vf)+c.slip>9)for(const q of[-1,1])if(rnd()<.6)part(c.x-fx*s.l*.6+fz*q*s.w*.8,c.y+.15,c.z-fz*s.l*.6-fx*q*s.w*.8,rnd(-1,1),rnd(.4,1.2),rnd(-1,1),col('#8b8d98'),.7,.8,{sm:1,gr:2.2});
  if(c.onG&&U.uRain.value>.4&&abs(vf)>14&&rnd()<abs(vf)/70)part(c.x-fx*s.l,c.y+.2,c.z-fz*s.l,-fx*3+rnd(-1,1),rnd(1,2.4),-fz*3+rnd(-1,1),col('#aeb6c4'),.6,.5,{sm:1,gr:2.5});
  if(c.boost&&c.thr&&pw&&s.sup)for(const q of[-1,1])for(let k=0;k<4;k++){const u=k/4*dt;part(c.x-c.vx*u-fx*(s.l+.05)+fz*q*.32,c.y+.46,c.z-c.vz*u-fz*(s.l+.05)-fx*q*.32,c.vx*.86,rnd(-.2,.3),c.vz*.86,col(c.neon),.24,.10,{k:4});}
  else if(c.boost&&c.thr&&pw)for(const q of s.bike?[0]:[-1,1])part(c.x-fx*(s.l+.1)+fz*q*.4,c.y+.45,c.z-fz*(s.l+.1)-fx*q*.4,c.vx*.6-fx*9,rnd(-.3,.6),c.vz*.6-fz*9,col(c.neon),.42,.2,{k:6});
}
const halt=c=>{const v=vfOf(c);c.thr=v<-.8?.6:0;c.brk=v>.8?1:0;c.hb=true;};
// 부딪힌 피해. 내가 모는 차는 훨씬 덜 받고, 한 번에 깎이는 양에 한도가 있고, 연달아 긁혀도 한 번으로 친다
function crashCar(c,d,byP=false){if(c!==pl.car){hurtCar(c,d,byP);return;}if(G.t<(c.crT||0))return;const q=Math.min((d-6)*.2,c.maxHp*.07)*(1-G.up.body*.25);if(q<=0)return;c.crT=G.t+.45;hurtCar(c,q,byP);}
function hurtCar(c,d,byP,src){if(c.hp<=0||c.god)return;c.hp-=d;if(byP&&c.mode==='lane'&&!c.rail)c.mode='panic';if(c.hp<=c.maxHp*.35&&!c.burn&&!c.sp.mount)c.burn=.001;if(c.hp<=0)explodeCar(c,byP);}
// 주작 부르기: 땅에 있으면 곁에 내려앉고, 떨어지는 중이면 등으로 받아 준다
function callBird(){if(pl.car){if(pl.car.sp.mount)SFX.cry();else{SFX.no();toast('','차에서 내려서 불러야 날아온다');}return;}if((G.birdCd||0)>G.t){SFX.no();toast('','주작이 기운을 모으는 중, '+Math.ceil(G.birdCd-G.t)+'초');return;}
  const o=cars.find(c=>c.sp.mount&&!c.rm);if(o){if(o.mode==='come')return;if(pl.onG&&hyp(o.x-pl.x,o.z-pl.z)<9&&abs(o.y-pl.y)<3){SFX.cry();toast('','바로 옆에 있다');return;}o.rm=true;}
  SFX.cry();const a=ca.yaw+rnd(.35,.7)*(rnd()<.5?-1:1),c=mkCar('jujak',pl.x+Math.sin(a)*62,pl.z+Math.cos(a)*62,a+PI,{mode:'come',mine:true,paint:'#e0341a',neon:'#ffb52e'});c.y=pl.y+36;c.from=[c.x,c.y,c.z];c.ct=0;c.onG=false;c.lift=1;}
function birdCome(c,dt){c.ct+=dt/2;const k=clamp(c.ct),e=1-(1-k)**2.3,air=!pl.onG&&!pl.car&&pl.down===undefined;let tx,ty,tz;
  if(air){tx=pl.x;ty=pl.y-1.3;tz=pl.z;c.to=null;}else{if(!c.to){let p=null,bs=1e9;for(let i=0;i<14;i++){const a=ca.yaw+(i%2?-1:1)*(.4+(i>>1)*.42),R=i<8?3.7:5,q={x:pl.x+Math.sin(a)*R,z:pl.z+Math.cos(a)*R},x0=q.x,z0=q.z;pushOut(q,1.3,pl.y,2);let s=hyp(q.x-x0,q.z-z0)*3+i*.15+(abs(groundH(q.x,q.z,pl.y+.6)-pl.y)>1?20:0);for(const o of cars)if(o!==c&&!o.rm)s+=Math.max(0,4.6-hyp(o.x-q.x,o.z-q.z))*3;if(s<bs){bs=s;p=q;}}c.to=[p.x,footH(p.x,p.z,pl.y+.6),p.z];}[tx,ty,tz]=c.to;}
  const x=lerp(c.from[0],tx,e),y=lerp(c.from[1],ty,1-(1-k)**1.7),z=lerp(c.from[2],tz,e),ya=Math.atan2(tx-c.from[0],tz-c.from[2])+smooth(.72,1,k)*angD(Math.atan2(tx-c.from[0],tz-c.from[2]),ca.yaw);c.pitch=lerp(-.32,.12,smooth(.45,.9,k));c.roll=Math.sin(k*PI)*.3;c.yaw=ya;c.x=x;c.y=y;c.z=z;c.gy=groundH(x,z,y);c.vx=c.vy=c.vz=0;c.lift=k>.55?1:0;
  if(k>=1){c.lift=0;c.pitch=c.roll=0;light(x,y+1,z,13,'#ff9a3a',4,.5);burst(x,y+.4,z,26,6,col('#ff8a3a'),.2,.8,{k:5,g:-1});if(air)enterCar(c);else{c.mode='phys';c.onG=true;}}}
function birdGone(c){if(c.rm)return;const me=c===pl.car;c.hp=0;if(me)exitCar(true);c.rm=true;c.mode='phys';G.birdCd=G.t+20;SFX.cry();light(c.x,c.y+1.5,c.z,20,'#ff8a3a',6,.7);for(let i=0;i<90;i++){const u=rnd(-1,1),a=rnd(TAU),r=Math.sqrt(1-u*u),v=rnd(3,11);part(c.x,c.y+1.2,c.z,Math.cos(a)*r*v,u*v+3,Math.sin(a)*r*v,col(i%3?'#ff6a2a':'#ffd06a'),.24,rnd(.8,1.8),{k:6,g:-.6,dr:1.5});}toast('','주작이 불꽃으로 흩어졌다. 20초 뒤 다시 부를 수 있다',4);}
function explodeCar(c,byP){if(c.sp.mount){birdGone(c);return;}c.hp=0;c.siren=false;c.driver=false;c.vy=7;c.y+=.1;c.yr+=rnd(-3,3);boom(c.x,c.y+.8,c.z,7,70,byP,c);if(c===pl.car){exitCar(true);hurtPl(45,c.x,c.z);}if(c.mode!=='dead'){c.mode='dead';c.idle=0;}G.stat.cars+=byP?1:0;if(byP&&!c.foe)crime(.9);c.onDie&&c.onDie();}
function boom(x,y,z,r,d,byP,skip){SFX.boom(att(x,z)*.9+.1);G.shake=Math.max(G.shake,att(x,z)*1.3);light(x,y+1.5,z,22,'#ff9a4a',6,.5);burst(x,y,z,34,13,col('#ff8a3c'),1.1,.55,{k:4.5,dr:3});burst(x,y,z,40,20,col('#ffd9a0'),.16,1.1,{g:14,k:7,b:.35});burst(x,y,z,16,5,col('#5a5558'),2,2.2,{sm:1,gr:2.4,dr:1.5,up:.5});rings.push({x,y:.12+footH(x,z,y),z,r:1,v:30,l:.4,m:.4,c:'#ffb35c',k:2});
  const f=(o,h)=>clamp(1-hyp(o.x-x,(o.y||0)+h-y,o.z-z)/r);for(const c of cars)if(c!==skip){const k=f(c,.6);if(k>0){if(c.mode==='lane'&&!c.rail)c.mode='panic';hurtCar(c,d*k*1.1,byP);const a=Math.atan2(c.x-x,c.z-z);c.vx+=Math.sin(a)*13*k/c.sp.m;c.vz+=Math.cos(a)*13*k/c.sp.m;c.vy+=6*k/c.sp.m;}}
  for(const q of foes){const k=f(q,1);if(k>0)hurtFoe(q,d*k*1.4,x,z,byP);}for(const q of drones){const k=f(q,0);if(k>0)hurtDrone(q,d*k*1.5,byP);}for(const q of peds){const k=f(q,1);if(k>0)koPed(q,(q.x-x)*2,(q.z-z)*2,byP);}
  if(byP&&d){if(boss&&boss.hp>0){const k=clamp(1-Math.max(0,hyp(boss.x-x,boss.y-y,boss.z-z)-4)/r);if(k>0)hurtBoss(d*k*.5);}if(G.targets)for(const q of G.targets)if(q.hp>0){const k=clamp(1-Math.max(0,hyp(q.x-x,q.y-y,q.z-z)-1.9)/r);if(k>0){q.hp-=d*k;if(q.hp<=0)q.onDie&&q.onDie();}}}
  const k=f(pp(),1);if(k>0&&!pl.car)hurtPl(byP?Math.min(42,d*k*.28):d*k*.62,x,z);scare(x,z,45);}
function carPairs(){
  for(let i=0;i<cars.length;i++){const a=cars[i];for(let j=i+1;j<cars.length;j++){const b=cars[j];if(a.mode==='lane'&&b.mode==='lane'||a.mode==='park'&&b.mode!=='phys'&&b.mode!=='player'&&b.mode!=='cop'&&b.mode!=='panic')continue;const R=a.sp.l+b.sp.l;if(abs(a.x-b.x)>R||abs(a.z-b.z)>R||abs(a.y-b.y)>1.7)continue;
      const cs=c=>{const f=fwd(c),w=c.sp.w,l=c.sp.l,n=l>3?4:3,o=[];for(let k=0;k<n;k++){const t=lerp(-l+w,l-w,k/(n-1));o.push([c.x+f[0]*t,c.z+f[1]*t,t]);}return o;};
      let bd=0,bn=null;for(const p of cs(a))for(const q of cs(b)){const dx=q[0]-p[0],dz=q[1]-p[1],d=hyp(dx,dz)||.01,pen=a.sp.w+b.sp.w-d;if(pen>bd){bd=pen;bn=[dx/d,dz/d,p[2],q[2]];}}
      if(!bn)continue;const[nx,nz,ta,tb]=bn,ma=a.sp.m*(a.rail?60:a.mode==='park'?1.3:1),mb=b.sp.m*(b.rail?60:b.mode==='park'?1.3:1),wa=mb/(ma+mb),wb=1-wa;
      const rv=(b.vx-a.vx)*nx+(b.vz-a.vz)*nz;const wake=c=>{if(c.rail)return;if(c.mode==='lane'||c.mode==='park'){c.mode=c.driver?'panic':'phys';c.idle=0;}};if(rv<-1.2){wake(a);wake(b);}
      a.x-=nx*bd*wa;a.z-=nz*bd*wa;b.x+=nx*bd*wb;b.z+=nz*bd*wb;
      if(rv<0){const J=-rv+Math.min(-rv*.25,4);a.vx-=nx*J*wa;a.vz-=nz*J*wa;b.vx+=nx*J*wb;b.vz+=nz*J*wb;const fa=fwd(a),fb=fwd(b);a.yr-=clamp((fa[1]*nx-fa[0]*nz)*ta*J*wa*.12,-2,2);b.yr+=clamp((fb[1]*nx-fb[0]*nz)*tb*J*wb*.12,-2,2);
        if(-rv>4){const k=clamp((-rv-3)/28),P=a===pl.car||b===pl.car,mx=(a.x+b.x)/2,mz=(a.z+b.z)/2;crashCar(a,(-rv-4)*2*wa,P);crashCar(b,(-rv-4)*2*wb,P);SFX.crash(k*att(mx,mz)+.04);burst(a.x+nx*a.sp.w+fa[0]*ta,a.y+.6,a.z+nz*a.sp.w+fa[1]*ta,8+k*22,8,col('#ffcf8a'),.1,.5,{g:12,k:5,b:.4});if(P){G.shake=Math.max(G.shake,k*.8);const o=a===pl.car?b:a;if(o.police&&-rv>7)crime(.35,1);else if(!o.foe&&o.driver&&-rv>12)crime(.22);}}}
    }}}
// 신호등: 축 0=동서, 1=남북 / 0 초록 1 노랑 2 빨강
const lightAt=(i,j,ax)=>{if(wetRow(j))return ax?0:2;const p=(G.t+((i*3+j*5)%4)*5)%20,q=ax?(p+10)%20:p;return q<8?0:q<10?1:2;};
function laneSet(c,i,j,d,s=0){const[dx,dz]=DIR[d],ni=i+dx,nj=j+dz,o=laneOff(dx?j:i),ha=dx?hw(i):hw(j),hb=dx?hw(ni):hw(nj);c.ln={i,j,d,ni,nj,s,turn:false,a:[L(i)+dx*(ha+3)-dz*o,L(j)+dz*(ha+3)+dx*o],b:[L(ni)-dx*(hb+7.5)-dz*o,L(nj)-dz*(hb+7.5)+dx*o]};c.ln.len=hyp(c.ln.b[0]-c.ln.a[0],c.ln.b[1]-c.ln.a[1]);}
const okDir=(i,j,d)=>{const a=i+DIR[d][0],b=j+DIR[d][1];return a>=0&&a<=NL&&b>=0&&b<=NL&&(WI!==2||nodeOK(i,j)&&nodeOK(a,b)&&!(d%2===0&&wetRow(j)));};
function laneCar(c,dt){
  const n=c.ln,k=n.s/n.len;let v=c.cv??11,want=(c.vmax||12.5);let x,z,tx,tz;
  const f=fwd(c);for(const o of cars)if(o!==c&&abs(o.y-c.y)<2){const dx=o.x-c.x,dz=o.z-c.z,a=dx*f[0]+dz*f[1];if(a>0&&a<26&&abs(dx*f[1]-dz*f[0])<c.sp.w+o.sp.w*.9)want=Math.min(want,Math.max(0,(a-c.sp.l-o.sp.l-2)*1.3));}
  const chk=o=>{const dx=o.x-c.x,dz=o.z-c.z,a=dx*f[0]+dz*f[1];if(a>0&&a<15&&abs(dx*f[1]-dz*f[0])<c.sp.w+.7&&(o.y||0)<2){want=Math.min(want,Math.max(0,(a-c.sp.l-1.6)*1.5));return a<c.sp.l+4;}};if(!pl.car&&chk(pl)){c.hk=(c.hk||0)+dt;if(c.hk>2.2){c.hk=-3;SFX.horn(att(c.x,c.z)*.8);}}for(const p of peds)if(p.down===undefined)chk(p);
  if(!n.turn){const rem=n.len-n.s;if(rem<18&&lightAt(n.ni,n.nj,n.d%2)&&rem>.4&&!c.rush)want=Math.min(want,Math.max(0,(rem-.6)*1.2));if(rem<16)want=Math.min(want,Math.max(6.5,rem));}else want=Math.min(want,c.vmax?c.vmax*.7:7.5);
  if(c.emp>0)want=0;v=want<v?Math.max(want,v-22*dt):Math.min(want,v+6*dt);c.cv=v;c.brakeL=want<v-.4||v<.3;n.s+=v*dt;
  if(n.s>=n.len){const ex=n.s-n.len;if(!n.turn){let ds=[0,1,2,3].filter(d=>d!==(n.d+2)%4&&okDir(n.ni,n.nj,d));if(c.plan&&c.plan.length)ds=[c.plan.shift()];const nd=ds.includes(n.d)&&rnd()<.5?n.d:pick(ds)??(n.d+2)%4;const q={ln:null};laneSet(q,n.ni,n.nj,nd);const b=n.b,a=q.ln.a;c.ln={turn:true,s:ex,a:b,b:a,m:nd===n.d?[(a[0]+b[0])/2,(a[1]+b[1])/2]:n.d%2?[b[0],a[1]]:[a[0],b[1]],len:Math.max(4,hyp(a[0]-b[0],a[1]-b[1])*(nd===n.d?1:1.12)),nx:q.ln,d:n.d,ni:n.ni,nj:n.nj};}else{c.ln=n.nx;c.ln.s=ex;}}
  const m=c.ln,q=clamp(m.s/m.len);if(m.turn){const u=1-q;x=u*u*m.a[0]+2*u*q*m.m[0]+q*q*m.b[0];z=u*u*m.a[1]+2*u*q*m.m[1]+q*q*m.b[1];tx=2*u*(m.m[0]-m.a[0])+2*q*(m.b[0]-m.m[0]);tz=2*u*(m.m[1]-m.a[1])+2*q*(m.b[1]-m.m[1]);}else{x=lerp(m.a[0],m.b[0],q);z=lerp(m.a[1],m.b[1],q);tx=m.b[0]-m.a[0];tz=m.b[1]-m.a[1];}
  const ya=Math.atan2(tx,tz),dy=angD(c.yaw,ya);c.steer=damp(c.steer,clamp(dy*3,-1,1),6,dt);c.roll=c.sp.bike?damp(c.roll,-dy*1.5,6,dt):0;c.yaw+=dy*Math.min(1,dt*9);c.vx=(x-c.x)/Math.max(dt,.004);c.vz=(z-c.z)/Math.max(dt,.004);if(hyp(c.vx,c.vz)>30){c.vx=Math.sin(ya)*v;c.vz=Math.cos(ya)*v;}c.x=x;c.z=z;c.y=c.gy=0;c.pitch=damp(c.pitch,0,8,dt);c.wr+=v/c.sp.r*dt;c.onG=true;
}
// 물리로 달리는 AI: 목표점으로 운전
function driveTo(c,tx,tz,mv,dt){const dx=tx-c.x,dz=tz-c.z,d=hyp(dx,dz),e=angD(c.yaw,Math.atan2(dx,dz)),v=vfOf(c),f=fwd(c);let st=clamp(e*2.1,-1,1),sl=abs(e)>.9?8:abs(e)>.4?17:mv;
  if(c.rev>0){c.rev-=dt;c.thr=0;c.brk=1;c.steer=-sgn(e||1);c.hb=false;return d;}
  const pr=8+abs(v)*.7,h=rayCity(c.x,c.y+.7,c.z,f[0],0,f[1],pr);if(h<pr){const a=.5,l=rayCity(c.x,c.y+.7,c.z,Math.sin(c.yaw+a),0,Math.cos(c.yaw+a),pr),r=rayCity(c.x,c.y+.7,c.z,Math.sin(c.yaw-a),0,Math.cos(c.yaw-a),pr);st=clamp(st+(l>r?1:-1)*(1-h/pr)*1.6,-1,1);sl=Math.min(sl,Math.max(6,h*1.1));}
  for(const o of cars)if(o!==c&&o!==pl.car&&abs(o.x-c.x)<14&&abs(o.z-c.z)<14){const ox=o.x-c.x,oz=o.z-c.z,a=ox*f[0]+oz*f[1],s=ox*f[1]-oz*f[0];if(a>0&&a<13&&abs(s)<2.6)st=clamp(st-(s>0?1:-1)*.7*(1-a/13),-1,1);}
  c.steer=damp(c.steer,st,9,dt);c.thr=v<sl?1:0;c.brk=v>sl+5?1:0;c.hb=abs(e)>1&&v>12;
  if(abs(v)<1.4&&c.emp<=0){c.stuck+=dt;if(c.stuck>1.3){c.stuck=0;c.rev=1.1;}}else c.stuck=0;return d;}
function navTo(c,t,mv,dt){const d=hyp(t.x-c.x,t.z-c.z);if(d<16||d<60&&los(c,t,.8,.8)){c.path=null;return driveTo(c,t.x+(t.vx||0)*.35,t.z+(t.vz||0)*.35,mv,dt);}
  c.navT-=dt;if(!c.path||c.navT<=0){c.path=route(c.x,c.z,t.x,t.z);c.navT=2.2;if(c.path.length>1){const[p,q]=c.path;if(hyp(q[0]-c.x,q[1]-c.z)<hyp(q[0]-p[0],q[1]-p[1])+2)c.path.shift();}}
  const p=c.path[0];const k=driveTo(c,p[0],p[1],c.path.length>1?Math.min(mv,Math.max(13,hyp(p[0]-c.x,p[1]-c.z)*.8)):mv,dt);if(k<13&&c.path.length>1)c.path.shift();return d;}
function updCars(dt){
  for(let i=cars.length-1;i>=0;i--){const c=cars[i],d=hyp(c.x-pl.x,c.z-pl.z);if(c.rm){cars.splice(i,1);c.gone=true;continue;}if(c.sp.mount)c.hp=Math.min(c.maxHp,c.hp+dt*6);if(c.emp>0)c.emp-=dt;
    if(c.mode==='lane')laneCar(c,dt);else if(c.mode==='park'){c.y=c.gy=0;}else if(c.mode==='come')birdCome(c,dt);
    else{ if(c.mode==='panic'){c.idle+=dt;if(c.idle<1.2)halt(c);else{ // 놀란 차: 가까운 차선으로 복귀
          if(!c.back){let b=null,bd=1e9;const i0=nearI(c.x),j0=nearI(c.z);for(let a=-1;a<=1;a++)for(let e=-1;e<=1;e++)for(let q=0;q<4;q++){const ii=clamp(i0+a,0,NL),jj=clamp(j0+e,0,NL);if(!okDir(ii,jj,q))continue;const t={};laneSet(t,ii,jj,q);const dd=hyp(t.ln.a[0]-c.x,t.ln.a[1]-c.z)+abs(angD(c.yaw,Math.atan2(DIR[q][0],DIR[q][1])))*9;if(dd<bd){bd=dd;b=t.ln;}}c.back=b;}
          const k=driveTo(c,c.back.a[0],c.back.a[1],c.fear>0?22:12,dt);if(k<4){c.ln=c.back;c.back=null;c.mode='lane';c.cv=Math.max(4,vfOf(c));c.idle=0;}else if(c.idle>16){c.mode='phys';c.driver=true;}}}
      else if(c.mode==='phys'){c.thr=0;c.brk=.25;if(hyp(c.vx,c.vz)<.6)c.brk=0;c.steer*=.95;}
      else if(c.mode==='dead'){c.thr=0;c.brk=.4;c.steer=0;c.idle+=dt;if(rnd()<dt*9&&d<120)part(c.x+rnd(-.6,.6),c.y+1,c.z+rnd(-1,1),0,rnd(1,2.5),0,col('#3c383c'),1.3,2,{sm:1,gr:1.5});if(rnd()<dt*14&&d<80)part(c.x+rnd(-.7,.7),c.y+.7,c.z+rnd(-1.2,1.2),0,rnd(1.5,3),0,col('#ff7a2a'),.7,.4,{k:4});}
      else if(c.ai)c.ai(c,dt);
      physCar(c,dt);}
    if(c.burn&&c.hp>0){c.burn+=dt;if(rnd()<dt*16&&d<120)part(c.x+Math.sin(c.yaw)*c.sp.l*.7,c.y+1,c.z+Math.cos(c.yaw)*c.sp.l*.7,0,rnd(1,2),0,col('#6b666c'),.7,1.1,{sm:1,gr:1.6});if(c.hp<c.maxHp*.13){c.hp-=dt*c.maxHp*.02;if(rnd()<dt*20)part(c.x+Math.sin(c.yaw)*c.sp.l*.7,c.y+.9,c.z+Math.cos(c.yaw)*c.sp.l*.7,0,2,0,col('#ff7a2a'),.6,.35,{k:4});if(c.hp<=0)explodeCar(c,false);}}
    if(c.y<-4.3){SFX.splash();burst(c.x,-2.6,c.z,40,10,col('#9fd8e0'),.5,1,{up:1,g:12,k:.8});if(c===pl.car){exitCar(true);sink();}cars.splice(i,1);c.gone=true;c.onDie&&c.hp>0&&c.onDie();continue;}
    if(c!==pl.car&&!c.keep&&(d>270||(c.mode==='dead'&&c.idle>25&&d>50)||(c.mode==='phys'&&d>150)||(c.mode==='panic'&&d>190))){cars.splice(i,1);c.gone=true;}
    // 행인·적과 부딪힘
    const v=hyp(c.vx,c.vz);if(v>4&&d<140&&c.mode!=='lane'){const f=fwd(c),t=o=>{const x=o.x-c.x,z=o.z-c.z;return abs(x*f[0]+z*f[1])<c.sp.l+.35&&abs(x*f[1]-z*f[0])<c.sp.w+.3&&abs((o.y||0)-c.y)<1.5;};
      for(const p of peds)if(p.down===undefined&&t(p))koPed(p,c.vx*.8,c.vz*.8,c===pl.car);for(const p of foes)if(p.hp>0&&t(p)&&!(c.police&&p.cop)&&!(c.foe&&!p.cop))hurtFoe(p,v*5,c.x,c.z,c===pl.car);
      if(!pl.car&&c!==pl.last&&pl.inv<=0&&t(pl)&&v>7){hurtPl(v*1.5,c.x,c.z);pl.vx+=c.vx*.6;pl.vz+=c.vz*.6;pl.vy=4;pl.inv=.6;}}
  }carPairs();}
const PAINT2=['#f4f1ea','#ff8a6b','#4fb0bd','#ffd35c','#8fc77a','#f2a7bd','#6d8fd6','#d94f3d','#c9d6da','#3f6f8a'];
function popTraffic(){
  const hi=Q.lvl?1:0,capL=hi?32:18,capP=hi?16:9;let nl=0,np=0;for(const c of cars){if(c.mode==='lane'||c.mode==='panic')nl++;else if(c.mode==='park')np++;}
  const seenBy=(x,z)=>{if(G.fill>0)return false;const dx=x-cam.position.x,dz=z-cam.position.z,d=hyp(dx,dz);const e=cam.matrixWorld.elements;return d<135&&(-e[8]*dx-e[10]*dz)/d>.35;};
  for(let k=0;k<4;k++){const a=rnd(TAU),R=rnd(60,225),x=pl.x+Math.cos(a)*R,z=pl.z+Math.sin(a)*R,i=nearI(x),j=nearI(z),d=rnd(4)|0;if(!okDir(i,j,d)||max2(x,z)>HALF+56)continue;
    const mdl=()=>{const D=distAt(L(i),L(j)),r=rnd();return WI===2?pick(SUPT):D===0?(r<.5?'baekro':r<.75?'jebi':r<.9?'jorak':'bangah'):D===3?(r<.4?'jorak':r<.65?'geobuk':r<.9?'bangah':'baekro'):D===1?(r<.4?'jorak':r<.75?'baekro':r<.9?'geobuk':'bangah'):(r<.35?'koppul':r<.65?'geobuk':r<.8?'jorak':r<.93?'bangah':'jebi');};
    if(nl<capL){const t={};laneSet(t,i,j,d,0);const s=rnd()*t.ln.len*.9,q=s/t.ln.len,cx=lerp(t.ln.a[0],t.ln.b[0],q),cz=lerp(t.ln.a[1],t.ln.b[1],q),dd=hyp(cx-pl.x,cz-pl.z);if(dd<(G.fill>0?24:45)||dd>250||seenBy(cx,cz)||cars.some(c=>hyp(c.x-cx,c.z-cz)<13))continue;const c=mkCar(mdl(),cx,cz,Math.atan2(DIR[d][0],DIR[d][1]),{mode:'lane',driver:true,...(DAY?{paint:pick(PAINT2)}:{})});c.ln=t.ln;c.ln.s=s;c.cv=10;nl++;}
    else if(np<capP&&!wetRow(j)&&!wetRow(j+DIR[d][1])){const s=rnd()<.5?1:-1,t=rnd(16,PIT-16),vv=d%2,o=(vv?hw(i):hw(j))-1.25,cx=vv?L(i)+s*o:Math.min(HALF-20,L(i)+t),cz=vv?Math.min(HALF-20,L(j)+t):L(j)+s*o;if(abs(((cx+HALF)%PIT+PIT)%PIT-PIT/2)>(vv?99:PIT/2-16)||abs(((cz+HALF)%PIT+PIT)%PIT-PIT/2)>(vv?PIT/2-16:99))continue;const dd=hyp(cx-pl.x,cz-pl.z);if(dd<35||dd>200||seenBy(cx,cz)||cars.some(c=>hyp(c.x-cx,c.z-cz)<9))continue;let m=mdl();if(m==='koppul')m='geobuk';if(rnd()<(distAt(cx,cz)===0?.32:.15))m=WORLDS[WI].sky;mkCar(m,cx,cz,(vv?0:PI/2)+(s*(vv?-1:1)>0?0:PI),{mode:'park',...(DAY?{paint:pick(PAINT2)}:{})});np++;}
  }
  for(const p of city.pads){p.t-=.16;const d=hyp(p.x-pl.x,p.z-pl.z);if(p.t<=0&&d>(G.fill>0?6:28)&&d<230&&!seenBy(p.x,p.z)&&!cars.some(c=>hyp(c.x-p.x,c.z-p.z)<5)){p.t=45;mkCar(WORLDS[WI].sky,p.x,p.z,p.yaw,{mode:'park'});}}
  // 행인
  const capF=hi?48:24;for(let k=0;k<4&&peds.length<capF;k++){const a=rnd(TAU),R=rnd(8,95),x=pl.x+Math.cos(a)*R,z=pl.z+Math.sin(a)*R,i=nearI(x),j=nearI(z);if(!nodeOK(i,j))continue;const n={i,j,sx:rnd()<.5?1:-1,sz:rnd()<.5?1:-1},m=pedNext(n);const q=rnd(),A=pedPt(n),B=pedPt(m),px=lerp(A[0],B[0],q),pz=lerp(A[1],B[1],q),dd=hyp(px-pl.x,pz-pl.z);if(dd<(G.fill>0?7:20)||dd>105||dd<62&&seenBy(px,pz)||!onIsland(px,pz))continue;peds.push({x:px,y:0,z:pz,yaw:0,n:m,ph:rnd(6),v:rnd(1.1,1.8),sp:0,look:newLook(),fear:0,wait:0,phone:rnd()<.16,o:rnd(-1.2,1.2)});}
  for(let i=peds.length-1;i>=0;i--)if(hyp(peds[i].x-pl.x,peds[i].z-pl.z)>135)peds.splice(i,1);
}
const max2=(x,z)=>Math.max(abs(x),abs(z));
const pedPt=n=>[L(n.i)+n.sx*(hw(n.i)+2.7),L(n.j)+n.sz*(hw(n.j)+2.7)];
function pedNext(n){const o=[];if(okDir(n.i,n.j,n.sx>0?0:2))o.push({i:n.i+n.sx,j:n.j,sx:-n.sx,sz:n.sz},{i:n.i+n.sx,j:n.j,sx:-n.sx,sz:n.sz});if(okDir(n.i,n.j,n.sz>0?1:3))o.push({i:n.i,j:n.j+n.sz,sx:n.sx,sz:-n.sz},{i:n.i,j:n.j+n.sz,sx:n.sx,sz:-n.sz});o.push({...n,sx:-n.sx},{...n,sz:-n.sz});return pick(o);}
function scare(x,z,r){for(const p of peds)if(hyp(p.x-x,p.z-z)<r){p.fear=rnd(4,8);p.fx=x;p.fz=z;}for(const c of cars)if(c.mode==='lane'&&hyp(c.x-x,c.z-z)<r*.8){c.rush=true;c.vmax=19;}}
function koPed(p,vx,vz,byP){if(p.down!==undefined)return;p.down=0;p.vx=clamp(vx,-14,14);p.vz=clamp(vz,-14,14);p.vy=3+hyp(p.vx,p.vz)*.2;SFX.stun(att(p.x,p.z)*.7);burst(p.x,1.1,p.z,10,5,col('#5df2c4'),.12,.5,{k:5});if(byP){crime(.4);if(rnd()<.7)picks.push({t:'lm',x:p.x,y:.6,z:p.z,n:rnd(10,60)|0,vy:3,l:30});scare(p.x,p.z,30);}}
function updPeds(dt){
  for(const p of peds){if(p.down!==undefined){p.down+=dt;p.x+=p.vx*dt;p.z+=p.vz*dt;p.vy-=18*dt;p.y=Math.max(0,p.y+p.vy*dt);if(p.y<=0){const k=Math.exp(-5*dt);p.vx*=k;p.vz*=k;}pushOut(p,.3,0);if(p.down>9){p.down=undefined;p.fear=5;p.fx=pl.x;p.fz=pl.z;}continue;}
    let tx,tz,v=p.v;if(p.fear>0){p.fear-=dt;const a=Math.atan2(p.x-p.fx,p.z-p.fz)+Math.sin(p.ph*.1)*.5;tx=p.x+Math.sin(a)*4;tz=p.z+Math.cos(a)*4;v=5.6;p.lost=true;}else{if(p.lost){p.lost=false;p.n={i:nearI(p.x),j:nearI(p.z),sx:p.x>L(nearI(p.x))?1:-1,sz:p.z>L(nearI(p.z))?1:-1};}const q=pedPt(p.n);tx=q[0]+p.o;tz=q[1]+p.o;if(hyp(tx-p.x,tz-p.z)<1){const o=p.n;p.n=pedNext(o);const cr=p.n.i===o.i&&p.n.j===o.j;p.cross=cr?(p.n.sx!==o.sx?1:0):-1;p.cn=o;}if(p.cross>=0&&p.cn){const g=lightAt(p.cn.i,p.cn.j,p.cross);const inR=abs(p.x-L(p.cn.i))<hw(p.cn.i)+.6&&p.cross===1||abs(p.z-L(p.cn.j))<hw(p.cn.j)+.6&&p.cross===0;if(g&&!inR)v=0;else v*=1.35;}}
    const dd=hyp(p.x-pl.x,p.z-pl.z);if(!pl.car&&dd<.8&&pl.sp>5&&p.fear<=0){p.fear=2;p.fx=pl.x;p.fz=pl.z;}
    const a=Math.atan2(tx-p.x,tz-p.z);if(v>0)p.yaw+=angD(p.yaw,a)*Math.min(1,dt*7);p.sp=damp(p.sp,v,6,dt);p.x+=Math.sin(p.yaw)*p.sp*dt;p.z+=Math.cos(p.yaw)*p.sp*dt;p.ph+=p.sp*dt*2.35;if(pushOut(p,.35,0).hit&&p.fear>0)p.ph+=9;}
}
