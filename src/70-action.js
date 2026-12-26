// ───────────────────────── 7. 주인공, 전투, 야경대, 소등 ─────────────────────────
const WEP=[{n:'펄스 권총',mag:12,cd:.16,d:15,rel:.95,sp:.005},{n:'아크 산탄',mag:5,cd:.72,d:12,pel:8,sp:.07,rel:1.4,rg:34},{n:'레일 소총',mag:3,cd:.95,d:100,rel:1.8,sp:0,prc:1},{n:'폭죽포',mag:4,cd:.75,d:90,rel:1.9,sp:0},{n:'고래 바주카',mag:1,cd:.5,d:260,rel:2.1,sp:0}];
const lightsL=[];function light(x,y,z,r,c,i,l){lightsL.push({x,y,z,r,c:col(c),i,l,m:l});if(lightsL.length>14)lightsL.shift();}
function updLights(dt){for(let i=lightsL.length-1;i>=0;i--){lightsL[i].l-=dt;if(lightsL[i].l<=0)lightsL.splice(i,1);}
  const a=[...lightsL].sort((p,q)=>hyp(p.x-pl.x,p.z-pl.z)-hyp(q.x-pl.x,q.z-pl.z));for(let i=0;i<6;i++){const q=a[i],u=U.uPL.value[i],v=U.uPC.value[i];if(q){const k=q.i*q.l/q.m;u.set(q.x,q.y,q.z,q.r);v.set(q.c.r*k,q.c.g*k,q.c.b*k);}else{u.set(0,-99,0,1);v.set(0,0,0);}}
  if(pl.down===undefined&&!pl.car){const u=U.uPL.value[5],v=U.uPC.value[5];u.set(pl.x+Math.cos(pl.yaw)*.4,pl.y+1.1,pl.z-Math.sin(pl.yaw)*.4,5.5);v.set(1.5,1.25,.8);} // 주인공의 등불 팔
  if(pl.car&&pl.car.sp.mount){const c=pl.car,u=U.uPL.value[5],v=U.uPC.value[5];u.set(c.x,c.y+1.6,c.z,15);v.set(2.6,1.05,.35);}
  const c=pl.car,h=U.uHead.value;if(c&&c.hp>0){const f=fwd(c);h.set(c.x+f[0]*c.sp.l*.8,c.y+.75,c.z+f[1]*c.sp.l*.8,c.sp.mount?.3:1);U.uHeadD.value.set(f[0]*Math.cos(c.pitch-.05),Math.sin(c.pitch-.05),f[1]*Math.cos(c.pitch-.05)).normalize();}else h.w=0;}
const lvl=()=>Math.min(5,Math.floor(G.heat+.55));
const COP=()=>['야경대','순찰대','번개대'][WI];
function crime(v){if(G.noHeat)return;const a=lvl();G.heat=clamp(G.heat+v,0,5);G.unseen=0;G.lx=pl.x;G.lz=pl.z;if(lvl()>a){SFX.msg();if(!a)toast('',COP()+'가 움직인다');}}

// ── 소등: 주변 전기를 전부 끈다
function doEmp(x,z,r,dur=7){SFX.emp();G.gl=.9;G.shake=Math.max(G.shake,.5);let s=0,old=1e9;for(let i=0;i<3;i++){const e=G.emps[i];if(!e){s=i;break;}if(e.t0<old){old=e.t0;s=i;}}G.emps[s]={x,z,r,t:0,dur,t0:G.t};
  rings.push({x,y:.2+pl.y,z,r:1,v:r*2.4,l:.42,m:.42,c:'#bfffe9',k:2.4});burst(x,pl.y+1.2,z,50,r*.9,col('#8dffdc'),.16,.6,{k:6,dr:2.4});light(x,pl.y+3,z,r*1.2,'#bfffe9',9,.35);
  setTimeout(()=>{},0);for(const d of drones)if(hyp(d.x-x,d.z-z)<r){if(d.big){d.stun=6;}else{d.hp=0;d.fall=1;}}for(const c of cars)if(c!==pl.car&&!c.sp.mount&&hyp(c.x-x,c.z-z)<r)c.emp=dur;for(const f of foes)if(f.hp>0&&hyp(f.x-x,f.z-z)<r){f.stun=3.6;f.tele=0;f.burst=0;}
  if(boss&&hyp(boss.x-x,boss.z-z)<r+4&&boss.hp>0){boss.stun=8;boss.shield=0;G.shake=1;}G.onEmp&&G.onEmp(x,z,r);G.unseen+=3;}
const empR=()=>24+G.up.emp*7;
function updEmp(dt){for(let i=0;i<3;i++){const e=G.emps[i],u=U.uEmp.value[i];if(!e){u.w=0;continue;}const a=e.t;e.t+=dt;if(a<e.dur-1&&e.t>=e.dur-1)SFX.on();if(e.t>e.dur){G.emps[i]=null;u.w=0;continue;}const f=e.t>e.dur-1?(Math.sin(e.t*70)>0?.35:.9)*(e.dur-e.t):1;u.set(e.x,e.z,e.r*clamp(e.t*2.6),f);}}

// ── 주인공이 맞거나 쓰러질 때
function hurtPl(d,x,z){if(pl.inv>0||pl.down!==undefined||G.mode!=='play')return;if(pl.car){hurtCar(pl.car,d*.55*(1-G.up.body*.25),false);G.flash=.3;return;}pl.hp-=d;G.flash=Math.min(1,.35+d/50);pl.hurtT=G.t;SFX.hurt();G.shake=Math.max(G.shake,.18+d*.008);if(pl.hp<=0)diePl();}
function diePl(){pl.hp=0;pl.down=0;SFX.lose();G.slow=.35;toast('정신을 잃었다','가까운 개조소로 옮겨지는 중');G.dieT=3.2;}
function revive(){const c=city.clinics.reduce((a,b)=>hyp(a.x-pl.x,a.z-pl.z)<hyp(b.x-pl.x,b.z-pl.z)?a:b);const fee=Math.min(G.lm,Math.round(G.lm*.08));G.lm-=fee;place(c.x,c.z+3,0);pl.down=undefined;pl.hp=maxHp();pl.en=maxEn();G.heat=0;G.slow=1;clearFoes();if(G.ms)failM('임무 실패: 정신을 잃었다');if(fee)toast('','치료비 '+fee+' 루멘을 냈다');save();}
function place(x,z,yaw){if(pl.car)exitCar(true);pl.glA=pl.gl=false;pl.x=x;pl.z=z;pl.y=footH(x,z,.5);pl.vx=pl.vz=pl.vy=0;pl.yaw=yaw;ca.yaw=yaw;ca.pitch=-.08;ca.x=x;ca.z=z;ca.snap=true;G.fill=1;for(let i=0;i<30;i++)popTraffic();G.fill=0;}
const landAt=(x,z)=>{let i=nearI(x),j=nearI(z);if(wetRow(j))j=z<(L(JH0)+L(JH1))/2?JH0:JH1;return[clamp(L(i),24-HALF,HALF-24)+hw(i)+2,clamp(L(j),24-HALF,HALF-24)+(j===JH0&&WI===2?-1:1)*(hw(j)+2)];};
function sink(){const[lx,lz]=landAt(pl.x,pl.z);place(lx,lz,0);pl.hp=Math.max(8,pl.hp-20);G.flash=.8;toast('','바다에 빠졌다가 기어 올라왔다');}
function clearFoes(){for(let i=foes.length-1;i>=0;i--)if(!foes[i].keep)foes.splice(i,1);drones.length=0;bolts.length=0;for(const c of cars)if(c.police&&c.mode==='cop'){c.siren=false;c.ai=null;c.mode='panic';c.idle=2;c.police=false;}}

// ── 탈것 타고 내리기
function nearCar(){let b=null,bd=4.3;for(const c of cars){if(c.hp<=0||abs(c.y-pl.y)>2||c.lock||c.rm||c.mode==='come')continue;const f=fwd(c),x=pl.x-c.x,z=pl.z-c.z,a=clamp(x*f[0]+z*f[1],-c.sp.l,c.sp.l),d=hyp(x-f[0]*a,z-f[1]*a)-c.sp.w-(c.sp.mount?3:0);if(d<bd-1.6){bd=d+1.6;b=c;}}return b;}
function enterCar(c){SFX.door();if(c.driver&&!c.mine){const s=fwd(c);if(c.police||c.foe){const f=mkFoe(c.police?'cop':c.foe===true?'moth':c.foe,c.x+s[1]*2.4,c.z-s[0]*2.4);f.stun=1.6;f.alert=true;}else peds.push({x:c.x+s[1]*(c.sp.w+1),y:0,z:c.z-s[0]*(c.sp.w+1),yaw:c.yaw+PI/2,n:{i:nearI(c.x),j:nearI(c.z),sx:1,sz:1},ph:0,v:1.5,sp:0,look:Object.assign(newLook(),{umb:false}),fear:7,fx:c.x,fz:c.z,wait:0,o:0,lost:true});crime(c.police?.8:.26);scare(c.x,c.z,14);}
  else if(c.mode==='park'&&!c.mine)crime(.14);
  if(c.emp>0)c.emp=.4;c.mode='player';c.ai=null;c.driver=true;c.siren=false;c.ln=null;c.look=HARU;pl.car=c;pl.last=c;pl.aim=0;pl.gl=pl.glA=false;c.settle=false;c.lift=0;c.wasP=true;ca.free=0;pl.rel=0;if(hyp(c.vx,c.vz)<1){c.vx=c.vz=0;}zone(DAY&&c.model==='patrol'?'순찰차':c.sp.n,STN[AU.st]);if(c.sp.fly&&(G.fh=(G.fh||0)+1)<4)toast('',TCH.on?'왼쪽 스틱을 위아래로 움직여 상승·하강, 가속으로 전진':'Space 상승, C 하강, W 전진',5.5);}
function exitCar(force){const c=pl.car;if(!c)return;const v=hyp(c.vx,c.vz),s=fwd(c);pl.car=null;c.mode=c.hp>0?'phys':'dead';c.driver=false;c.thr=c.brk=0;c.hb=false;c.boost=c.boosting=false;SFX.door();let ok=false;
  for(const q of[1,-1]){const x=c.x+s[1]*(c.sp.w+.7)*q,z=c.z-s[0]*(c.sp.w+.7)*q,p={x,z};pushOut(p,.4,c.y,1.6);if(hyp(p.x-x,p.z-z)<.5){pl.x=x;pl.z=z;ok=true;break;}}if(!ok){pl.x=c.x;pl.z=c.z;}
  pl.y=c.y+.1;pl.vx=c.vx*.6;pl.vz=c.vz*.6;pl.vy=1;pl.yaw=c.yaw;const hi=c.y-Math.max(-3,groundH(c.x,c.z,c.y))>3.5;if(c.sp.fly&&c.hp>0&&c.y>(c.gy??0)+.2)c.settle=true;if(hi){pl.glA=true;pl.vy=3;pl.onG=false;}else if(v>9&&!force){pl.roll=.001;hurtPl((v-8)*.9,c.x,c.z);}pl.inv=.5;}

// ── 조준과 사격
const raySph=(o,d,x,y,z,r)=>{const a=x-o.x,b=y-o.y,c=z-o.z,t=a*d.x+b*d.y+c*d.z;if(t<0)return-1;const q=a*a+b*b+c*c-t*t;return q>r*r?-1:t-Math.sqrt(r*r-q);};
const hostile=()=>{const a=[];for(const f of foes)if(f.hp>0)a.push([f,f.x,f.y+1.15*(f.look.h||1),f.z,'f']);for(const d of drones)if(d.hp>0)a.push([d,d.x,d.y,d.z,'d']);for(const c of cars)if(c.hp>0&&(c.foe||c.police&&c.driver)&&c!==pl.car)a.push([c,c.x,c.y+.8,c.z,'c']);if(boss&&boss.hp>0)a.push([boss,boss.x,boss.y,boss.z,'b']);if(G.targets)for(const t of G.targets)if(t.hp>0)a.push([t,t.x,t.y,t.z,'t']);return a;};
function traceShot(o,d,mx){let t=rayCity(o.x,o.y,o.z,d.x,d.y,d.z,mx),e=null,k='',hd=false;const R=(q,r,E,K,h)=>{if(q>0&&q<t){t=q;e=E;k=K;hd=h||false;}};
  for(const f of foes)if(f.hp>0){const h=f.look.h||1;R(raySph(o,d,f.x,f.y+1.7*h,f.z,.2*h),0,f,'f',true);for(const y of[.5,1.05,1.4])R(raySph(o,d,f.x,f.y+y*h,f.z,.36*h),0,f,'f');}
  for(const q of peds)if(q.down===undefined)for(const y of[.6,1.3])R(raySph(o,d,q.x,q.y+y,q.z,.32),0,q,'p');for(const q of drones)if(q.hp>0)R(raySph(o,d,q.x,q.y,q.z,q.big?1.5:.75),0,q,'d');
  if(boss&&boss.hp>0)R(raySph(o,d,boss.x,boss.y,boss.z,4),0,boss,'b');if(G.targets)for(const q of G.targets)if(q.hp>0)R(raySph(o,d,q.x,q.y,q.z,q.r||1.4),0,q,'t');
  for(const c of cars)if(c!==pl.car){const f=fwd(c);for(const s of[-.55,0,.55])R(raySph(o,d,c.x+f[0]*c.sp.l*s,c.y+(c.sp.l>3?1.3:.75),c.z+f[1]*c.sp.l*s,c.sp.l>3?1.5:Math.max(.55,c.sp.w)),0,c,'c');}
  return{t,e,k,hd,x:o.x+d.x*t,y:o.y+d.y*t,z:o.z+d.z*t};}
const _dir=new V3(),_o=new V3();
function aimDir(){cam.getWorldDirection(_dir);const bz=pl.wep===4,A=TCH.on?.26:pl.car?.3:inp.pad?.12:bz?.1:.035;let b=null,ba=A;for(const[e,x,y,z]of hostile()){const dx=x-cam.position.x,dy=y-cam.position.y,dz=z-cam.position.z,d=hyp(dx,dy,dz);if(d>(bz?130:75))continue;const a=Math.acos(clamp((dx*_dir.x+dy*_dir.y+dz*_dir.z)/d,-1,1))-(d<9?.05:0);if(a<ba&&los(pl.car||pl,{x,y:y-1,z},1.4,1)){ba=a;b=[dx/d,dy/d,dz/d,e,x,y,z];}}pl.lock=b?b[3]:null;return b;}
function fire(){
  const w=WEP[pl.wep];if(pl.fireT>0||pl.rel>0||pl.down!==undefined)return;if(pl.mag[pl.wep]<=0){pl.rel=w.rel;SFX.reload();return;}
  const lk=aimDir(),from=pl.car?{x:pl.car.x,y:pl.car.y+(pl.car.sp.l>3?2:1.3),z:pl.car.z}:{x:pl.muz.x,y:pl.muz.y,z:pl.muz.z};pl.fireT=w.cd;pl.mag[pl.wep]--;pl.recoil=1;pl.aimT=1.2;SFX.shot(pl.wep);G.shake=Math.max(G.shake,[.05,.22,.3,.16,.55][pl.wep]);const C=WC[pl.wep];light(from.x,from.y,from.z,9,C,5,.09);burst(from.x,from.y,from.z,5,3,col(C),.22,.12,{k:7});scare(pl.x,pl.z,24);
  const base=lk&&(TCH.on||pl.car||lk[3])?new V3(lk[0],lk[1],lk[2]):_dir.clone();_o.copy(cam.position);const back=Math.max(0,(pl.x-_o.x)*base.x+(pl.y+1.4-_o.y)*base.y+(pl.z-_o.z)*base.z)-.2;if(back>0)_o.addScaledVector(base,back);
  if(pl.wep===4){const r=traceShot(_o,base,180);if(pl.car)from.y+=.5;const dx=r.x-from.x,dy=r.y-from.y,dz=r.z-from.z,l=hyp(dx,dy,dz)||1,s=30;bolts.push({x:from.x,y:from.y,z:from.z,vx:dx/l*s,vy:dy/l*s,vz:dz/l*s,l:4.5,d:w.d*(1+G.up.dmg*.2),rk:1,p:1,tg:lk?lk[3]:null,c:C});
    for(let i=0;i<16;i++)part(from.x-dx/l*1.4,from.y-dy/l*1.4,from.z-dz/l*1.4,-dx/l*rnd(4,11)+rnd(-1.5,1.5),rnd(-.4,1.6),-dz/l*rnd(4,11)+rnd(-1.5,1.5),col('#9aa0ac'),.6,1.1,{sm:1,gr:2.4});if(!pl.car){pl.vx-=dx/l*4;pl.vz-=dz/l*4;}return;}
  if(pl.wep===3){const r=traceShot(_o,base,60),dx=r.x-from.x,dy=r.y-from.y,dz=r.z-from.z,l=hyp(dx,dy,dz)||1,T2=l/38;bolts.push({x:from.x,y:from.y,z:from.z,vx:dx/l*38,vy:dy/l*38+4.5*T2,vz:dz/l*38,g:9,l:3,d:w.d*(1+G.up.dmg*.2),fw:1,p:1,c:'#ffd9a0'});return;}
  for(let k=0;k<(w.pel||1);k++){const d=base.clone(),s=w.sp*(pl.aim>.5?.5:1);d.x+=rnd(-s,s);d.y+=rnd(-s,s);d.z+=rnd(-s,s);d.normalize();const r=traceShot(_o,d,w.rg||140);const dm=w.d*(1+G.up.dmg*.2);tracers.push({a:[from.x,from.y,from.z],b:[r.x,r.y,r.z],c:C,l:w.prc?.32:.09,m:w.prc?.32:.09,w:w.prc?.07:.028});
    if(r.e){hitE(r,dm*(r.hd?1.8:1),d);if(w.prc&&r.k==='f'){const q=traceShot({x:r.x+d.x*.9,y:r.y+d.y*.9,z:r.z+d.z*.9},d,50);if(q.e)hitE(q,dm*.7,d);}}else if(r.t<(w.rg||140)-.1)burst(r.x-d.x*.1,r.y-d.y*.1,r.z-d.z*.1,w.pel?3:7,4,col(C),.09,.35,{k:6,g:8});}
}
function hitE(r,d,v){const e=r.e;SFX.hit();G.hitT=.12;burst(r.x,r.y,r.z,8,5,col(WC[pl.wep]),.12,.35,{k:6,g:6});if(r.k==='f')hurtFoe(e,d,pl.x,pl.z,true,v);else if(r.k==='d')hurtDrone(e,d,true);else if(r.k==='p')koPed(e,v.x*3,v.z*3,true);else if(r.k==='c'){if(e.police||!e.foe)crime(e.police?.12:.05);hurtCar(e,d*.55*(pl.wep===2?1.5:1),true);}else if(r.k==='b')hurtBoss(d);else if(r.k==='t'){e.hp-=d;if(e.hp<=0){boom(e.x,e.y,e.z,4,20,true);e.onDie&&e.onDie();}}}
function updBolts(dt){for(let i=bolts.length-1;i>=0;i--){const b=bolts[i];b.l-=dt;b.vy-=(b.g||0)*dt;
    if(b.rk){let v0=hyp(b.vx,b.vy,b.vz),nx=b.vx/v0,ny=b.vy/v0,nz=b.vz/v0;v0=Math.min(74,v0+95*dt);const t=b.tg;if(t&&t.hp>0){const ax=t.x-b.x,ay=t.y+(t.model?.8:t.t&&t.look?1.1:0)-b.y,az=t.z-b.z,al=hyp(ax,ay,az)||1,k=Math.min(1,dt*5);nx+=(ax/al-nx)*k;ny+=(ay/al-ny)*k;nz+=(az/al-nz)*k;const n=hyp(nx,ny,nz)||1;nx/=n;ny/=n;nz/=n;}b.vx=nx*v0;b.vy=ny*v0;b.vz=nz*v0;
      for(let q=0;q<2;q++){part(b.x-nx*.6,b.y-ny*.6,b.z-nz*.6,-nx*6+rnd(-.6,.6),-ny*6+rnd(-.6,.6),-nz*6+rnd(-.6,.6),col('#ffb35c'),.5,.18,{k:6});part(b.x-nx*(.7+q*.6),b.y-ny*(.7+q*.6),b.z-nz*(.7+q*.6),rnd(-.4,.4),rnd(.1,.8),rnd(-.4,.4),col('#a4aab6'),.45,1.1,{sm:1,gr:1.5});}light(b.x,b.y,b.z,10,'#ffb35c',2.4,.05);}const v=hyp(b.vx,b.vy,b.vz),s=v*dt,dx=b.vx/v,dy=b.vy/v,dz=b.vz/v;let end=b.l<=0;const c=rayCity(b.x,b.y,b.z,dx,dy,dz,s+.05);if(c<=s)end=true;
    if(b.p){for(const[e,x,y,z,k]of hostile())if(hyp(x-b.x,y-b.y,z-b.z)<(k==='b'?4.3:k==='c'?2:1.1))end=true;for(const c of cars)if(c!==pl.car&&!end){const f=fwd(c),x=b.x-c.x,z=b.z-c.z;if(abs(x*f[0]+z*f[1])<c.sp.l+.2&&abs(x*f[1]-z*f[0])<c.sp.w+.25&&b.y>c.y-.1&&b.y<c.y+(c.sp.l>3?3.6:1.7)){end=true;if(b.rk)hurtCar(c,b.d*.6,true);}}}
    else{const q=pl.car;if(q){if(hyp(q.x-b.x,q.y+.8-b.y,q.z-b.z)<q.sp.w+.9){hurtPl(b.d,b.x,b.z);SFX.crash(.15);end=true;}}else if(pl.down===undefined){const py=clamp(b.y,pl.y+.3,pl.y+1.65);if(hyp(pl.x-b.x,py-b.y,pl.z-b.z)<.42){if(pl.inv<=0)hurtPl(b.d,b.x,b.z);end=pl.inv<=0;}}}
    b.x+=dx*Math.min(s,c);b.y+=dy*Math.min(s,c);b.z+=dz*Math.min(s,c);if(b.fw&&rnd()<.9)part(b.x,b.y,b.z,rnd(-1,1),rnd(-1,1),rnd(-1,1),col('#ffcf8a'),.2,.4,{k:5,g:3});
    if(end){if(b.rk)whaleBoom(b.x,b.y,b.z,b.d);else if(b.fw)firework(b.x,b.y+.3,b.z,b.d);else burst(b.x,b.y,b.z,6,4,col(b.c),.12,.3,{k:5});bolts.splice(i,1);}}}
function whaleBoom(x,y,z,d){boom(x,y,z,11,d,true);SFX.boom(att(x,z)*.8);light(x,y+3,z,34,'#ffb35c',8,.7);rings.push({x,y:.16+footH(x,z,y),z,r:2,v:46,l:.55,m:.55,c:'#6fc3ff',k:2.4});burst(x,y,z,46,19,col('#ff8a3c'),1.7,.7,{k:4.5,dr:3});burst(x,y,z,34,9,col('#4e4a50'),3,2.8,{sm:1,gr:3,dr:1.4,up:.7});
  for(let i=0;i<60;i++){const a=rnd(TAU),r=rnd(1.5,5);part(x,y,z,Math.cos(a)*r,rnd(13,24),Math.sin(a)*r,col(i%3?'#6fc3ff':'#eaf4ff'),.24,rnd(1,1.7),{k:6,g:17,dr:.6,b:.3});} // 고래 물줄기처럼 솟는 불꽃
  if(!pl.car&&pl.down===undefined){const k=clamp(1-hyp(pl.x-x,pl.y+1-y,pl.z-z)/11);if(k>0){const a=Math.atan2(pl.x-x,pl.z-z);pl.vx+=Math.sin(a)*13*k;pl.vz+=Math.cos(a)*13*k;pl.vy=Math.max(pl.vy,11*k);pl.onG=false;}}}
function firework(x,y,z,d){const P=['#ff5fa8','#ffd24a','#5df2c4','#8a7cff','#ff6b3d'],a=pick(P),b=pick(P);for(let i=0;i<70;i++){const u=rnd(-1,1),t=rnd(TAU),r=Math.sqrt(1-u*u),v=rnd(9,14);part(x,y,z,Math.cos(t)*r*v,u*v+2,Math.sin(t)*r*v,col(i%2?a:b),.2,rnd(.7,1.3),{k:7,g:7,dr:1.6});}boom(x,y,z,6.5,d||60,true);light(x,y+2,z,22,a,3.5,.6);}

// ── 적
const FT={moth:{hp:45,v:4.6,r:22,n:3,d:7,cd:[1.1,2.3],lk:()=>newLook({hat:3,neon:'#ffb35c',top:pick(['#4a3a34','#5b4a3a','#3a3038']),leg:'#2a2428',coat:rnd()<.6,umb:false,bag:false})},
  dog:{hp:62,v:6.6,r:1.9,mel:13,cd:[.8,1.2],lk:()=>newLook({hat:3,neon:'#ff5a3c',top:'#6a2f2a',leg:'#2a2428',coat:false,umb:false,bag:false,h:1.06})},
  cop:{hp:58,v:4.8,r:24,n:3,d:7,cd:[1.2,2.3],lk:()=>newLook({hat:2,neon:'#5df2c4',top:'#27403d',leg:'#1d2c2b',armor:'#3d625c',coat:false,umb:false,bag:false})},
  guard:{hp:85,v:4.6,r:26,n:4,d:8,cd:[1,2],lk:()=>newLook({hat:2,neon:'#eaf4ff',top:'#b9c4cf',leg:'#6a7480',armor:'#e6edf3',coat:false,umb:false,bag:false})},
  heavy:{hp:230,v:3,r:30,n:1,d:30,bv:60,tl:1,cd:[2.2,3.2],lk:()=>newLook({hat:2,neon:'#ff6b3d',top:'#8a94a0',leg:'#4a525c',armor:'#cfd8e0',coat:false,umb:false,bag:true,h:1.24})}};
function mkFoe(k,x,z,o={}){const t=FT[k],f=Object.assign({k,t,x,y:0,z,vx:0,vy:0,vz:0,yaw:rnd(TAU),hp:t.hp,look:t.lk(),cd:rnd(.4,1.6),tele:0,burst:0,bt:0,stun:0,alert:false,ph:rnd(6),sp:0,sd:rnd()<.5?1:-1,sT:0,cop:k==='cop',muz:new V3(x,1.3,z),down:undefined,hx:x,hz:z},o);const p={x,z};pushOut(p,.4,0);f.x=p.x;f.z=p.z;f.y=footH(f.x,f.z,.5);foes.push(f);return f;}
function hurtFoe(f,d,x,z,byP,v){if(f.hp<=0)return;f.hp-=d*(f.stun>0?1.35:1);f.alert=true;f.fl=.18;for(const q of foes)if(q!==f&&hyp(q.x-f.x,q.z-f.z)<26)q.alert=true;if(byP&&f.cop)crime(.14);if(f.hp<=0){const a=Math.atan2(f.x-x,f.z-z),s=clamp(d*.12,2,11);f.vx=Math.sin(a)*s;f.vz=Math.cos(a)*s;f.vy=2.5+s*.25;f.down=0;SFX.stun(att(f.x,f.z)+.1);burst(f.x,f.y+1.1,f.z,18,6,col(f.look.neon),.14,.6,{k:6,g:4});if(byP){G.stat.ko++;pl.en=Math.min(maxEn(),pl.en+7);picks.push({t:'lm',x:f.x,y:f.y+.8,z:f.z,n:rnd(25,70)*(f.k==='heavy'?3:1)|0,vy:3.5,l:40});if(rnd()<.38)picks.push({t:'hp',x:f.x+.5,y:f.y+.8,z:f.z,n:22,vy:3,l:40});}f.onDie&&f.onDie();}}
function updFoes(dt){const T0=pp();for(let i=foes.length-1;i>=0;i--){const f=foes[i],t=f.t;f.fl=Math.max(0,(f.fl||0)-dt);
    if(f.hp<=0){f.down+=dt;f.x+=f.vx*dt;f.z+=f.vz*dt;f.vy-=18*dt;const g=groundH(f.x,f.z,f.y+.1);f.y=Math.max(g,f.y+f.vy*dt);if(f.y<=g){const k=Math.exp(-5*dt);f.vx*=k;f.vz*=k;}pushOut(f,.3,f.y);if(f.down>9)foes.splice(i,1);continue;}
    const dx=T0.x-f.x,dz=T0.z-f.z,d=hyp(dx,dz);if(d>170&&!f.keep){foes.splice(i,1);continue;}if(f.stun>0){f.stun-=dt;f.sp=damp(f.sp,0,8,dt);if(rnd()<dt*12)part(f.x+rnd(-.3,.3),f.y+rnd(.4,1.8),f.z+rnd(-.3,.3),0,1,0,col('#8dffdc'),.12,.3,{k:7});continue;}
    f.sT-=dt;if(f.sT<=0){f.sT=.3;f.see=d<(f.alert?70:24)&&pl.down===undefined&&los(f,T0,1.6,1.1);if(f.see&&!f.alert&&(d<9||abs(angD(f.yaw,Math.atan2(dx,dz)))<1.2)){f.alert=true;for(const q of foes)if(hyp(q.x-f.x,q.z-f.z)<20)q.alert=true;}}
    if(!f.alert){f.sp=damp(f.sp,0,5,dt);f.yaw+=Math.sin(G.t*.5+f.ph)*dt*.4;continue;}
    if(f.see)G.combat=2.5;let mx=0,mz=0;const nx=dx/(d||1),nz=dz/(d||1);if(t.mel){if(d>1.5){mx=nx;mz=nz;}}else if(!f.see||d>t.r*.85){mx=nx;mz=nz;if(f.bl>0){mx=nx*.2+nz*f.sd;mz=nz*.2-nx*f.sd;}}else{const k=d<t.r*.35?-1:0;if(rnd()<dt*.5)f.sd*=-1;mx=nx*k+nz*f.sd*.75;mz=nz*k-nx*f.sd*.75;}
    f.bl=Math.max(0,(f.bl||0)-dt);const ml=hyp(mx,mz),v=f.tele>0||f.burst>0?t.v*.25:t.v*(f.see&&!t.mel?.62:1);f.sp=damp(f.sp,ml>.1?v:0,8,dt);if(ml>.1){f.x+=mx/ml*f.sp*dt;f.z+=mz/ml*f.sp*dt;}const h=pushOut(f,.4,f.y);if(h.hit){f.bl=1.2;if(rnd()<.03)f.sd*=-1;}for(const q of foes)if(q!==f&&q.hp>0){const a=f.x-q.x,b=f.z-q.z,e=hyp(a,b);if(e<1.1&&e>.01){f.x+=a/e*dt*2;f.z+=b/e*dt*2;}}
    f.y=damp(f.y,footH(f.x,f.z,f.y+.3),14,dt);f.ph+=f.sp*dt*2.3;f.yaw+=angD(f.yaw,f.see||t.mel?Math.atan2(dx,dz):Math.atan2(mx,mz))*Math.min(1,dt*9);f.pit=Math.atan2((T0.y||0)+.2-f.y,d);
    if(!f.see){f.tele=0;continue;}
    if(t.mel){f.cd-=dt;f.sw=Math.max(0,(f.sw||0)-dt*3);if(d<2.1+(pl.car?1:0)&&f.cd<=0){f.cd=rnd(...t.cd);f.sw=1;SFX.dash();if(d<2.4)hurtPl(t.mel,f.x,f.z);}continue;}
    if(f.burst>0){f.bt-=dt;if(f.bt<=0){f.bt=.12;f.burst--;const m=f.muz,ty=(T0.y||0)+(pl.car?.9:1.15),s=t.bv||44,l=hyp(T0.x-m.x,ty-m.y,T0.z-m.z),ld=l/s*.55,er=.028+(pl.sp>5?.035:0);const X=T0.x+T0.vx*ld-m.x,Y=ty-m.y,Z=T0.z+T0.vz*ld-m.z,q=hyp(X,Y,Z)||1;bolts.push({x:m.x,y:m.y,z:m.z,vx:(X/q+rnd(-er,er))*s,vy:(Y/q+rnd(-er,er)*.6)*s,vz:(Z/q+rnd(-er,er))*s,l:2,d:t.d,c:f.look.neon,big:t.n===1});SFX.bolt(att(f.x,f.z));light(m.x,m.y,m.z,6,f.look.neon,3,.07);}}
    else if(f.tele>0){f.tele-=dt;if(f.tele<=0){f.burst=t.n;f.bt=0;}}else{f.cd-=dt;if(f.cd<=0&&d<t.r*1.7){f.tele=t.tl||.42;f.cd=rnd(...t.cd);}}
  }}

// ── 드론 '반디'
function mkDrone(x,z,o={}){const d=Object.assign({x,y:16,z,vx:0,vy:0,vz:0,hp:34,cd:rnd(1,3),a:rnd(TAU),stun:0,yaw:0,c:'#5df2c4',police:true,ph:rnd(9)},o);drones.push(d);return d;}
function hurtDrone(d,n,byP){if(d.hp<=0)return;d.hp-=n;if(byP&&d.police)crime(.1);if(d.hp<=0){d.fall=1;if(byP){G.stat.ko++;picks.push({t:'lm',x:d.x,y:d.y,z:d.z,n:rnd(20,45)|0,vy:0,l:40});}d.onDie&&d.onDie();}}
function updDrones(dt){const T0=pp();for(let i=drones.length-1;i>=0;i--){const d=drones[i];if(d.hp<=0){d.vy-=16*dt;d.y+=d.vy*dt;d.x+=d.vx*dt;d.z+=d.vz*dt;d.yaw+=dt*9;if(rnd()<.5)part(d.x,d.y,d.z,0,.5,0,col('#6b666c'),.5,.8,{sm:1,gr:1});if(d.y<=groundH(d.x,d.z,d.y)+.2){boom(d.x,Math.max(d.y,-2)+.1,d.z,3,18,false);drones.splice(i,1);}continue;}
    if(d.police&&!lvl()){d.y+=dt*9;if(d.y>60)drones.splice(i,1);continue;}const q=G.unseen>3&&d.police?{x:G.lx+Math.cos(G.t*.4+d.a)*22,z:G.lz+Math.sin(G.t*.4+d.a)*22,y:0}:T0;d.a+=dt*.35;const R=G.unseen>3&&d.police?2:12,tx=q.x+Math.cos(d.a)*R,tz=q.z+Math.sin(d.a)*R,ty=(q.y||0)+7+Math.sin(G.t*1.3+d.ph)*1.1,mv=pl.car?(pl.car.sp.fly?41:31):15;
    let ax=tx-d.x,az=tz-d.z,al=hyp(ax,az)||1;const sp=Math.min(mv,al*1.4);d.vx=damp(d.vx,ax/al*sp,2.2,dt);d.vz=damp(d.vz,az/al*sp,2.2,dt);const h=rayCity(d.x,d.y,d.z,d.vx/20,0,d.vz/20,20);d.vy=damp(d.vy,h<16?11:clamp((ty-d.y)*1.4,-14,pl.car&&pl.car.sp.fly?19:9),3,dt);d.x+=d.vx*dt;d.y=Math.max(2.4,d.y+d.vy*dt);d.z+=d.vz*dt;pushOut(d,.7,d.y,.6);d.yaw=damp(d.yaw,d.yaw+angD(d.yaw,Math.atan2(T0.x-d.x,T0.z-d.z)),6,dt);
    const ds=hyp(T0.x-d.x,T0.z-d.z);d.cd-=dt;if(d.cd<=0&&ds<30&&(d.police?G.unseen<1:true)&&pl.down===undefined){d.cd=rnd(1.5,2.7);const Y=(T0.y||0)+1-d.y,l=hyp(ds,Y),s=30;bolts.push({x:d.x,y:d.y-.2,z:d.z,vx:(T0.x-d.x)/l*s+rnd(-1,1),vy:Y/l*s,vz:(T0.z-d.z)/l*s+rnd(-1,1),l:2.5,d:6,c:d.c});SFX.bolt(att(d.x,d.z)*.8);G.combat=2;}}}

// ── 야경대 추적
function copAI(c,dt){const l=lvl(),T0=G.unseen>3?{x:G.lx+Math.cos(c.id)*20,z:G.lz+Math.sin(c.id)*20}:pp();if(!l){c.siren=false;c.ai=null;c.mode='panic';c.idle=2;c.police=false;c.foe=null;return;}const d=navTo(c,T0,pl.car?(WI===2?54:44)+l*3:26,dt);c.boost=d>60&&l>2;
  if(!pl.car&&d<17&&!c.out&&G.unseen<2){halt(c);if(foes.filter(f=>f.cop&&f.hp>0).length>=[0,2,3,5,7,8][l])return;if(hyp(c.vx,c.vz)<2.5){c.out=true;c.driver=false;c.mode='phys';c.ai=null;const f=fwd(c);for(const s of[-1,1]){const q=mkFoe(l>3&&s>0?'heavy':'cop',c.x+f[1]*2*s,c.z-f[0]*2*s);q.alert=true;q.cop=true;}}}}
function police(dt){const l=lvl();if(!G.heat){G.unseen=0;return;}const T0=pp();if(G.lx===undefined){G.lx=T0.x;G.lz=T0.z;}let see=false;const sees=(o,r,h)=>hyp(o.x-T0.x,o.z-T0.z)<r&&los(o,T0,h,1);G.seeT=(G.seeT||0)-dt;if(G.seeT<=0){G.seeT=.3;for(const d of drones)if(d.police&&d.hp>0&&sees(d,44,0))see=true;if(!see&&T0.y<22)for(const c of cars)if(c.police&&c.hp>0&&c.emp<=0&&c.driver&&sees(c,62,1.2)){see=true;break;}if(!see)for(const f of foes)if(f.cop&&f.hp>0&&f.stun<=0&&f.see){see=true;break;}G.seeN=see;}
  if(G.seeN){G.unseen=Math.max(0,G.unseen-dt*8);G.lx=T0.x;G.lz=T0.z;}else G.unseen+=dt;
  if(G.unseen>6&&!G.heatHold){G.heat=Math.max(0,G.heat-dt*(.12+.04*l));if(!lvl()&&G.heat<.45){if(l||G.heat>0){if(G.wasHot){toast('따돌렸다',COP()+'가 추적을 접었다');SFX.win();}G.wasHot=false;}G.heat=0;return;}}if(l)G.wasHot=true;
  G.polT=(G.polT||0)-dt;if(G.polT>0||!l||G.unseen>2)return;G.polT=2.2;const nd=drones.filter(d=>d.police&&d.hp>0).length,nc=cars.filter(c=>c.police&&c.hp>0&&c.driver).length+(pl.car?0:foes.filter(f=>f.cop&&f.hp>0).length/2),S0=G.unseen>2?{x:G.lx,z:G.lz}:T0;
  if(nd<[0,1,1,2,3,4][l]){const a=rnd(TAU);mkDrone(S0.x+Math.cos(a)*62,S0.z+Math.sin(a)*62,{y:26});}
  if(nc<[0,0,2,3,4,5][l])for(let k=0;k<14;k++){const a=rnd(TAU),R=rnd(95,170),i=nearI(S0.x+Math.cos(a)*R),j=nearI(S0.z+Math.sin(a)*R),x=L(i),z=L(j),d=hyp(x-T0.x,z-T0.z);if(d<80||d>230||!nodeOK(i,j)||cars.some(c=>hyp(c.x-x,c.z-z)<9))continue;mkCar(WORLDS[WI].cop,x,z,Math.atan2(T0.x-x,T0.z-z),{mode:'cop',ai:copAI,police:true,driver:true,siren:true,paint:l>3?'#d9e0e4':['#22393a','#f4f7f8','#e9eef2'][WI],neon:WI===2?'#3f8dff':'#5df2c4',hpMul:l>3?1.6:1});break;}}

// ── 마지막 상대: 인공태양 '백야호'
let boss=null;
function mkBoss(x,z){boss={kind:WI,tr:[],ox:x,oz:z,x,y:46,z,hp:1500,max:1500,shield:1,stun:0,t:0,st:'in',a:0,rot:0,vx:0,vz:0};}
function hurtBoss(d){if(!boss||boss.hp<=0)return;const k=boss.stun>0?1.6:.16;boss.hp-=d*k;if(boss.stun<=0&&rnd()<.2)burst(boss.x+rnd(-3,3),boss.y+rnd(-3,3),boss.z+rnd(-3,3),6,6,col('#eaf4ff'),.2,.3,{k:7});if(boss.hp<=0){boss.hp=0;boss.t=0;boss.st='die';SFX.boom(1);}}
function updBoss(dt){const b=boss;if(!b)return;b.t+=dt;b.rot+=dt*(b.stun>0?.15:.8+(1-b.hp/b.max));const T0=pp(),ph=b.hp<b.max*.5;
  if(b.st==='die'){b.y-=dt*3.2;if(rnd()<dt*9)boom(b.x+rnd(-4,4),b.y+rnd(-3,3),b.z+rnd(-4,4),2,0,true);if(b.t>4){for(let i=0;i<6;i++)firework(b.x+rnd(-6,6),b.y+rnd(0,8),b.z+rnd(-6,6),0);boss=null;}return;}
  if(b.stun>0){b.stun-=dt;b.y=damp(b.y,6.4,2,dt);b.st='st';if(rnd()<dt*30)part(b.x+rnd(-4,4),b.y+rnd(-4,4),b.z+rnd(-4,4),0,2,0,col('#8dffdc'),.3,.4,{k:7});if(b.stun<=0){b.shield=1;b.st='mv';b.t=0;SFX.on();}return;}
  const hx=b.kind===2?b.ox+Math.sin(G.t*.5)*22:b.kind?b.ox:city.tower.x+Math.sin(G.t*.23)*15,hz=b.kind===2?b.oz+Math.cos(G.t*.5)*17:b.kind?b.oz:city.tower.z+6+Math.cos(G.t*.31)*7;{const k2=b.kind===2?2.4:1;b.x=damp(b.x,hx,k2,dt);b.z=damp(b.z,hz,k2,dt);b.y=damp(b.y,15+Math.sin(G.t)*(b.kind===2?3.4:1.2),1.2,dt);}
  if(b.st==='in'||b.st==='mv'||b.st==='st'){if(b.t>(ph?1.3:2.2)&&b.y<20){b.t=0;b.st=pick(['beam','ring','ring',drones.length<3?'dr':'beam']);b.k=0;b.tx=T0.x;b.tz=T0.z;}}
  else if(b.st==='beam'){if(b.t<1.05){b.tx=damp(b.tx,T0.x,5,dt);b.tz=damp(b.tz,T0.z,5,dt);}else{const v=ph?8.2:6.4,dx=T0.x-b.tx,dz=T0.z-b.tz,l=hyp(dx,dz)||1;b.tx+=dx/l*Math.min(l,v*dt);b.tz+=dz/l*Math.min(l,v*dt);G.shake=Math.max(G.shake,.2);light(b.tx,1.5,b.tz,13,'#ffd9a0',2,.1);burst(b.tx,.2,b.tz,3,8,col('#eaf4ff'),.3,.4,{k:7,up:.6,g:9});if(l<2.1)hurtPl(48*dt,b.tx,b.tz);if(!(b.sn>0)){b.sn=.2;noise(.25,.3,'bandpass',1800,600);}b.sn-=dt;}if(b.t>(ph?5:3.8)){b.st='mv';b.t=0;}}
  else if(b.st==='ring'){if(b.t>.7+b.k*.55){b.k++;const n=ph?20:14;SFX.shot(1,.5);for(let i=0;i<n;i++){const a=i/n*TAU+b.k*.2,s=15,dy=b.y-1.1,R=hyp(T0.x-b.x,T0.z-b.z)||9;bolts.push({x:b.x+Math.cos(a)*3,y:b.y-1,z:b.z+Math.sin(a)*3,vx:Math.cos(a)*s,vy:-(dy-1)/Math.max(R,9)*s,vz:Math.sin(a)*s,l:4,d:11,c:'#eaf4ff',big:1});}if(b.k>(ph?4:2)){b.st='mv';b.t=0;}}}
  else if(b.st==='dr'){for(let i=0;i<(ph?3:2);i++)mkDrone(b.x+rnd(-4,4),b.z+rnd(-4,4),{y:b.y,police:false,c:'#eaf4ff'});b.st='mv';b.t=0;}}

// ── 줍는 것
function updPicks(dt){const T0=pp(),mg=pl.car?6:4;for(let i=picks.length-1;i>=0;i--){const p=picks[i];p.l-=dt;const dx=T0.x-p.x,dy=(T0.y||0)+1-p.y,dz=T0.z-p.z,d=hyp(dx,dy,dz);if(d<mg){const s=16*dt/d;p.x+=dx*s;p.y+=dy*s;p.z+=dz*s;}else{p.vy-=12*dt;p.y+=p.vy*dt;const g=groundH(p.x,p.z,p.y+.3)+.5;if(p.y<g){p.y=g;p.vy=0;}}if(d<1.1+(pl.car?1:0)){if(p.t==='lm'){G.lm+=p.n;SFX.pick();}else if(p.t==='hp'){pl.hp=Math.min(maxHp(),pl.hp+p.n);SFX.pick();}picks.splice(i,1);}else if(p.l<=0)picks.splice(i,1);}
  city.shards.forEach((s,i)=>{if(G.shards.includes(i))return;const d=hyp(s[0]-T0.x,s[1]-(T0.y+.8),s[2]-T0.z);if(d<(pl.car?3.4:1.9)){G.shards.push(i);G.lm+=150;SFX.shard();burst(s[0],s[1],s[2],40,8,col('#ffe9b0'),.18,1,{k:7});const n=G.shards.length;const N0=city.shards.length;toast(['빛조각 ','햇살조각 ','등불조각 '][WI]+n+'/'+N0,n===N0?'전부 모았다! 5000 루멘과 최대 전하':n%10===0?'1000 루멘 보너스':'+150 루멘');if(n===N0)G.lm+=5000;else if(n%10===0)G.lm+=1000;save();}});}

// ── 주인공 움직임
function updPlayer(dt){
  pl.fireT-=dt;pl.inv-=dt;pl.dashCd-=dt;pl.recoil=Math.max(0,pl.recoil-dt*7);pl.aimT-=dt;if(pl.rel>0){pl.rel-=dt;if(pl.rel<=0)pl.mag[pl.wep]=WEP[pl.wep].mag;}
  if(pl.down===undefined){pl.en=Math.min(maxEn(),pl.en+dt*(7+G.up.reg*3.5));if(G.t-(pl.hurtT||-99)>6)pl.hp=Math.min(maxHp(),pl.hp+dt*7);}
  if(pl.down!==undefined){pl.down+=dt;pl.sp=0;G.dieT-=dt;if(G.dieT<=0)revive();pl.vx*=.9;pl.vz*=.9;return;}
  if(hit('emp')){if(!G.empOn){SFX.no();toast('','소등은 아직 배우지 않았다');}else if(pl.en>=50){pl.en-=50;doEmp(pp().x,pp().z,empR());}else SFX.no();}
  for(let i=0;i<5;i++)if(hit('w'+i)&&pl.has[i]&&pl.wep!==i){pl.wep=i;pl.rel=0;pl.fireT=.2;SFX.reload();}if(hit('wep')){let i=pl.wep;do i=(i+1)%5;while(!pl.has[i]);if(i!==pl.wep){pl.wep=i;pl.rel=0;SFX.reload();}}
  if(hit('rel')&&pl.mag[pl.wep]<WEP[pl.wep].mag&&pl.rel<=0){pl.rel=WEP[pl.wep].rel;SFX.reload();}
  if(hit('bird'))callBird();if(hit('use'))useKey();if(hit('radio')){setStation(AU.st+1);zone(STN[AU.st],'');}
  if(pl.car){const c=pl.car;pl.x=c.x;pl.y=c.y;pl.z=c.z;pl.vx=c.vx;pl.vz=c.vz;pl.sp=0;c.steer=damp(c.steer,clamp(-inp.mx,-1,1),inp.mx?9:13,dt);c.thr=Math.max(inp.gas,TCH.on?0:clamp(inp.my));c.brk=Math.max(inp.brake,TCH.on?0:clamp(-inp.my));c.hb=inp.hand&&!c.sp.fly;c.lift=c.sp.fly?inp.lift:0;inp.hit.dash=false;if(c.sp.fly)inp.hit.jump=false;
    c.boosting=c.boost=inp.sprint&&pl.en>3&&c.thr>0&&c.emp<=0;if(c.boost){pl.en-=dt*(c.sp.fly?10:15);G.ab=damp(G.ab,1,5,dt);}
    if(hit('jump')&&G.up.jump&&c.onG&&pl.en>=15){pl.en-=15;c.vy=9.5;c.y+=.12;SFX.dash();burst(c.x,c.y+.2,c.z,26,8,col(c.neon),.3,.45,{k:6,up:-.4});}if(hit('horn')){c.sp.mount?SFX.cry():SFX.horn();for(const p of peds)if(hyp(p.x-c.x,p.z-c.z)<16){p.fear=2.5;p.fx=c.x;p.fz=c.z;}}if(inp.fire)fire();return;}
  // 걷기
  const cy=ca.yaw,mxl=Math.min(1,hyp(inp.mx,inp.my)),dx=Math.sin(cy)*inp.my-Math.cos(cy)*inp.mx,dz=Math.cos(cy)*inp.my+Math.sin(cy)*inp.mx,dl=hyp(dx,dz)||1;pl.aim=damp(pl.aim,inp.aim?1:0,14,dt);const comb=inp.aim||inp.fire||pl.aimT>0;
  const top=(pl.gl?12:inp.aim?3.1:inp.sprint&&!inp.fire?8.4:5.1)*mxl,ac=pl.onG?14:3.5;if(pl.dashT>0){pl.dashT-=dt;if(rnd()<.8)rings.gh=1;}else{pl.vx=damp(pl.vx,dx/dl*top,ac,dt);pl.vz=damp(pl.vz,dz/dl*top,ac,dt);}
  if(hit('dash')&&pl.dashCd<=0&&pl.en>=16){pl.en-=16;pl.dashCd=.45;pl.dashT=.17+G.up.dash*.07;pl.inv=.3;const a=mxl>.1?Math.atan2(dx,dz):pl.yaw;pl.vx=Math.sin(a)*27;pl.vz=Math.cos(a)*27;if(!pl.onG)pl.vy=Math.max(pl.vy,2);SFX.dash();pl.gh=[];G.ab=.7;}
  if(pl.dashT>0){pl.gh.push({x:pl.x,y:pl.y,z:pl.z,yaw:pl.yaw,l:.32,ph:pl.ph});}if(pl.gh){for(const g of pl.gh)g.l-=dt;pl.gh=pl.gh.filter(g=>g.l>0);}
  if(hit('jump')){if(pl.onG){pl.vy=7.6;pl.onG=false;pl.jumps=1;SFX.jump();}else if(pl.jumps<2&&pl.en>=8){pl.en-=8;pl.jumps=2;pl.vy=7.6;SFX.dash();burst(pl.x,pl.y+.1,pl.z,16,5,col('#fff1c9'),.2,.35,{k:6,up:-.5});}}
  if(pl.dashT>0)pl.vy=Math.max(pl.vy,0);else pl.vy-=20*dt;{const w=pl.gl,hold=KEYS.Space||TCH.h.jump||pads.a;pl.gl=!pl.onG&&pl.dashT<=0&&(pl.glA?pl.vy<1:!!hold&&pl.vy<-5);if(pl.gl){if(!w)SFX.jump();if(pl.vy<-6)pl.vy=damp(pl.vy,-6,9,dt);pl.muz.set(pl.x,pl.y+1.3,pl.z);}}pl.x+=pl.vx*dt;pl.z+=pl.vz*dt;const g=groundH(pl.x,pl.z,pl.y+.05);const was=pl.onG;pl.y+=pl.vy*dt;
  if(pl.y<=g||(was&&pl.vy<=0&&g>pl.y-.4&&g>-1)){if(pl.vy<-13)hurtPl((-pl.vy-13)*4,pl.x,pl.z);if(!was&&pl.vy<-5)SFX.step();pl.y=g;pl.vy=0;pl.onG=true;pl.jumps=0;pl.gl=pl.glA=false;}else pl.onG=false;
  if(pl.y<-4.1){SFX.splash();burst(pl.x,-2.6,pl.z,24,7,col('#9fd8e0'),.4,.9,{up:1,g:12,k:.8});sink();return;}
  pushOut(pl,.36,pl.y,1.7);for(const c of cars)if(abs(c.y-pl.y)<1.4){const f=fwd(c),x=pl.x-c.x,z=pl.z-c.z,a=x*f[0]+z*f[1],s=x*f[1]-z*f[0],px=c.sp.l+.32-abs(a),ps=c.sp.w+.32-abs(s);if(px>0&&ps>0){if(ps<px){pl.x+=f[1]*sgn(s)*ps;pl.z-=f[0]*sgn(s)*ps;}else{pl.x+=f[0]*sgn(a)*px;pl.z+=f[1]*sgn(a)*px;}}}
  pl.sp=hyp(pl.vx,pl.vz);pl.ph+=Math.min(pl.sp,9)*dt*2.15;const sk=Math.floor(pl.ph/PI);if(sk!==pl.step&&pl.onG&&pl.sp>1){pl.step=sk;SFX.step();if(U.uRain.value>.4)burst(pl.x,pl.y+.05,pl.z,3,1.6,col('#8f98a8'),.09,.25,{k:1.2,up:1,g:9});}
  const wy=comb?ca.yaw:pl.sp>.6?Math.atan2(pl.vx,pl.vz):pl.yaw;pl.yaw+=angD(pl.yaw,wy)*Math.min(1,dt*(comb?18:10));if(pl.roll>0){pl.roll+=dt*1.6;if(pl.roll>=1)pl.roll=0;}
  if(inp.fire)fire();if(pl.mag[pl.wep]<=0&&pl.rel<=0&&pl.fireT<=0){pl.rel=WEP[pl.wep].rel;SFX.reload();}
}
// ── 카메라
const groundLow=(x,z)=>z<-ISL?HILL(x,z):WI===2?base3(x,z)<-1?-2.7:0:z>SHORE?base2(x,z):inRiver(x)?-2.7:0;
const ca={yaw:PI,pitch:-.1,d:4,free:0,x:0,y:2,z:0,snap:true,fov:62,far:0};
function updCam(dt){
  const c=pl.car,sn=ca.snap;ca.yaw-=inp.lx;ca.pitch=clamp(ca.pitch-inp.ly,-1.15,1.1);if(abs(inp.lx)+abs(inp.ly)>.0005)ca.free=1.7;inp.lx=inp.ly=0;if(hit('cam'))ca.far=(ca.far+1)%3;
  let tx,ty,tz,d,off=0,fv=62;if(c){ca.free-=dt;const v=vfOf(c),sp=hyp(c.vx,c.vz);if(ca.free<=0){const h=sp>5&&v>0?c.yaw+clamp(angD(c.yaw,Math.atan2(c.vx,c.vz)),-.6,.6)*.55:c.yaw;ca.yaw+=angD(ca.yaw,h)*(1-Math.exp(-(2+sp*.05)*dt));ca.pitch=damp(ca.pitch,c.sp.fly?-.2+clamp(c.vy*.011,-.26,.2):-.17+clamp(c.pitch,-.2,.2)*.6,2.2,dt);}
    tx=c.x;ty=c.y+(c.sp.mount?2.5:c.sp.fly?1.6:c.sp.l>3?2.6:c.sp.bike?1.15:1.35);tz=c.z;d=(c.sp.l*1.25+(c.sp.bike?3.1:c.sp.mount?6.4:c.sp.fly?4.8:3.5))*[1,1.4,.72][ca.far]*(cam.aspect<1.25?1.35:1)+sp*.022;fv=62+clamp(sp/55)*16+(c.boost?7:0);}
  else{const a=pl.aim;tx=pl.x;ty=pl.y+lerp(1.55,1.62,a);tz=pl.z;d=lerp([3.5,5,2.4][ca.far]*(cam.aspect<1.25?1.25:1),1.7,a);off=lerp(.5,.52,a);fv=lerp(62,47,a)+(pl.sp>7?5:0);if(pl.down!==undefined){ty-=.7;d=4.6;off=0;}}
  const k=c?14:22;ca.x=sn?tx:damp(ca.x,tx,k,dt);ca.y=sn?ty:damp(ca.y,ty,c?9:14,dt);ca.z=sn?tz:damp(ca.z,tz,k,dt);if(c){ca.x=lerp(ca.x,tx,.75);ca.z=lerp(ca.z,tz,.75);}
  const cp=Math.cos(ca.pitch),fx=Math.sin(ca.yaw)*cp,fy=Math.sin(ca.pitch),fz=Math.cos(ca.yaw)*cp,rx=-Math.cos(ca.yaw),rz=Math.sin(ca.yaw);let ox=ca.x,oy=ca.y,oz=ca.z;if(off){const h=rayCity(ox,oy,oz,rx,0,rz,off+.3);const o=Math.min(off,Math.max(0,h-.3));ox+=rx*o;oz+=rz*o;}
  let h=rayCity(ox,oy,oz,-fx,-fy,-fz,d+.35);h=Math.max(.35,h-.35);ca.d=sn?h:h<ca.d?h:damp(ca.d,h,5,dt);ca.snap=false;
  const sh=G.shake*G.shake*.22,t=G.t*31;cam.position.set(ox-fx*ca.d+Math.sin(t)*sh,Math.max(HILL?Math.max(-2.7,groundLow(ox-fx*ca.d,oz-fz*ca.d))+.3:.22,oy-fy*ca.d+Math.sin(t*1.31)*sh),oz-fz*ca.d+Math.sin(t*.87)*sh);cam.up.set(0,1,0);cam.lookAt(cam.position.x+fx,cam.position.y+fy,cam.position.z+fz);cam.rotateZ(Math.sin(t*.7)*sh*.12+(c&&c.sp.bike?-c.roll*.16:0));
  ca.fov=damp(ca.fov,fv,6,dt);if(abs(cam.fov-ca.fov)>.02){cam.fov=ca.fov;cam.updateProjectionMatrix();}G.shake=Math.max(0,G.shake-dt*1.7);
}
