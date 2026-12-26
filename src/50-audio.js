// ───────────────────────── 5. 소리: 효과음과 라디오를 코드로 연주 ─────────────────────────
const AU={ctx:null,mus:.55,sfx:.8,st:0,step:0,next:0,on:false};
const STN=['야광FM 88.2','초롱라디오 97.1','변전소 104.5','윤슬라디오 89.1','향나루방송 101.3','라디오 끔'],OFF=5;
function audioStart(){
  if(AU.ctx){if(AU.ctx.state!=='running')AU.ctx.resume().catch(()=>{});return;}
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;const x=AU.ctx=new AC();
  const cp=x.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=5;cp.connect(x.destination);
  AU.m=x.createGain();AU.s=x.createGain();AU.mf=x.createBiquadFilter();AU.mf.type='lowpass';AU.mf.frequency.value=9000;AU.m.connect(AU.mf);AU.mf.connect(cp);AU.s.connect(cp);
  const n=x.sampleRate*2,b=AU.nb=x.createBuffer(1,n,x.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
  const ir=x.createBuffer(2,x.sampleRate*2.2|0,x.sampleRate);for(let c=0;c<2;c++){const q=ir.getChannelData(c);for(let i=0;i<q.length;i++)q[i]=(Math.random()*2-1)*Math.pow(1-i/q.length,3.2);}
  const rv=x.createConvolver();rv.buffer=ir;AU.rv=x.createGain();AU.rv.gain.value=.35;AU.rv.connect(rv);rv.connect(AU.m);AU.rs=x.createGain();AU.rs.gain.value=.3;const rv2=x.createConvolver();rv2.buffer=ir;AU.rs.connect(rv2);rv2.connect(AU.s);
  const dl=x.createDelay(1);dl.delayTime.value=.42;const fb=x.createGain();fb.gain.value=.36;AU.dl=x.createGain();AU.dl.gain.value=.3;AU.dl.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(AU.m);
  const loop=(type,f,q)=>{const s=x.createBufferSource();s.buffer=b;s.loop=true;const fl=x.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const g=x.createGain();g.gain.value=0;s.connect(fl);fl.connect(g);g.connect(AU.s);s.start();return{f:fl.frequency,g:g.gain};};
  AU.rain=loop('highpass',2600,.3);AU.skid=loop('bandpass',1150,3.2);AU.wind=loop('lowpass',420,.6);
  const e1=x.createOscillator(),e2=x.createOscillator(),e3=x.createOscillator(),ef=x.createBiquadFilter(),eg=x.createGain();e1.type='sawtooth';e2.type='square';e3.type='triangle';ef.type='lowpass';ef.Q.value=2.5;eg.gain.value=0;const g3=x.createGain();g3.gain.value=.6;e1.connect(ef);e2.connect(ef);e3.connect(g3);g3.connect(ef);ef.connect(eg);eg.connect(AU.s);[e1,e2,e3].forEach(o=>o.start());AU.eng={e1,e2,e3,f:ef.frequency,g:eg.gain};
  const s1=x.createOscillator(),sg=x.createGain();s1.type='triangle';sg.gain.value=0;s1.connect(sg);sg.connect(AU.s);sg.connect(AU.rs);s1.start();AU.sir={o:s1,g:sg.gain};
  AU.next=x.currentTime+.15;AU.on=true;vol();
}
const vol=()=>{if(AU.ctx){AU.m.gain.value=AU.mus*1.15;AU.s.gain.value=AU.sfx*.9;}};
function env(g,t,a,p,d,s=0.0001){g.setValueAtTime(.0001,t);g.exponentialRampToValueAtTime(Math.max(p,.0002),t+a);g.exponentialRampToValueAtTime(Math.max(s,.0001),t+a+d);}
function tone(f0,f1,d,v,ty='sine',o={}){if(!AU.on)return;const x=AU.ctx,t=o.t||x.currentTime,s=x.createOscillator(),g=x.createGain();s.type=ty;s.frequency.setValueAtTime(f0,t);s.frequency.exponentialRampToValueAtTime(Math.max(f1,1),t+d);env(g.gain,t,o.a||.004,v,d);let n=s;if(o.lp){const f=x.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(o.lp,t);if(o.lp2)f.frequency.exponentialRampToValueAtTime(o.lp2,t+d);f.Q.value=o.q||1;n.connect(f);n=f;}n.connect(g);g.connect(o.to||AU.s);if(o.rv)g.connect(o.rv);s.start(t);s.stop(t+d+.08);}
function noise(d,v,ty='lowpass',f=1200,f1=0,o={}){if(!AU.on)return;const x=AU.ctx,t=o.t||x.currentTime,s=x.createBufferSource(),g=x.createGain(),q=x.createBiquadFilter();s.buffer=AU.nb;q.type=ty;q.frequency.setValueAtTime(f,t);if(f1)q.frequency.exponentialRampToValueAtTime(f1,t+d);q.Q.value=o.q||.8;env(g.gain,t,o.a||.003,v,d);s.connect(q);q.connect(g);g.connect(o.to||AU.s);if(o.rv)g.connect(o.rv);s.start(t,Math.random()*1.5);s.stop(t+d+.08);}
const att=(x,z)=>{const d=hyp(x-pl.x,z-pl.z);return clamp(1-d/90)**2;};
const SFX={
  shot(w,v=1){if(w===0){tone(1500,180,.12,.24*v,'square',{lp:3800,rv:AU.rs});noise(.06,.2*v,'highpass',2500);}else if(w===1){tone(420,40,.24,.4*v,'sawtooth',{lp:2200,rv:AU.rs});noise(.24,.5*v,'lowpass',3800,300);}else if(w===2){tone(2600,60,.5,.32*v,'sawtooth',{lp:7000,lp2:300,rv:AU.rs});noise(.3,.36*v,'bandpass',2600,300);}else if(w===4){tone(95,32,.5,.8*v,'sine',{rv:AU.rs});tone(180,620,.7,.16*v,'sawtooth',{lp:1500,rv:AU.rs});noise(.9,.5*v,'bandpass',500,2600,{rv:AU.rs});}else{tone(140,420,.35,.3*v,'triangle');noise(.4,.25*v,'bandpass',900,3200);}},
  bolt(v){tone(760,240,.14,.16*v,'square',{lp:2400});},hit(){tone(1900,900,.05,.13,'square');},stun(v=1){tone(300,60,.35,.2*v,'sawtooth',{lp:1600});noise(.25,.2*v,'highpass',3000);},
  hurt(){tone(170,60,.22,.34,'sawtooth',{lp:900});noise(.12,.25,'lowpass',900);},boom(v=1){tone(110,24,.95,.95*v,'sine',{rv:AU.rs});noise(1.1,.85*v,'lowpass',2600,90,{rv:AU.rs});},
  crash(v=1){noise(.28,.55*v,'lowpass',2600,200);tone(130,50,.18,.42*v,'square',{lp:700});noise(.35,.2*v,'highpass',4200);},
  emp(){tone(1800,28,1.5,.5,'sawtooth',{lp:5200,lp2:80,rv:AU.rs});tone(60,30,1.8,.8,'sine');noise(.9,.4,'highpass',5000,300);},on(){tone(70,900,.7,.22,'triangle',{rv:AU.rs});},
  dash(){noise(.24,.36,'bandpass',900,5200);tone(500,1500,.16,.14,'triangle');},jump(){noise(.1,.12,'bandpass',700,1400);},step(){noise(.05,.07,'bandpass',rnd(500,900),0,{q:1.5});},
  pick(){tone(880,880,.09,.18,'triangle');tone(1320,1320,.18,.18,'triangle',{t:AU.ctx&&AU.ctx.currentTime+.07,rv:AU.rs});},shard(){if(!AU.on)return;[0,4,7,11,14].forEach((n,i)=>tone(660*2**(n/12),660*2**(n/12),.5,.15,'sine',{t:AU.ctx.currentTime+i*.07,rv:AU.rs}));},
  ui(){tone(620,620,.05,.1,'square',{lp:2500});},no(){tone(210,150,.18,.18,'square',{lp:1200});},cash(){if(!AU.on)return;[0,5,9].forEach((n,i)=>tone(523*2**(n/12),523*2**(n/12),.16,.17,'square',{t:AU.ctx.currentTime+i*.06,lp:3600}));},
  win(){if(!AU.on)return;[0,3,7,10,12,15].forEach((n,i)=>tone(294*2**(n/12),294*2**(n/12),.7,.15,'sawtooth',{t:AU.ctx.currentTime+i*.09,lp:2600,rv:AU.rs}));},lose(){if(!AU.on)return;[7,3,0,-5].forEach((n,i)=>tone(220*2**(n/12),216*2**(n/12),.6,.2,'sawtooth',{t:AU.ctx.currentTime+i*.17,lp:1100,rv:AU.rs}));},
  cry(){if(!AU.on)return;const t=AU.ctx.currentTime;tone(880,1760,.22,.15,'triangle',{rv:AU.rs});tone(1760,1180,.5,.17,'triangle',{t:t+.2,rv:AU.rs,a:.02});tone(1180,1560,.55,.13,'sine',{t:t+.62,rv:AU.rs,a:.05});tone(2640,1770,.45,.05,'sine',{t:t+.2,rv:AU.rs});},flap(v=1){noise(.26,.34*v,'bandpass',420,150,{a:.07,q:.9});},
  horn(v=1){tone(392,388,.36,.2*v,'square',{lp:1500});tone(494,490,.36,.2*v,'square',{lp:1500});},splash(){noise(1.1,.8,'lowpass',1800,200,{rv:AU.rs});},reload(){noise(.05,.2,'highpass',2500);tone(240,520,.16,.12,'square',{t:AU.ctx&&AU.ctx.currentTime+.16,lp:1800});},
  door(){noise(.09,.3,'lowpass',700);tone(120,70,.1,.3,'sine');},msg(){tone(740,740,.07,.12,'triangle');tone(990,990,.1,.12,'triangle',{t:AU.ctx&&AU.ctx.currentTime+.09});}
};
// 라디오 연주: 방송국마다 박자·화성·악기가 다르고 가락은 매번 새로 지어짐
const mtof=m=>440*2**((m-69)/12);let MEL=null;
function newMel(sd,sc,len){const r=RNG(sd),mk=()=>{const a=[];let p=r.i(2,6),t=0;while(t<len){const d=r.p([2,2,3,3,4,6,1]);if(r.c(.78)){p=clamp(p+r.p([-2,-1,-1,0,1,1,2,3]),0,sc.length*2-1);a.push([t,sc[p%sc.length]+12*(p/sc.length|0),d]);}t+=d;}return a;};const A=mk(),B=mk(),C=A.map(n=>r.c(.25)?[n[0],n[1]+2*(r.c(.5)?1:-1),n[2]]:n);return[A,C,A,B];}
const INS={
  kick(t,v){tone(150,42,.2,v,'sine',{t,to:AU.m});noise(.02,v*.3,'highpass',3000,0,{t,to:AU.m});},
  snr(t,v){noise(.17,v,'bandpass',1900,0,{t,to:AU.m,rv:AU.rv});tone(210,140,.1,v*.6,'triangle',{t,to:AU.m});},hat(t,v,d=.035){noise(d,v,'highpass',7800,0,{t,to:AU.m});},
  bass(t,m,d,v,lp=700){tone(mtof(m),mtof(m),d,v,'sawtooth',{t,to:AU.m,lp,lp2:lp*.35,q:5});tone(mtof(m-12),mtof(m-12),d,v*.6,'sine',{t,to:AU.m});},
  pad(t,ns,d,v,lp=1300){for(const n of ns)for(const dt of[-.07,.07])tone(mtof(n+dt),mtof(n+dt),d,v,'sawtooth',{t,a:d*.3,to:AU.m,lp,rv:AU.rv});},
  arp(t,m,v){tone(mtof(m),mtof(m),.16,v,'square',{t,to:AU.m,lp:2400,lp2:500,q:3,rv:AU.dl});},lead(t,m,d,v){tone(mtof(m)*.985,mtof(m),d,v,'sawtooth',{t,a:.02,to:AU.m,lp:2900,q:2,rv:AU.dl});tone(mtof(m+.08),mtof(m+.08),d,v*.6,'square',{t,a:.02,to:AU.m,lp:1800,rv:AU.rv});},
  zith(t,m,v){tone(mtof(m)*1.012,mtof(m),.62,v,'triangle',{t,a:.003,to:AU.m,rv:AU.dl});tone(mtof(m+12),mtof(m+12),.24,v*.4,'sawtooth',{t,a:.002,to:AU.m,lp:3600,lp2:700,rv:AU.rv});},
  key(t,m,d,v){tone(mtof(m),mtof(m),d,v,'sine',{t,a:.006,to:AU.m,rv:AU.rv});tone(mtof(m+12),mtof(m+12),d*.4,v*.28,'sine',{t,to:AU.m});tone(mtof(m+19),mtof(m+19),d*.16,v*.18,'sine',{t,to:AU.m});}
};
const PROG=[{bpm:106,root:50,ch:[[0,3,7,14],[-4,0,3,10],[3,7,10,17],[-2,2,5,12],[0,3,7,10],[5,8,12,15],[-4,3,7,12],[-5,-1,2,5]],sc:[0,2,3,5,7,10]},
  {bpm:78,root:53,ch:[[5,9,12,16],[4,7,11,14],[2,5,9,12],[0,4,7,11],[5,9,12,14],[7,11,14,17],[0,4,7,14],[-3,0,4,7]],sc:[0,2,4,7,9]},
  {bpm:128,root:40,ch:[[0,3,7,12],[0,3,7,12],[-2,2,5,10],[1,5,8,13]],sc:[0,1,3,7,8]},
  {bpm:102,root:53,ch:[[0,4,7,11],[2,5,9,12],[-1,2,7,9],[4,7,11,14],[0,4,9,11],[2,6,9,12],[-3,0,4,9],[2,5,7,11]],sc:[0,2,4,7,9]},
  {bpm:118,root:45,ch:[[0,7,12,15],[-4,3,8,12],[3,10,15,19],[-2,5,10,14],[0,7,10,15],[5,8,12,17],[-4,3,7,12],[-2,5,9,14]],sc:[0,3,5,7,10]}];
function musicTick(){
  if(!AU.on||AU.st===OFF||AU.ctx.state!=='running'){if(AU.on)AU.next=Math.max(AU.next,AU.ctx.currentTime+.1);return;}
  if(AU.next<AU.ctx.currentTime)AU.next=AU.ctx.currentTime+.05;const hot=G.combat>0||G.heat>=2;
  while(AU.next<AU.ctx.currentTime+.22){const s=AU.st,p=PROG[s],n=AU.step,q=n%16,bar=n/16|0,t=AU.next+(s===1&&n%2?.028:0),ch=p.ch[(s===2?bar>>1:bar)%p.ch.length],sec=(bar>>3)%4,r=p.root;
    if(n%512===0||!MEL||MEL.s!==s){MEL=newMel(bar*31+s*7+(Date.now()/6e5|0),p.sc,32);MEL.s=s;}
    const mel=MEL[(bar>>1)%4],mt=n%32;
    if(s===0){if(q%4===0&&(sec>0||hot))INS.kick(t,.8);if(q===4||q===12)INS.snr(t,sec>0?.34:.16);if(q%2===0)INS.hat(t,q%4===2?.12:.05);if(q%2===0)INS.bass(t,r-12+ch[0]+(q===14?12:0),.2,.24,q%4===0?500:hot?1300:850);if(q===0)INS.pad(t,ch.map(c=>r+12+c),2.2,.017,sec===3?2400:1300);INS.arp(t,r+24+ch[[0,1,2,3,2,1,3,2][n%8]],sec>1||hot?.036:.018);if(sec>0)for(const[a,m,d]of mel)if(a===mt)INS.lead(t,r+24+m,d*.15,.05);}
    else if(s===1){if(q===0||q===7||q===10)INS.kick(t,.5);if(q===4||q===12)INS.snr(t,.17);if(q%2===0)INS.hat(t,.05+(q%4===2?.03:0),.03);if(q===0||q===10)for(const c of ch)INS.key(t+rnd(.02),r+c,q?.7:1.7,.075);if(q===0||q===6||q===11)INS.bass(t,r-24+ch[0],.42,.2,330);if(sec!==0)for(const[a,m,d]of mel)if(a===mt)INS.key(t,r+24+m-(m>14?12:0),.6,.07);if(n%3===0)noise(.008,.05*rnd(),'highpass',3500,0,{t,to:AU.m});}
    else if(s===3){if([0,7,8,14].includes(q))INS.kick(t,q?.38:.55);if(q===4||q===12)INS.snr(t,.13);if([3,6,10,13].includes(q))tone(1650,1500,.035,.07,'triangle',{t,to:AU.m});INS.hat(t,q%4===2?.075:.03,.03);if([0,3,6,10,12].includes(q))INS.bass(t,r-12+ch[q===6||q===12?2:0]-(ch[2]>8&&q===6?12:0),.24,.2,620);if([2,5,8,11,15].includes(q))for(const c of ch)INS.key(t+rnd(.012),r+12+c,.32,.045);if(q===0&&bar%2===0)INS.pad(t,ch.map(c=>r+12+c),3.6,.008,2200);if(sec!==0)for(const[a,m,d]of mel)if(a===mt){INS.key(t,r+24+m,.45,.085);if(sec===3)INS.arp(t,r+24+m,.03);}}
    else if(s===4){if(q%4===0)INS.kick(t,.72);if(q===4||q===12)INS.snr(t,.24);if(q%4===2)INS.hat(t,.1,.045);if(sec>1&&q%2)INS.hat(t,.035);INS.bass(t,r-12+ch[0]+[0,0,12,0,0,12,0,7][n%8],.13,.2,q%4===0?620:hot?1500:980);if(q===0)INS.pad(t,ch.map(c=>r+12+c),2.1,.013,1700);
      if([0,3,6,8,11,14].includes(q))INS.zith(t,r+24+ch[[0,2,3,1,3,2][[0,3,6,8,11,14].indexOf(q)]],.05);if(sec!==0)for(const[a,m,d]of mel)if(a===mt){INS.zith(t,r+24+m,.13);if(d>=3)INS.zith(t+60/p.bpm/8,r+24+m,.05);if(sec===3)INS.lead(t,r+24+m,d*.13,.025);}}
    else{if(q%4===0)INS.kick(t,.9);if(q%4===2)INS.hat(t,.13,.05);if(q===4||q===12)INS.snr(t,sec>0?.26:.08);const pt=[0,0,12,0,0,3,0,12,0,0,10,0,1,0,12,3][q];INS.bass(t,r+ch[0]+(pt===3||pt===1||pt===10||pt===12||!pt?pt:0),.11,.27,sec>1||hot?1900:900);if([3,6,11,14].includes(q)&&sec%2)noise(.09,.13,'bandpass',[900,1700,2600][n%3],0,{t,to:AU.m,q:9,rv:AU.rv});if(q===0&&bar%2===0)INS.pad(t,ch.map(c=>r+24+c),3,.014,1700);if(sec===3)for(const[a,m]of mel)if(a===mt)INS.arp(t,r+36+m,.06);}
    AU.step++;AU.next+=60/p.bpm/4;}
}
function setStation(i){AU.st=(i+6)%6;MEL=null;if(AU.st<OFF)AU.step=(rnd(4)|0)*128;noise(.25,.2,'bandpass',2400,900,{q:2});}
function audioLoops(dt){
  if(!AU.on)return;const t=AU.ctx.currentTime,set=(p,v,k=.06)=>p.setTargetAtTime(v,t,k),play=G.mode==='play';
  set(AU.rain.g,play||G.mode==='title'?U.uRain.value*.055:0,.4);const c=pl.car;
  if(c&&play&&c.hp>0&&c.emp<=0){const v=hyp(c.vx,c.vz),bk=c.sp.bike,ge=c.sp.sup?[0,16,29,44,61,80,112]:[0,11,21,33,47,80];let g=0;while(g<ge.length-2&&v>ge[g+1])g++;const rp=.32+.68*clamp((v-ge[g])/(ge[g+1]-ge[g])),f=c.sp.ev?84+v*5.2+c.thr*26:c.sp.fly?62+v*.95+abs(c.vy)*1.6:(bk?74:c.sp.sup?66:46)*(1+rp*(c.sp.sup?2.3:1.7))*(c.sp.m>2?.7:1);
    set(AU.eng.e1.frequency,f);set(AU.eng.e2.frequency,f*.5);set(AU.eng.e3.frequency,f*3.01+v*9);set(AU.eng.f,260+rp*900+c.thr*700+(c.boosting?900:0));set(AU.eng.g,.06+.07*c.thr+(c.boosting?.05:0));set(AU.skid.g,c.slip>3.5&&c.onG?clamp((c.slip-3.5)*.03,0,.2):0,.04);set(AU.wind.g,clamp(v/60)**2*.4);}
  else{set(AU.eng.g,0,.1);set(AU.skid.g,0,.05);set(AU.wind.g,play&&pl.y>6?.06:.012);}
  if(c&&c.sp.mount){set(AU.eng.g,0,.08);set(AU.skid.g,0,.05);set(AU.wind.g,play?.03+clamp(hyp(c.vx,c.vz)/60)**2*.45:0);}
  let sd=0;for(const q of cars)if(q.siren&&q.emp<=0&&q.hp>0)sd=Math.max(sd,att(q.x,q.z));set(AU.sir.g,play?sd*.1:0,.1);set(AU.sir.o.frequency,560+190*Math.sin(G.t*3.4)*(Math.sin(G.t*.8)>0?1:.35),.02);
  set(AU.mf.frequency,G.mode==='play'?(pl.car?11000:6200):1500,.25);
}
