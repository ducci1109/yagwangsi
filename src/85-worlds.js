// ───────────────────────── 8-2. 도시 등록과 이동, 윤슬시 이야기 ─────────────────────────
Object.assign(WHO,{o:['노을 할머니','#e8a33c'],p:['다온','#2fa7a0'],s:['모래','#ff8a6b'],g:['정오회 방송','#ffd24a'],k:['삿갓 두목','#d8568a']});
Object.assign(FACE,{
  o:'<path d="M12 28q0-18 14-18t14 18l-2 12H14z" fill="#e9e4dc"/><circle cx="26" cy="9" r="6" fill="#e9e4dc"/><path d="M16 24h20v10q0 9-10 10-10-1-10-10z" fill="#e0b48c"/><path d="M18 29h6M28 29h6" stroke="#6a4634" stroke-width="2"/><circle cx="21" cy="29" r="5" fill="none" stroke="#e8a33c" stroke-width="2"/><circle cx="31" cy="29" r="5" fill="none" stroke="#e8a33c" stroke-width="2"/><path d="M22 38q4 3 8 0" stroke="#8a4a38" stroke-width="2" fill="none"/>',
  p:'<path d="M4 20Q26-8 48 20z" fill="#2fa7a0"/><path d="M4 20Q15 8 26 20Q37 8 48 20" fill="#fff8ea"/><path d="M16 24h20v10q0 9-10 11-10-2-10-11z" fill="#f0c8a4"/><path d="M14 22h24v5H14z" fill="#4a2c22"/><path d="M20 31h3M29 31h3M23 38h6" stroke="#3a1c14" stroke-width="2"/>',
  s:'<path d="M14 18q12-12 24 0v6H14z" fill="#e2b03e"/><path d="M15 22h22v12q0 9-11 11-11-2-11-11z" fill="#b97f58"/><path d="M14 26h11v6H14zM27 26h11v6H27zM25 28h2" fill="#26333a" stroke="#ff8a6b" stroke-width="1.5"/><path d="M21 38q5 4 10 0" stroke="#fff" stroke-width="2.5" fill="none"/>',
  g:'<circle cx="26" cy="26" r="11" fill="#ffd24a"/><path d="M26 4v7M26 41v7M4 26h7M41 26h7M10 10l5 5M37 37l5 5M42 10l-5 5M15 37l-5 5" stroke="#ffd24a" stroke-width="4"/><path d="M26 19v7h5" stroke="#5a3a10" stroke-width="2.5" fill="none"/>',
  k:'<path d="M3 24L26 6l23 18z" fill="#d8568a"/><path d="M26 6l8 18H18z" fill="#fff8ea"/><path d="M16 24h20v10q0 9-10 11-10-2-10-11z" fill="#d9a77e"/><path d="M19 29l5 2M33 29l-5 2M22 38h8" stroke="#3a1c14" stroke-width="2.5"/>'});
const SUNNY=()=>pick(['#e8573f','#f4b400','#2f8f9d','#d8568a','#7a5cc0']);
Object.assign(FT,{
  hat:{hp:60,v:4.8,r:23,n:3,d:8,cd:[1,2.1],lk:()=>newLook({hat:4,neon:SUNNY(),top:pick(['#f3eadb','#e9d9bd','#c9dfe0']),leg:pick(['#6a5a48','#4c6a72']),coat:rnd()<.5,umb:false,bag:false})},
  hatd:{hp:85,v:6.9,r:1.9,mel:15,cd:[.75,1.1],lk:()=>newLook({hat:4,neon:SUNNY(),top:'#8a4a3a',leg:'#4a3a32',coat:false,umb:false,bag:false,h:1.06})},
  noon:{hp:110,v:4.8,r:27,n:4,d:9,cd:[1,1.9],lk:()=>newLook({hat:2,neon:'#fff3c4',top:'#e9dfc9',leg:'#8a7550',armor:'#f0bf4a',coat:false,umb:false,bag:false})},
  noonh:{hp:290,v:3.1,r:31,n:1,d:32,bv:62,tl:1,cd:[2.1,3],lk:()=>newLook({hat:2,neon:'#ff7a3a',top:'#b98a3a',leg:'#6a5230',armor:'#ffd35c',coat:false,umb:false,bag:true,h:1.24})}});

const MISS=[MIS,[
 {t:'맑은 날의 배달',at:()=>({x:-HALF-12,z:20}),win:1200,*run(){
   talk([['h','받는 곳, 윤슬시 해시계광장. 보내는 사람은… 만석 할아버지?'],['m','도착했냐. 눈부시지? 거긴 해가 안 진 지 삼 년째다.'],['h','삼 년이요? 여기 사람들은 언제 자요?'],['m','그걸 물어볼 사람한테 가는 편지다. 시계지기 노을을 찾아라.']]);
   const t=city.tower;yield*goTo('해시계광장의 노을 할머니에게 편지 배달하기',t.x,t.z,{r:9,stop:true});SFX.pick();
   yield*say([['o','만석이 글씨구나. 이 도시로 오는 배달부는 오랜만이야.'],['h','저 큰 탑이 해시계예요? 그림자가 꼼짝도 안 하네요.'],['o','정오회가 하늘에 거울을 띄워서 해를 붙잡아 뒀지. 쉬는 시간이 없으면 다들 더 일하니까.'],['o','얘야, 그늘 한 조각만 배달해 주겠니?']]);}},
 {t:'그늘 도둑',at:()=>city.clinics[0],win:1800,*run(){
   yield*say([['p','노을 할머니가 보낸 사람 맞죠? 저는 다온. 양산을 만들어요.'],['p','삿갓파가 해변 양산을 싹 걷어 가서 그늘을 돈 받고 팔아요. 한 시간에 삼백 루멘!'],['h','그늘세라니. 빛 사용료 다음은 그거네요.']]);
   const q=squad(-200,SHORE+32,['hat','hat','hatd','hat','hatd','hat','hat']);yield*goTo('모래사장으로 가기',-200,SHORE+30,{r:44});talk([['k','양산 없는 놈이 어딜 들어와? 그늘은 유료다!']]);yield*fight('삿갓파 전부 기절시키기',q);
   const b=squad(-160,SHORE+26,['hatd','hat','noonh','hat'],true);b[2].look=FT.hat.lk();b[2].look.h=1.2;b[2].look.neon='#d8568a';talk([['k','내 그늘에서 나가!']]);yield*fight('삿갓 두목 기절시키기',b);
   yield*say([['h','양산 돌려줬어요. 두목이 이상한 말을 하던데요. 풍차가 멈춰야 돈이 된다고.'],['p','풍차가 멈추면 바람이 없고, 바람이 없으면 구름도 안 오죠. 모래한테 가 보세요. 언덕 일은 걔가 알아요.']]);}},
 {t:'멈춘 풍차',at:()=>city.garages[0],win:2400,*run(){
   const T3=[city.mills[2],city.mills[3],city.mills[8]];for(const m of T3)m.on=false;
   yield*say([['s','왔네! 나 모래. 서핑도 하고 정비도 해.'],['s','언덕 풍차 세 대에 누가 잠금 장치를 달았어. 네 등불 팔로 하나씩 깨워 줘.'],['h','언덕길로 올라가면 되죠?'],['s','날아가도 되고! 근처에 금색 드론이 도니까 조심해.']]);
   while(T3.some(m=>!m.on)){const m=T3.filter(m=>!m.on).sort((a,b)=>hyp(a.x-pp().x,a.z-pp().z)-hyp(b.x-pp().x,b.z-pp().z))[0],gy=hillY(m.x,m.z+7);if(!G.mark||G.mark.x!==m.x){mark(m.x,m.z+7,gy,6);m.k=0;}
     const k=hyp(pp().x-m.x,pp().z-m.z-7)<7&&abs(pp().y-gy)<5&&hyp(pp().vx,pp().vz)<9;if(k){m.k+=G.dt;if(!m.dr){m.dr=true;for(let i=0;i<3;i++)mkDrone(m.x+rnd(-24,24),m.z+26,{police:false,c:'#ffd24a',y:gy+16});}if(rnd()<G.dt*20)part(m.x+rnd(-1,1),gy+rnd(1,14),m.z+2.4,0,3,0,col('#ffcf6a'),.3,.6,{k:5});}
     if(m.k>5){m.on=true;m.v=1.5;SFX.shard();toast('풍차가 돈다',T3.filter(m=>!m.on).length?'남은 풍차 '+T3.filter(m=>!m.on).length+'대':'바람이 불기 시작했다');mark();}
     obj(this.t,k?'풍차 깨우는 중. 원 안에서 버티기':'멈춘 풍차 앞 원으로 가기',k?Math.floor(m.k/5*100)+'%':'남은 풍차 '+T3.filter(m=>!m.on).length+'대');yield;}
   mark();yield*say([['s','봤어? 구름이 움직여! 삼 년 만에 처음이야.'],['g','시민 여러분, 허가되지 않은 바람이 감지되었습니다. 창문을 닫고 업무를 계속하십시오.'],['h','바람도 허가를 받아야 해요?']]);}},
 {t:'금빛 배달기',at:()=>city.clinics[3],win:3000,*run(){
   yield*say([['p','정오회가 거울 조종 열쇠를 배달기에 실어서 하늘로 돌리고 있어요. 땅에 안 내려와요.'],['h','배달 물건을 가로채는 건 처음인데.'],['p','계속 바짝 붙어 있으면 신호를 훔칠 수 있어요. 쏴서 떨어뜨려도 되고요!']]);
   const g={ty:'gold',x:0,y:26,z:0,hp:900,mx:900,r:1.9,on:true};let a=0,got=0;const pos=q=>[520*Math.sin(q*.9)+90*Math.sin(q*2.3),26+7*Math.sin(q*3.1),430*Math.cos(q*.7)-60];G.targets=[g];G.props.push(g);g.onDie=()=>{g.on=false;};
   {const p=pp();let bd=1e9;for(let q=0;q<60;q+=.2){const[x,,z]=pos(q),d=abs(hyp(x-p.x,z-p.z)-150);if(d<bd){bd=d;a=q;}}}
   while(g.on&&got<9){const p=pp(),d=hyp(g.x-p.x,g.z-p.z),v=d>230?13:d>90?23:31;const[x0,,z0]=pos(a),[x1,,z1]=pos(a+.01);a+=v*G.dt/(hyp(x1-x0,z1-z0)/.01);const[x,y,z]=pos(a);g.yaw=Math.atan2(x-g.x,z-g.z);g.x=x;g.y=y;g.z=z;if(!G.mark)mark(x,z,y,0);G.mark.x=x;G.mark.z=z;G.mark.y=y-1;if(d<34)got+=G.dt;else got=Math.max(0,got-G.dt*.25);if(rnd()<.7)part(x,y,z,0,-.5,0,col('#ffd35c'),.35,.7,{k:4});
     obj(this.t,d<34?'붙었다! 신호 훔치는 중':'금빛 배달기에 바짝 붙거나 쏴서 떨어뜨리기','신호 '+Math.floor(got/9*100)+'%, 내구도 '+Math.max(0,Math.ceil(g.hp/g.mx*100))+'%');yield;}
   G.targets=null;g.on=false;burst(g.x,g.y,g.z,50,9,col('#ffd35c'),.2,1,{k:6,g:6});mark();yield*say([['h','열쇠 챙겼어요. 근데 이거, 백야전력 마크가 찍혀 있는데요?'],['o','역시 그랬구나. 한쪽 도시엔 밤을 팔고, 한쪽 도시엔 낮을 판 게야.'],['h','…두 번 화나네.']]);}},
 {t:'거울을 깨라',at:()=>city.garages[4],win:3600,*run(){
   yield*say([['s','거울을 붙들고 있는 탑이 유리정원에 세 개. 경비는 금색 갑옷이야.'],['h','부수면 바로 해가 져요?'],['s','아니, 해시계탑에 큰 게 하나 더 있어. 그래도 이 세 개가 먼저야.']]);
   const S=[[L(14)+34,L(3)+hw(3)+2.5],[L(16)+34,L(6)-hw(6)-2.5],[L(14)+34,L(8)-hw(8)-2.5]].map(([x,z],i)=>({ty:'core',x,y:3.4,z,hp:620,mx:620,r:1.9,on:true,i}));G.targets=S;G.props.push(...S);let n=0;for(const s of S){squad(s.x,s.z,['noon','noon','noon']);s.onDie=()=>{s.on=false;n++;doEmp(s.x,s.z,80,14);};}
   while(n<3){const a=S.filter(s=>s.on).sort((a,b)=>hyp(a.x-pl.x,a.z-pl.z)-hyp(b.x-pl.x,b.z-pl.z))[0];if(!a)break;if(!G.mark||G.mark.x!==a.x)mark(a.x,a.z,0,0);G.mark.y=3;const nr=near(a.x,a.z,50);if(nr&&n>0&&!a.ex){a.ex=true;squad(a.x+6,a.z,n>1?['noonh','noon','hatd','noon']:['noon','noonh'],true);}obj(this.t,nr?'빛나는 핵을 쏴서 거울탑 부수기':'유리정원의 거울탑으로 가기',nr?'핵 '+Math.ceil(a.hp/a.mx*100)+'%':'남은 거울탑 '+(3-n));yield;}
   G.targets=null;mark();yield*say([['s','세 개 다 꺼졌어! 방금 사람들이 그늘에 누워서 웃더라.'],['o','이제 하나 남았다. 해시계탑으로 오렴. 편지에 적힌 대로 하자꾸나.']]);}},
 {t:'멈춘 정오',at:()=>city.clinics[5],win:15000,*run(){
   yield*say([['o','탑 아래 정오회가 심어 둔 기계 꽃이 있어. 이름이 한낮이란다.'],['h','이름은 귀엽네요.'],['o','그 꽃이 해만 바라보는 동안은 아무도 집에 못 간다. 네 소등기로 고개를 숙이게 해 다오.'],['h','어둠 배달, 제 전문이에요.']]);
   const p=city.tower;yield*goTo('해시계광장으로 가기',p.x,p.z,{r:34});talk([['g','정오는 도시의 규칙입니다. 규칙을 지키십시오.']]);yield*fight('정오회 경비 물리치기',squad(p.x,p.z,['noon','noon','noonh','noon','hatd'],true));yield*fight('두 번째 경비 물리치기',squad(p.x,p.z-4,['noonh','noon','noon','noonh','hatd','noon'],true));
   mkBoss(p.x,p.z);boss.hp=boss.max=2100;boss.y=1.5;G.boss=true;talk([['g','한낮이, 개화.'],['h','꽃이 아니라 대포잖아!'],['o','꽃잎이 빛날 땐 단단하다. 가까이서 소등하면 고개를 숙일 게야!']]);while(boss){pl.en=Math.min(maxEn(),pl.en+G.dt*5);if(boss)obj(this.t,boss.stun>0?'고개를 숙였다! 지금 전부 쏟아붓기':'가까이서 소등해 꽃잎 끄기');yield;}
   G.boss=false;obj();clearFoes();yield*wait(1.2);yield*ending2();}}]];
// 두 번째 엔딩: 삼 년 만의 노을
function* ending2(){G.mode='cut';G.slow=1;pl.hp=maxHp();G.heat=0;exitCar(true);const X=-70,Z=SHORE+58;place(X,Z,0);AU.mus0=AU.st;setStation(OFF);document.body.classList.add('cine');let t=0,b=0;
  G.cut=()=>{const k=Math.min(1,t/26),e=k*k*(3-2*k),y=base2(X,Z);pl.x=X;pl.z=Z;pl.y=y;pl.yaw=-.12;pl.vx=pl.vz=0;pl.sp=0;cam.position.set(X+1.7+e*1.2,y+1.6+e*1.1,Z-5.2-e*4.5);cam.up.set(0,1,0);cam.lookAt(X-1.6-e*3,y+2.1+e*2.2,Z+12);if(cam.fov!==56){cam.fov=56;cam.updateProjectionMatrix();}};
  const T1=[[1.2,'h','할머니, 그림자가 움직여요.'],[6.5,'o','그래. 이제야 오후구나.'],[11,'h','하늘이 이런 색도 있었네.'],[15.5,'p','다들 하던 일을 놓고 바다로 나왔어요. 아무도 안 말려요.'],[20.5,'o','노을. 내 이름이 이 시간이란다. 삼 년을 기다렸어.'],[25.5,'h','만석 할아버지한테 답장 배달해 드릴게요. 천천히 가도 되죠?']];let n=0;
  while(t<32){t+=G.dt;const k=smooth(1,19,t);sunAt(k,false);if(b<3&&k>[.3,.65,.97][b]){b++;bakeSun(WS[1],U.uSun.value);}if(n<T1.length&&t>T1[n][0]){talk([[T1[n][1],T1[n][2]]]);n++;}yield;}
  toast('윤슬시','낮도 밤도, 끝나야 다시 온다. 두 도시를 달려 줘서 고마워!',7);t=32;let q=0;while(q<5){q+=G.dt;yield;}SFX.on();document.body.classList.remove('cine');setStation(AU.mus0??3);G.cut=null;G.mode='play';ca.yaw=0;ca.snap=true;G.duskHint=G.t+9;}
// 해의 자리: 0 한낮, 1 노을
const SUN0=new V3(-.355,.616,.70).normalize(),SUN1=new V3(-.17,.105,.98).normalize();
function sunAt(k,bake=true){U.uDusk.value=k;U.uSun.value.copy(SUN0).lerp(SUN1,k).normalize();U.uSunC.value.set(lerp(2.5,2.5,k),lerp(2.25,1.02,k),lerp(1.85,.36,k));if(bake&&WS[1])bakeSun(WS[1],U.uSun.value);}
let RACE=RACE1;
const hillP=z=>({x:pathX(z),z,y:hillY(pathX(z),z)});
const RACES=[RACE1,[
  {n:'해변 달리기',s:()=>[L(5)+34,L(18),PI/2],p:()=>[[8,18],[12,18],[15,18],[18,18],[18,14],[14,14],[10,14],[5,14],[5,18]]},
  {n:'윤슬 비행',fly:1,s:()=>[0,L(0)+26,0],p:()=>[[9,3,46],[12.5,6,30],[12.5,10,17],[12.5,15,20],[9,17,42],[4,15,64],[3,9,52],[7,7.4,96],[9,0.4,44]]},
  {n:'언덕 일주',s:()=>[L(17),L(9)+30,PI],p:()=>[[17,4],[17,0],[13,0],[9,0],hillP(-985),hillP(-1090),hillP(-1200),hillP(-1290),hillP(-1200),hillP(-1090),hillP(-985),[9,0],[9,3]]}]];
// ── 도시 목록
const WORLDS=[
  {n:'야광시',NL:12,PIT:84,ISL:536,MAPW:1200,LH,DIST:DIST1,distB:distB1,DECK:[{v:0,Y:8,F:346,E:403},{v:1,Y:15.5,F:262,E:403}],BND:{x0:-760,x1:760,z0:-760,z1:760},gen:genCity,HS:HS1,VS:VS1,fly:900,st:0,sky:'jamjari',cop:'patrol',van:'geobuk',go:'네온이 기다리는 밤의 도시로'},
  {n:'윤슬시',NL:18,PIT:96,ISL:900,MAPW:2960,LH:{x:1e5,z:1e5},DIST:DIST2,distB:distB2,DECK:[{v:0,Y:9,F:684,E:752}],BND:{x0:-1130,x1:1090,z0:-1440,z1:1250},gen:genCity2,HS:HS2,VS:VS2,fly:1300,st:3,sky:'jamjari',cop:'patrol',van:'geobuk',go:'바다 건너, 해가 지지 않는 낮의 도시로'},WORLD3];
const WS=[];
function setVars(w){const c=WORLDS[w];WI=w;DAY=w===1;HILL=w===1?hillY:w===2?hill3:null;LMW=c.LMW||c.MAPW;MCZ=c.MCZ||0;NL=c.NL;HN=NL/2;PIT=c.PIT;HALF=HN*PIT;ISL=c.ISL;MAPW=c.MAPW;LH=c.LH;DIST=c.DIST;distB=c.distB;DECK=c.DECK;BND=c.BND;MIS=MISS[w];RACE=RACES[w];U.uMap.value=1/LMW;U.uTwi.value=w===2?1:0;U.uNite.value=w===2&&WS[2]&&WS[2].nite?1:0;U.uHarb.value.set(...(w===2?[HZ0,HZ1]:[1e6,1e6]));U.uGrid.value.set(PIT,HN,HALF,ISL);U.uDay.value=DAY?1:0;U.uFlyR.value=c.fly;}
async function makeWorld(w){if(WS[w])return;const old=WI,oc=city;setVars(w);const W=WS[w]={},c=WORLDS[w];W.atlas=await drawAtlas(c.HS,c.VS,c.IC);city=newCity();c.gen();W.city=city;Object.assign(W,drawLightMap());if(DAY)bakeSun(W,U.uSun.value);W.mapC=drawMapBase();W.group=new THREE.Group();buildStatic(W.group,W);W.group.visible=false;scene.add(W.group);if(WS[old]&&WS[old]!==W){setVars(old);city=oc;}}
function useWorld(w){setVars(w);const W=WS[w];city=W.city;WS.forEach((q,i)=>{if(q&&q.group)q.group.visible=i===w;});U.uAtlas.value=W.atlas;U.uLM.value=W.lm;U.uTint.value=W.tint;if(W.shd)U.uShd.value=W.shd;gndMat.uniforms.uBlk.value=W.blk;DB.cones=W.cones;DB.ground=W.ground;DB.jelly=W.jelly;mapC=W.mapC;for(const m of[decMat,colMat]){m.blending=DAY?THREE.NormalBlending:THREE.AdditiveBlending;m.needsUpdate=true;}if(w){U.uRain.value=0;U.uMoon.value=.25;U.uWet.value=.62;}else{U.uRain.value=1;G.dry=false;G.rainT=120;U.uMoon.value=G.done?.45:.25;}U.uPower.value=1;U.uFogD.value=[.0032,.00075,.00115][w];G.dz=undefined;G.gps=null;document.body.classList.toggle('day',DAY);}
// ── 이동: 타고 있던 것 그대로 옆 도시로
const clearAll=()=>{cars.length=peds.length=foes.length=drones.length=bolts.length=picks.length=tracers.length=rings.length=0;G.emps.length=0;for(const u of U.uEmp.value)u.w=0;PT.list.length=0;pl.last=null;G.sky=null;G.spot=null;};
const nap=ms=>new Promise(r=>setTimeout(r,ms));
async function travel(how,to){
  if(to===undefined||to===WI)return;
  if(G.trip||G.mode!=='play'&&G.mode!=='map')return;if(G.ms){SFX.no();toast('','임무 중에는 도시를 떠날 수 없다');return;}if(lvl()&&G.seeN){SFX.no();toast('',COP()+'를 먼저 따돌려야 한다');return;}
  G.trip=true;const from=WI,c=pl.car,z0=pp().z,y0=pp().y,car=c&&c.hp>0?{m:c.model,p:c.paint,n:c.neon,h:c.hp/c.maxHp,gid:c.gid,mine:c.mine,mt:c.sp.mount}:null;
  resume();G.mode='trip';relPtr();const e=$('#trip');e.className='full '+['moon','sun','dusk'][to];e.querySelector('h2').textContent=WORLDS[to].n;e.querySelector('p').textContent=WORLDS[to].go;e.hidden=false;SFX.dash();setStation(OFF);await nap(420);
  if(pl.car)exitCar(true);G.heat=0;G.wasHot=false;G.way=null;mark();try{await makeWorld(to);}catch(x){console.error(x);G.mode='play';G.trip=false;e.hidden=true;toast('','길이 막혔다. 다시 시도해 보자');return;}
  clearAll();useWorld(to);sunAt(0,false);if(to===1&&WS[1].sunK){bakeSun(WS[1],U.uSun.value);WS[1].sunK=0;}
  const s=city.gates.find(g=>g.to===from).s,air=how==='air'&&car&&VSPEC[car.m].fly,X=air?s*(ISL+105):s*(HALF+13),yaw=s>0?-PI/2:PI/2,Z=air?clamp(z0,-420,WI===2?80:420):0;place(air?s*(HALF+13):X,air?0:Z,yaw);
  if(car){const q=mkCar(car.m,X,Z,yaw,{mode:'phys',paint:car.p,neon:car.n,mine:car.mine||undefined,gid:car.gid});q.hp=q.maxHp*Math.max(.2,car.h);if(car.gid){const r=G.gar.find(r=>r.id===car.gid);if(r)q.onDie=()=>{r.dead=1;save();};}if(air){q.y=clamp(y0,30,120);q.x=X;q.z=Z;q.vx=-s*34;}enterCar(q);if(air){q.y=clamp(y0,30,120);q.onG=false;}}
  ca.yaw=yaw;ca.snap=true;G.fill=1;for(let i=0;i<40;i++)popTraffic();G.fill=0;setStation(WORLDS[to].st);G.mode='play';step(.016);updCam(.016);env3(.016);drawWorld();renderFrame({env:1});await nap(500);e.hidden=true;G.trip=false;save();cv.focus();
  toast(WORLDS[to].n,G.story<MIS.length?(to&&G.ws[0].story<8?'야광시 이야기를 끝내면 새 이야기가 열린다':'다음 이야기: '+MIS[G.story].t):'자유롭게 달리자',5);}
function checkTravel(){const p=pp();if(G.trip||pl.down!==undefined)return;for(const g of city.gates){const o=p.x*g.s,gate=abs(p.z)<8.2&&p.y<9.5&&o>HALF+24.6&&o<HALF+40,air=o>ISL+170;if(!gate&&!air){if(o>ISL+60&&(G.trH||0)<G.t){G.trH=G.t+20;toast('',(g.s<0?'서쪽':'동쪽')+'으로 계속 가면 '+WORLDS[g.to].n);}continue;}
  if(G.ms||lvl()&&G.seeN){const q=pl.car||pl;q.x-=g.s*5;q.vx=-g.s*8;if((G.trN||0)<G.t){G.trN=G.t+3;SFX.no();toast('',G.ms?'임무 중에는 도시를 떠날 수 없다':COP()+'를 먼저 따돌려야 한다');}return;}travel(air?'air':'gate',g.to);return;}}
// ── 윤슬시의 움직이는 풍경: 풍차, 물레방아, 열기구, 갈매기
function drawW2(){const t=G.t,px=cam.position.x,pz=cam.position.z;
  for(const m of city.mills){if(m.on)m.a+=(G.dt||0)*m.v;mat(m.x,m.y,m.z,1,1,1,0,0,0,_B);DB.ball.push(SC(_B,.7,.7,.7,_a),col('#8a5a3a'));for(let k=0;k<4;k++){mat(m.x,m.y,m.z+.3,1,1,1,0,0,m.a+k*PI/2,_B);DB.box.push(SC(T(_B,0,4.7,0,_a),.26,9,.14,_b),col('#8a6a4a'));DB.box.push(SC(T(_B,.8,5.3,.03,_a),1.4,7.2,.05,_b),col(m.on?'#fffaf0':'#c9bfae'));}}
  for(const[x,y,z]of city.wheels)if(abs(x-px)<260&&abs(z-pz)<260)for(let k=0;k<10;k++){mat(x,y+1.2,z,1,1,1,0,t*.45+k*TAU/10,0,_B);DB.box.push(SC(T(_B,0,2.1,0,_a),.16,4.2,.16,_b),col('#8a5f3c'));DB.box.push(SC(T(_B,0,3.9,.1,_a),1.7,.9,.12,_b),col('#a4754c'));DB.box.push(SC(T(_B,.6,3.75,0,_a),.12,.16,2.5,_b),col('#7a5232'));}
  const BC=['#e8573f','#f4b400','#2f8f9d','#d8568a','#7a5cc0','#5a9e4b','#ff8a6b'];for(let k=0;k<7;k++){const a=t*.006+k*.9,R0=260+k*92,x=Math.sin(a+k)*R0-60,z=Math.cos(a*.8+k*1.7)*R0-120,y=120+k%3*26+Math.sin(t*.12+k)*7;mat(x,y,z,1,1,1,k+t*.02,0,0,_B);DB.balA.push(_B,col(BC[k]),0,.15);DB.balB.push(_B,col('#fff6e2'),0,.15);DB.box.push(SC(T(_B,0,-3.2,0,_a),2,1.5,2,_b),col('#b07a48'));for(const[i,j]of[[-1,-1],[1,-1],[-1,1],[1,1]])DB.box.push(SC(T(_B,i*1,-1,j*1,_a),.06,3.4,.06,_b),col('#6a4a30'));}
  for(let k=0;k<26;k++){const g=k%3,a=t*(.12+g*.03)+g*2.1+k*.09,R0=50+g*26+k%5*3,x=px*.0+[-200,120,520][g]+Math.sin(a)*R0,z=[SHORE+30,SHORE+60,100][g]+Math.cos(a)*R0,y=[17,24,42][g]+Math.sin(t*.7+k)*2+k%4;if(abs(x-px)>420||abs(z-pz)>420)continue;const f=Math.sin(t*7+k*1.3)*.5*(.5+.5*Math.sin(t*.5+k)),ya=a+PI/2;for(const s of[-1,1]){mat(x,y,z,1,1,1,ya,0,0,_B);RZ(_B,s*(.15+f));DB.box.push(SC(T(_B,s*.42,0,0,_a),.85,.035,.24,_b),col('#ffffff'));}DB.box.push(tmat(x,y,z,.12,.12,.55,ya),col('#f4f4f4'));}}
// 태양꽃 '한낮이'
function drawFlower(b){const T0=pp(),die=b.st==='die',on=die?rnd()*.6:b.stun>0?.1:1,ya=Math.atan2(T0.x-b.x,T0.z-b.z),pit=b.stun>0?1.15:Math.atan2(b.y-1-(T0.y||0),Math.max(6,hyp(T0.x-b.x,T0.z-b.z)))*.9;
  beam('box',[b.ox,0,b.oz],[b.ox-Math.sin(ya)*2.6,b.y*.55,b.oz-Math.cos(ya)*2.6],1.3,'#4f8a4c',0);beam('box',[b.ox-Math.sin(ya)*2.6,b.y*.53,b.oz-Math.cos(ya)*2.6],[b.x,b.y,b.z],1.05,'#5a9a54',0);for(const s of[-1,1]){mat(b.ox-Math.sin(ya)*1.6,b.y*.38,b.oz-Math.cos(ya)*1.6,1,1,1,ya+s*1.3,.3+Math.sin(G.t*1.3+s)*.08,0,_B);DB.box.push(SC(T(_B,0,0,2.6,_a),2.2,.18,5,_b),col('#5fae55'),0,.3);}for(let k=0;k<8;k++){const a=k/8*TAU;beam('box',[b.ox+Math.cos(a)*1,1.1,b.oz+Math.sin(a)*1],[b.ox+Math.cos(a)*5,.15,b.oz+Math.sin(a)*5],.7,'#7a8f6a',0);}
  mat(b.x,b.y,b.z,1,1,1,ya,pit,0,_B);DB.ball.push(SC(_B,3.1,3.1,1.5,_a),col('#6a3f22'),0,.4);DB.ball.push(SC(T(_B,0,0,.9,_a),1.9,1.9,1.0,_b),col('#ffb52e'),.3+on*(b.st==='beam'?3.2:1.4));DB.ball.push(SC(T(_B,0,0,1.75,_a),.8,.8,.5,_b),col('#fff3c4'),.4+on*3);
  for(let r=0;r<2;r++)for(let k=0;k<14;k++){_c.copy(_B);RZ(_c,k/14*TAU+r*.22+b.rot*(r?-.5:.5));T(_c,0,4.4+r*.5,-.15-r*.3,_a);RX(_a,-.25+(b.stun>0?.7:0)+Math.sin(G.t*2+k)*.05);DB.box.push(SC(_a,1.45,2.9,.16,_b),col(r?'#f0a01e':'#ffcf3a'),0,.6);DB.box.push(SC(T(_a,0,.1,.1,_b),.16,2.3,.05,_d),col('#fff3c4'),on*(b.shield?2.6:.4));}
  if(b.shield&&b.stun<=0)DB.orb.push(tmat(b.x,b.y,b.z,6.6,6.6,6.6),col('#ffd98a'),.07+.03*Math.sin(G.t*8));
  if(b.st==='beam'){const h=b.t<1.05,A=[b.x+Math.sin(ya)*2,b.y-1,b.z+Math.cos(ya)*2];beam('glow',A,[b.tx,0,b.tz],h?.09:.9,h?'#ff3b1e':'#fff1c0',h?4:2.4);if(!h)beam('box',A,[b.tx,0,b.tz],.45,'#fff3c4',3);DB.dec.push(tmat(b.tx,.09,b.tz,h?5:7,1,h?5:7),col(h?'#ff3b1e':'#ffb52e'),1.6,h?2:0);}}
