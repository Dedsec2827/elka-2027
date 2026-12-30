/* ===== Приложение ===== */
{
/* панель проверки: на опубликованном сайте видна только по ссылке с #test */
const PREVIEW=location.hash=='#test'||!/github\.io$/.test(location.hostname);
const TARGET=Date.UTC(2026,11,31,21,0,0);       /* 00:00 1 января 2027 по Москве и Краснодару */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const pick=a=>a[Math.floor(Math.random()*a.length)],fmt=n=>Math.floor(n).toLocaleString('ru-RU');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const plural=(n,a,b,c)=>{n=Math.floor(n);const d=n%10,h=n%100;return d==1&&h!=11?a:d>1&&d<5&&(h<12||h>14)?b:c};

/* ---- Сохранение ---- */
const KEY='elka2027';
const S=Object.assign({coins:0,up:[0,0,0,0,0],seen:{},opened:0,pity:0,cur:null,pal:0,snow:1,sound:0,ts:Date.now(),hello:0,men:0,quiz:0,qday:'',bgs:[...STARTBG],bg:'',me:0},(()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return{}}})());
if(!Array.isArray(S.bgs))S.bgs=[...STARTBG];if(levels(S))S.me=1;let wiped=0;const save=()=>{if(wiped)return;S.ts=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
let testOpen=false;const isOpen=()=>testOpen||Date.now()>=TARGET||S.hello>0;

/* ---- Экран: символьный холст ---- */
const A=new Ascii($('#sky'));let mode='wait',model=null,tree=null,cfg=null,rot=.4,vr=0,rev=1,time=0,stage={cx:0,cy:0,s:100},flakes=[],stars=[],parts=[],drag=null,flash=0,bagShake=0,bagS=1;
const SW=[null,['#e0454a','#b32a35','#ffd166','#fff','#ff9aa0'],['#dfe6f2','#a5b2c8','#ff5c5c','#5cb3ff','#ffc93c'],['#ff9ccb','#d9629c','#fff','#ffd166','#c58bff'],['#a9b8ff','#7486e0','#fff','#ff9ccb','#ffe07a'],['#5566f0','#3340b0','#ffd166','#ff5c7a','#7ad7ff'],['#e6b54a','#a87a26','#e8323c','#fff','#5cb3ff'],['#b6f04a','#78b52a','#ff5c9a','#fff','#ff9430'],['#45cf74','#26935a','#ff4d4d','#4aa8ff','#ffc93c'],['#48b4ff','#2478d0','#ffd166','#ff6ac0','#fff'],['#b06bff','#7a3bd0','#ffd166','#ff8fc0','#7ae0ff']];
const palOf=(c,i)=>{const w=SW[i];return w?{...c.pal,leaf:w[0],leaf2:w[1],o1:w[2],o2:w[3],o3:w[4]}:c.pal};
const bgOf=()=>BG[S.bg&&S.bg!='own'?S.bg:cfg&&cfg.bg]||BG.stars,bgPal=()=>{const p=bgOf().p;return{b1:p[0],b2:p[1],b3:p[2]}},repaint=()=>A.palette({...bgPal(),...palOf(cfg,S.pal)});
function place(){const w=innerWidth,v=document.body.dataset.v,r=$(v=='wait'?'#wait .hole':v=='letter'?'#letter .hole':'#stage').getBoundingClientRect();if(!r.height)return;stage.cx=w/2;stage.s=Math.min(w*.62,r.height/2.42);stage.cy=r.top+r.height*.515;if(mode=='wait')ground=stage.cy+stage.s*.62}
const seen=new ResizeObserver(place);for(const e of $$('.hole,#stage'))seen.observe(e);
function layout(){
  const w=innerWidth,h=innerHeight;A.size(w,h,devicePixelRatio);
  place();
  
  flakes=Array.from({length:Math.round(A.cols*A.rows/170)},()=>({x:Math.random()*w,y:Math.random()*h,v:18+Math.random()*34,p:Math.random()*6,c:pick('..*+*')}));
  if(mode=='wait')groundInit();
}
function show(id,c,grow=true,ready=null){
  tree=typeof id=='string'?TI[id]:id;cfg={...(tree.c||{}),...c};model=ready||makeModel(tree,cfg,1);A.set(cfg.cs);repaint();rev=grow&&!calm?0:1;if(grow)rot=cfg.face?-.5:.4;vr=0;
}
const backdrop=(b)=>b.draw(new Pen(A,time));
function snowfall(dt,k=1){for(let i=0,n=flakes.length*k;i<n;i++){const f=flakes[i%flakes.length];f.y+=f.v*dt*(k>1?1.7:1);f.x+=sin(time+f.p)*8*dt+(k>1?26*dt:0);if(f.y>innerHeight){f.y=-8;f.x=Math.random()*innerWidth}if(f.x>innerWidth)f.x=0;A.px(f.x,f.y,f.c,'snow',i%3?1:2,i%6==0?3:-20)}}
function burst(x,y,n=150,m=['la','lb','lc','snow','top']){for(let i=0;i<n;i++){const a=Math.random()*TAU,v=60+Math.random()*340;parts.push({x,y,vx:cos(a)*v,vy:sin(a)*v-90,l:.7+Math.random()*1.1,m:pick(m),c:pick('*+oO#@%x')})}}
function particles(dt){parts=parts.filter(p=>(p.l-=dt)>0);for(const p of parts){p.vy+=260*dt;p.vx*=.985;p.x+=p.vx*dt;p.y+=p.vy*dt;A.px(p.x,p.y,p.c,p.m,p.l>.5?3:p.l>.25?2:1,5)}}

/* во время опроса видна только нижняя часть, остальное прячет снежный вихрь одинаковой формы */
function veil(cap){
  const cut=-1.12+Math.min(rev,cap)*2.3,cw=A.gw/A.d,ch=A.gh/A.d,s=stage.s,T=Math.floor(time*5),y0=stage.cy-.98*s,y1=stage.cy-(cut-.04)*s;
  for(let y=y1,j=0;y>y0;y-=ch,j++){const h=(stage.cy-y)/s,w=s*(.1+.56*(1-(h+1)/2))*(1+.07*sin(h*9-time*2));for(let x=-w,i=0;x<=w;x+=cw,i++){const v=sin(x*.09+h*13-time*2.4)+sin(x*.05-h*7+time*1.3),q=hh(i+j*57,T%40+1);if(v+q*.9<.35)continue;A.px(stage.cx+x,y,q>.985?'?':v>1.1?'*':q>.5?'~':'.','snow',q>.985?3:v>1.1?1:0,4)}}
}

/* ---- Росток, снежки и снеговики ---- */
let balls=[],hold=null,ground=0,sprout=null,quip=0;
function groundInit(){ground=stage.cy+stage.s*.62;for(const b of balls){b.x=clamp(b.x,20,innerWidth-20);b.y=clamp(b.y,ground,innerHeight-20)}}
const kids=b=>balls.filter(k=>k.on==b),rootOf=b=>b.on?rootOf(b.on):b,topOf=b=>{const k=kids(b)[0];return k?topOf(k):b},chain=b=>{const k=kids(b)[0];return[b,...(k?chain(k):[])]};
function placeOn(b){if(b.on){b.x=b.on.x;b.y=b.on.y-(b.on.r+b.r)*.8}}
function drawBall(b,z){
  const cw=A.gw/A.d,ch=A.gh/A.d,s='.~~%*%%';
  for(let y=-b.r;y<=b.r;y+=ch)for(let x=-b.r;x<=b.r;x+=cw){const d=(x*x+y*y)/(b.r*b.r);if(d>1)continue;const nz=Math.sqrt(1-d),u=.25-.45*x/b.r-.4*y/b.r+.55*nz;A.px(b.x+x,b.y+y,s[clamp(Math.floor(u*6),0,6)],'snow',u<.35?0:u<.6?1:u<.9?2:3,z)}
}
function drawMan(root,z){
  const c=chain(root);if(c.length<3)return;const h=c[2],m=c[1],r=h.r,p=(b,x,y,g,k,l=3)=>A.px(b.x+x*b.r,b.y+y*b.r,g,k,l,z+1),cw=A.gw/A.d;
  for(const s of[-1,1]){p(h,s*.36,-.18,'@','ink');p(m,0,-.35+.35*(s+1),'o','ink');for(let i=0;i<7;i++)A.px(m.x+s*(m.r+i*cw),m.y-m.r*.2-i*3.4,s<0?'\\':'/','trunk',3,z+1)}
  for(let i=0;i<3;i++)A.px(h.x+i*cw,h.y+r*.12,'>','o3',3,z+1);
  for(let i=-2;i<=2;i++)p(h,i*.17,.5-Math.abs(i)*.07,'.','ink');
  for(let x=-r*.95;x<=r*.95;x+=cw)A.px(h.x+x,h.y+r*.86,x>r*.3&&x<r*.6?'#':'=','red',3,z+2);
  for(let y=0;y<r*.95;y+=A.gh/A.d)for(let x=-r*.55;x<=r*.55;x+=cw)A.px(h.x+x,h.y-r*.75-y,y<8?'%':'#',y<8?'red':'blue',y<8?3:2,z+2);
  for(let x=-r*.9;x<=r*.9;x+=cw)A.px(h.x+x,h.y-r*.7,'=','blue',3,z+3);
}
function waitScene(dt){
  backdrop(BG.stars);const rows=A.rows,g0=Math.floor(ground*A.d/A.gh);
  for(let r=g0;r<rows;r++)for(let c=0;c<A.cols;c++){const w=sin(c*.12+r*.6)+sin(c*.31-r*.35);if(r==g0&&w<0)continue;const k=(c*7+r*13)%11;A.put(c,r,w>.9?'~':k<3?'.':k==5?'*':' ','snow',r-g0<3?1:0,-40)}
  A.model(sprout,{cx:stage.cx,cy:stage.cy,s:stage.s*.72,rot:time*.35,t:time,rev:1});
  if(hold&&hold.b){const b=hold.b;if(hold.make){b.r=Math.min(46,b.r+dt*(hold.moved?34:24))}}
  for(const b of balls){if(b.fall){b.vy+=1300*dt;b.y+=b.vy*dt;if(b.y>=ground+10){b.y=ground+10;b.fall=0;sfx('puff')}}placeOn(b);if(b.hop>0)b.hop-=dt}
  const roots=balls.filter(b=>!b.on).sort((a,b)=>a.y-b.y);
  roots.forEach((r,i)=>{const c=chain(r),h=r.hop>0?Math.abs(sin(r.hop*9))*12:0;for(const b of c)b.y-=h;c.forEach((b,j)=>drawBall(b,10+i*3+j*.1));drawMan(r,11+i*3);for(const b of c)b.y+=h});
  snowfall(dt);
}
const near=(x,y)=>[...balls].sort((a,b)=>b.y-a.y).find(b=>Math.hypot(b.x-x,b.y-y)<Math.max(26,b.r+6));
function manMade(root){S.men++;save();root.hop=.9;sfx('win');const g=S.men<=5?15:0;if(g){S.coins+=g;coins()}say(g?`Снеговик готов! +${g} мандаринок на старт`:pick(['Ещё один! Скоро их будет больше, чем нас','Снеговик передаёт привет','Этот похож на стоматолога']))}
function say(t,ms=2600){const e=$('#say');e.textContent=t;e.classList.add('on');clearTimeout(quip);quip=setTimeout(()=>e.classList.remove('on'),ms)}

/* ---- Касания по сцене ---- */
const sky=$('#sky');
sky.addEventListener('pointerdown',e=>{
  if(drag||hold)return;try{sky.setPointerCapture(e.pointerId)}catch{}const x=e.clientX,y=e.clientY;
  if(mode=='wait'){const b=near(x,y);
    if(b){const r=e.shiftKey?b:b,full=chain(rootOf(b)).length>=3,k=full?rootOf(b):r;hold={id:e.pointerId,b:k,dx:k.x-x,dy:k.y-y,x,y,full,t:performance.now()};if(!full){k.on=null}}
    else if(y>ground-6){if(balls.length>=12){say('Снег кончился. Нажми «Убрать снежки»');return}const n={x,y,r:9,vy:0};balls.push(n);hold={id:e.pointerId,b:n,dx:0,dy:0,make:1,x,y,t:performance.now()};sfx('puff')}
    return}
  if(mode=='bag'){tapBag();return}
  drag={id:e.pointerId,x,r:rot,lx:x,t:performance.now()};vr=0;
});
sky.addEventListener('pointermove',e=>{
  if(hold&&hold.id==e.pointerId){const b=hold.b;if(Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>6)hold.moved=1;if(!hold.moved)return;const py=clamp(e.clientY+hold.dy,30,innerHeight-14),d=Math.hypot(e.clientX+hold.dx-b.x,py-b.y);b.x=clamp(e.clientX+hold.dx,10,innerWidth-10);b.y=hold.make?Math.max(py,ground+4):py;if(b.y>ground&&!hold.full)b.r=Math.min(46,b.r+d*.018)}
  if(drag&&drag.id==e.pointerId){const dx=e.clientX-drag.lx;rot+=dx*.0095;vr=dx*.0095;drag.lx=e.clientX}
});
const up=e=>{
  if(hold&&hold.id==e.pointerId){const h=hold,b=h.b;hold=null;
    if(h.full&&!h.moved){b.hop=.7;say(pick(['Ась, с наступающим! Я пока постою','У меня нос из морковки, а у тебя мандаринки','Потрогала снеговика: удача на весь год']));return}
    if(!h.moved&&!h.make){b.hop=.4;return}
    const mine=chain(b),t=balls.filter(o=>!mine.includes(o)&&!kids(o).length&&chain(rootOf(o)).length+mine.length<=3&&Math.abs(o.x-b.x)<o.r*.95&&b.y<o.y+o.r*.4&&o.y-b.y<(o.r+b.r)*1.9).sort((p,q)=>Math.hypot(p.x-b.x,p.y-b.y)-Math.hypot(q.x-b.x,q.y-b.y))[0];
    if(t&&!h.make){b.on=t;b.r=Math.min(b.r,t.r*.86);placeOn(b);sfx('puff');const root=rootOf(b);if(chain(root).length==3)manMade(root)}
    else if(b.y<ground+4){b.vy=0;b.fall=1}}
  if(drag&&drag.id==e.pointerId){if(performance.now()-drag.t>40&&Math.abs(vr)<.002)vr=0;drag=null}};
addEventListener('pointerup',up);addEventListener('pointercancel',up);

/* ---- Кадр ---- */
let last=0,slow=0,frames=0;
function frame(now){
  requestAnimationFrame(frame);if(document.hidden)return;const el=now-last;if(el<31)return;last=now;const dt=Math.min(.08,el/1000);time+=dt;earn(dt);
  if(mode=='guy'){guyFrame(dt);return}if(mode=='grid')return;
  const t0=performance.now();let lay=0;
  if(mode=='wait'){A.clear();waitScene(dt)}
  else{
    const b=mode=='bag'?BG.bokeh:bgOf();lay=1;A.layer(()=>backdrop(b),b.id+A.pv,time);A.clear();if(S.snow||mode=='bag')snowfall(dt,cfg&&cfg.bg=='blizzard'?2:1);
    if(!drag){if(cfg&&cfg.face){rot+=vr;vr*=.94;if(Math.abs(vr)<.004){const r=Math.atan2(sin(rot),cos(rot));rot=r+(.62*sin(time*.6)-r)*Math.min(1,dt*1.4)}}else{rot+=vr+(calm?0:dt*.5);vr*=.94}}
    const cap=quiz&&quiz.i?.17+.045*quiz.i:1;if(calm&&cap<1)rev=cap;if(rev<cap)rev=Math.min(cap,rev+dt/1.25);
    if(model){let x=0,ro=0;if(mode=='bag'){bagShake*=.9;ro=sin(time*38)*bagShake*.16;x=sin(time*31)*bagShake*9}
      A.model(model,{cx:stage.cx+x,cy:stage.cy,s:stage.s*(mode=='bag'?bagS:1),rot:mode=='bag'?.45*sin(time*.9):rot,t:time,rev,roll:ro})}
    if(quiz&&quiz.i)veil(cap);
    particles(dt);
  }
  A.flush(lay);if(flash>0){A.cx.globalAlpha=Math.min(.85,flash);A.cx.fillStyle=flashC;A.cx.fillRect(0,0,A.cv.width,A.cv.height);A.cx.globalAlpha=1;flash-=dt*1.9}
  const ms=performance.now()-t0;slow=slow*.95+ms*.05;if(++frames%60==0){if(slow>24&&A.stride<3)A.stride++;else if(slow<9&&A.stride>1)A.stride--}
}
let flashC='#fff';

/* ---- Мандаринки: счёт и доход ---- */
function earn(dt){const r=rate(S);if(r){S.coins+=r*dt;if(Math.floor(time*4)!=Math.floor((time-dt)*4))coins()}}
function coins(){const t=fmt(S.coins);$$('.coins').forEach(e=>e.textContent=t);$$('[data-cost]').forEach(b=>b.disabled=S.coins<+b.dataset.cost)}
setInterval(save,4000);addEventListener('pagehide',save);
let awayAt=0;document.addEventListener('visibilitychange',()=>{if(document.hidden){awayAt=Date.now();save();if(AC)AC.suspend()}else{if(awayAt)offline(awayAt);awayAt=0;last=performance.now();if(AC&&S.sound)AC.resume()}});
function offline(from){const s=clamp((Date.now()-from)/1000,0,8*3600),g=Math.floor(s*rate(S)*.35);if(s>60&&g>0){S.coins+=g;coins();toast(`Пока тебя не было, прикатилось ${fmt(g)} ${plural(g,'мандаринка','мандаринки','мандаринок')}`)}}

/* ===== Серёжа и мандаринки ===== */
const gc=$('#guy'),gx=gc.getContext('2d');let gu=1,GW=0,GH=0,fruit=[],drops=[],wave=0,pops=[],blink=0,gsnow=[],lastTap=0,turn=0,shock=0,nextShock=0,catX=0,catDir=1,santa=0,heap=[];
function guySize(){const r=gc.parentElement.getBoundingClientRect();gu=Math.max(3,Math.floor(Math.min(r.width/74,r.height/62)*2)/2);const d=Math.min(2,devicePixelRatio||1);GW=Math.ceil(r.width/gu);GH=Math.ceil(r.height/gu);gc.width=r.width*d;gc.height=r.height*d;gx.setTransform(gu*d,0,0,gu*d,0,0);gsnow=Array.from({length:40},()=>[Math.random()*GW,Math.random()*GH,3+Math.random()*6]);heapUp()}
/* гора за спиной растёт с каждым улучшением */
function heapUp(){heap=[];const n=levels(S),rows=Math.min(11,Math.ceil(n/4.2)),rnd=rngOf(7);for(let r=0;r<rows;r++){const w=(rows-r)*2.6+Math.min(10,n*.3);for(let i=-w/2;i<w/2;i++)heap.push([Math.round(i*4+(r%2)*2+rnd()*1.4),-2-r*3-Math.floor(rnd()*1.3),rnd()])}}
/* кто ест: Ася с самого начала, Серёжа приходит за одну мандаринку */
const asya={x:null,chew:0,arms:[0,.5],hw:7},serg={x:null,chew:0,arms:[.45,.95],hw:10};
const R=(x,y,w,h,c)=>{gx.fillStyle=c;gx.fillRect(Math.round(x),Math.round(y),w,h)};
const mand=(x,y,big=1)=>{if(big){R(x-2,y-1,5,4,'#ff9430');R(x-1,y-2,3,6,'#ff9430');R(x-1,y-1,1,2,'#ffc27a');R(x+1,y+2,2,1,'#d96a18');R(x,y-3,1,1,'#7a5230');R(x+1,y-4,2,1,'#5ac85a')}else{R(x-1,y-1,3,3,'#ff9430');R(x-1,y-1,1,1,'#ffc27a');R(x+1,y-2,1,1,'#5ac85a')}};
const pline=(x0,y0,x1,y1,w,c)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let i=0;i<=n;i++)R(lerp(x0,x1,i/n)-w/2,lerp(y0,y1,i/n)-w/2,w,w,c)};
function drawGranny(x,g){const s=shock>0,y=g-23;
  R(x-6,g-1,13,2,'#b9c8e4');R(x-5,y+11,11,12,'#6a4a8a');R(x-6,y+17,13,6,'#6a4a8a');R(x-3,y+12,7,10,'#e8e0f0');for(let i=0;i<3;i++)R(x-2+i*2,y+14+i*2,1,1,'#e8323c');
  R(x-5,y+1,11,11,'#d8483f');R(x-4,y,9,2,'#d8483f');for(const[a,b]of[[-3,1],[1,0],[4,3],[-5,5]])R(x+a,y+b,1,1,'#ffd98a');R(x-3,y+3,7,7,'#f0c4a0');R(x-3,y+3,7,1,'#d8d8e0');
  R(x-3,y+(s?4:5),3,s?3:2,'#ffffff');R(x+1,y+(s?4:5),3,s?3:2,'#ffffff');R(x-2,y+(s?5:6),1,1,'#22252f');R(x+2,y+(s?5:6),1,1,'#22252f');R(x-3,y+4,3,1,'#8a7a90');R(x+1,y+4,3,1,'#8a7a90');
  if(s){R(x-1,y+8,3,2,'#7a1f28');R(x-5,y+7,2,3,'#f0c4a0');R(x+4,y+7,2,3,'#f0c4a0');R(x+8,y-2,1,3,'#fff');R(x+8,y+2,1,1,'#fff')}else{R(x-1,y+9,3,1,'#a85a50');R(x-7,y+13,2,6,'#6a4a8a');R(x+6,y+13,2,6,'#6a4a8a');R(x+6,y+19,6,4,'#a8683a');mand(x+8,y+18,0);mand(x+10,y+18,0)}
  R(x-2,y+10,5,2,'#d8483f')}
function drawTree(x,g,l){const h=10+l*2.2,w=5+l*.95,y=g-h;R(x-w*.7,g-1,w*1.4,2,'#b9c8e4');R(x-1,y+h*.4,3,h*.6,'#7a4f30');for(let j=-w;j<=w*.85;j++){const q=Math.floor(Math.sqrt(Math.max(0,w*w-j*j))*(1+.06*sin(j*2)));R(x-q,y+j*.8,q*2+1,1,j<-w*.3?'#4fae52':j<w*.3?'#3f9a48':'#2f8040')}const rnd=rngOf(3);for(let i=0;i<3+l*1.6;i++){const a=rnd()*TAU,r=Math.sqrt(rnd())*w*.78;mand(x+cos(a)*r,y+sin(a)*r*.75,l>5&&i%3==0)}}
function drawCat(x,g,d){const step=Math.floor(time*7)%2,c='#7d8292',k='#5f6474',m=v=>x+v*d;const B=(a,y,w,h,q)=>R(d>0?x+a:x-a-w+1,y,w,h,q);
  R(x-8,g-1,17,2,'#b9c8e4');B(-7,g-9,13,6,c);B(-6,g-10,10,1,c);B(-7,g-6,13,2,k);B(-10,g-14+step,2,7,c);B(-9,g-9,2,2,c);
  B(-6+step,g-3,2,3,k);B(-3-step,g-3,2,3,c);B(1+step,g-3,2,3,k);B(4-step,g-3,2,3,c);
  B(4,g-15,9,8,c);B(4,g-18,2,3,c);B(10,g-18,2,3,c);B(5,g-17,1,1,'#e8a0a8');B(3,g-12,11,4,c);
  if(sin(time*.8)>-.95){B(6,g-13,2,2,'#ffb52e');B(10,g-13,2,2,'#ffb52e');B(7,g-13,1,2,'#14161f');B(11,g-13,1,2,'#14161f')}else{B(6,g-12,2,1,k);B(10,g-12,2,1,k)}B(9,g-11,1,1,'#4c5060');mand(m(11),g-7,0)}
function drawSanta(x,y){const w=Math.floor(time*8)%2;for(const[dx,dy]of[[26,1],[36,0]]){R(x+dx,y+dy,7,4,'#9a6438');R(x+dx+6,y+dy-4,3,4,'#9a6438');R(x+dx+8,y+dy-2,2,2,dx>30?'#ff4d4d':'#5a3a24');R(x+dx+5,y+dy-7,1,3,'#d8b88a');R(x+dx+8,y+dy-7,1,3,'#d8b88a');R(x+dx+4,y+dy-6,1,1,'#d8b88a');R(x+dx+(w?0:1),y+dy+4,1,3,'#7a4c28');R(x+dx+(w?6:5),y+dy+4,1,3,'#7a4c28')}
  R(x+15,y+2,22,1,'#ffd35a');R(x-2,y,17,6,'#c8323c');R(x-3,y-4,3,8,'#c8323c');R(x-2,y+5,17,1,'#ffd35a');R(x-4,y+8,22,1,'#ffd35a');R(x,y+6,1,2,'#ffd35a');R(x+12,y+6,1,2,'#ffd35a');R(x-1,y-6,7,6,'#ff9430');for(let i=0;i<3;i++)mand(x+i*2.5,y-7+(i%2),0);
  R(x+7,y-6,6,7,'#e23b3f');R(x+8,y-11,5,5,'#f2c8a0');R(x+8,y-8,5,3,'#fff');R(x+7,y-13,6,2,'#fff');R(x+8,y-15,4,2,'#e23b3f');R(x+6,y-15,2,2,'#fff');R(x+11,y-10,1,1,'#22252f')}
function drawBag(x,g,l){const w=4+Math.min(5,l*.6),h=5+l*.7;R(x-w,g-1,w*2+1,2,'#b9c8e4');for(let i=0;i<Math.ceil(h/3);i++)for(let k=-w+2;k<=w-1;k+=3)mand(x+k,g-2-i*3,0);for(let j=0;j<h;j++)for(let k=-w;k<=w;k++)if((k+j)%3==0||(k-j)%3==0)if(Math.abs(k)<=w-(j<1?1:0))R(x+k,g-1-j,1,1,(k+j)%3==0?'#5f9ad8':'#7ab0e8');pline(x-w,g-h,x-1,g-h-6,1,'#7ab0e8');pline(x+w,g-h,x+1,g-h-6,1,'#7ab0e8')}
const label=(t,x,y)=>{gx.textAlign='center';gx.font='700 6px "Handjet",monospace';gx.fillStyle='#0b0c11';gx.fillText(t,x,y+.5);gx.fillStyle='#fff';gx.fillText(t,x,y)};
/* руки: с улучшениями сами берут мандаринки и несут ко рту */
function drawArms(p,cx,sy,my,c1,c2,skin,w,book){
  const auto=rate(S)>0,two=levels(S)>=12,W=p.hw;
  for(const[i,s]of[[0,-1],[1,1]]){const act=auto&&(two||i==(p==asya?1:0)),sx=cx+s*W;let hx=cx+s*(W+2),hy=sy+10,f=0;
    if(act){const q0=p.arms[i],q=q0<.5?q0*2:(1-q0)*2,e=q*q*(3-2*q);hx=lerp(cx+s*(W+4),cx+s*5,e);hy=lerp(sy+12,my,e);f=q0<.5}
    else if(wave>0&&i==(p==asya?0:1)&&p.wave){hx=cx+s*(W+3+Math.floor(wave*8)%2*2);hy=sy-12}
    const ex=cx+s*(W+(act?4:3)),ey=Math.min(sy+7,(sy+hy)/2+3);pline(sx,sy,ex,ey,w,c1);pline(ex,ey,hx,hy,w,s>0?c2:c1);
    if(book&&i==0&&!act&&hy>sy){R(hx-3,hy-6,7,8,'#f3dc94');R(hx-3,hy-6,1,8,'#c9a850');R(hx-1,hy-4,4,1,'#d99a3a');R(hx-1,hy-2,3,1,'#d99a3a')}
    R(hx-2,hy-1,w-(w>3?0:0),3,skin);if(f)mand(hx,hy-3,1)}
}
function drawMe(p,g,open){
  const cx=Math.round(p.x),chew=p.chew;
  const skin='#eebc92',sh='#d39a6e',hair='#17171f',hl='#2d2d3b',hd='#a4adbd',hs='#838c9d',hh='#bcc4d2',pn='#23252f',bob=chew>0?Math.floor(chew*11)%2:Math.floor(time*1.5)%2*(open?0:1),y=g-40+bob;
  R(cx-12,g-1,25,2,'#b9c8e4');
  R(cx-7,g-13,6,12,pn);R(cx+1,g-13,6,12,pn);R(cx-1,g-13,2,3,pn);R(cx-6,g-11,1,8,'#32353f');R(cx+5,g-11,1,8,'#1a1b23');R(cx-9,g-2,8,2,'#f0f2f7');R(cx+1,g-2,8,2,'#f0f2f7');
  /* худи */
  R(cx-10,y+16,20,12,hd);R(cx-9,y+15,18,1,hd);R(cx-9,y+26,18,2,hs);R(cx+6,y+17,4,9,hs);R(cx-9,y+17,2,7,hh);R(cx-5,y+22,10,4,hs);R(cx-4,y+22,8,1,hh);R(cx-6,y+14,12,3,hs);R(cx-3,y+16,1,5,'#eef1f6');R(cx+2,y+16,1,5,'#eef1f6');
  /* голова */
  R(cx-3,y+13,6,3,sh);R(cx-6,y+2,12,12,skin);R(cx-5,y+14,10,1,skin);R(cx-8,y+7,2,3,skin);R(cx+6,y+7,2,3,sh);R(cx+4,y+4,2,9,sh);
  R(cx-7,y-1,14,4,hair);R(cx-6,y-3,12,2,hair);R(cx-4,y-4,8,1,hair);R(cx-7,y+3,2,3,hair);R(cx+5,y+3,2,3,hair);R(cx-4,y+3,2,1,hair);R(cx,y+3,3,1,hair);R(cx-4,y-2,5,1,hl);R(cx-5,y,3,1,hl);
  R(cx-5,y+11,1,3,sh);R(cx-4,y+13,8,1,sh);
  const up=open?-1:0;R(cx-5,y+5+up,4,1,hair);R(cx+1,y+5+up,4,1,hair);
  if(chew>0){R(cx-4,y+8,3,1,hair);R(cx+1,y+8,3,1,hair)}else if(blink<0)for(const e of[-4,2])R(cx+e,y+8,2,1,hair);else for(const e of[-4,2]){R(cx+e,y+7+up,2,2,'#3a2a24');R(cx+e,y+7+up,1,1,'#fff')}
  if(!open)R(cx-1,y+9,1,1,sh);
  if(open){R(cx-3,y+9,6,5,'#7a1f28');R(cx-3,y+9,6,1,'#fff');R(cx-2,y+12,4,2,'#ff7a86')}
  else if(chew>0){const s=Math.floor(chew*11)%2;R(cx-7-s,y+9,3,4,skin);R(cx+5,y+9,2+s,4,skin);R(cx-2,y+11,4,1,'#a85048')}
  else{R(cx-2,y+11,5,1,'#a85048');R(cx+3,y+10,1,1,'#a85048')}
  drawArms(p,cx,y+18,y+13,'#a4adbd','#838c9d',skin,4);label('Серёжа',cx,y-6);
  return y+9;
}
function drawAsya(p,g,open){
  const cx=Math.round(p.x),chew=p.chew,skin='#f6cba6',sh='#e0a681',h='#4b2a20',hl='#754431',hd='#331a15',ct='#222c50',cd='#171e3a',cl='#35426f',sc='#f6f2ee',ss='#d6cfcf',bob=chew>0?Math.floor(chew*11)%2:Math.floor(time*1.4+.7)%2*(open?0:1),y=g-38+bob,sway=Math.round(sin(time*1.1));
  R(cx-10,g-1,21,2,'#b9c8e4');
  /* длинные волнистые волосы за спиной */
  for(let j=0;j<25;j++){const w=Math.round(1.3*sin(j*.62)+(j>14?sway*.6:0)),t=j>19?j-19:0;R(cx-8+w+(t>>1),y+2+j,17+(j>9?2:0)-t,1,j%6==2?hl:j%6==5?hd:h)}
  R(cx-4,g-10,3,8,'#3a2b38');R(cx+1,g-10,3,8,'#3a2b38');R(cx-5,g-3,4,3,'#15131b');R(cx+1,g-3,4,3,'#15131b');
  /* пальто */
  R(cx-7,y+16,14,9,ct);R(cx-8,y+25,16,5,ct);R(cx-8,y+29,16,1,cd);R(cx+4,y+17,3,12,cd);R(cx-7,y+17,1,10,cl);R(cx,y+18,1,11,cd);for(const[a,b]of[[-3,20],[2,20],[-3,24],[2,24]])R(cx+a,y+b,1,1,'#b9a06a');
  /* голова */
  R(cx-2,y+12,5,3,sh);R(cx-5,y+3,11,10,skin);R(cx-4,y+13,9,1,skin);R(cx-3,y+14,7,1,sh);
  R(cx-6,y,13,4,h);R(cx-5,y-2,11,2,h);R(cx-3,y-3,7,1,h);R(cx-3,y-1,6,1,hl);R(cx-6,y+3,2,8,h);R(cx+5,y+3,2,8,h);R(cx-4,y+4,3,1,h);R(cx-4,y+5,1,1,h);R(cx+2,y+4,3,1,h);R(cx-6,y+5,1,4,hl);
  /* шарф */
  R(cx-5,y+14,11,3,sc);R(cx-5,y+16,11,1,ss);R(cx-4,y+17,3,7,sc);R(cx-4,y+19,3,1,ss);R(cx-4,y+22,3,1,ss);R(cx-4,y+24,1,1,sc);R(cx-2,y+24,1,1,sc);
  /* прядь спереди */
  for(let j=0;j<16;j++){const w=Math.round(sin(j*.7+.5));R(cx+5+w,y+10+j,j>12?2:4,1,j%5==1?hl:h)}
  for(const e of[-6,6]){R(cx+e,y+10,1,1,'#ffe9c4');R(cx+e,y+12,1,1,'#ffe9c4');R(cx+e+(e>0?1:-1),y+11,1,1,'#ffe9c4')}
  const up=open?-1:0;R(cx-4,y+6+up,3,1,hd);R(cx+2,y+6+up,3,1,hd);
  const smile=chew>0||sin(time*.55)>.72;
  if(smile&&!open)for(const e of[-4,2]){R(cx+e,y+9,1,1,hd);R(cx+e+1,y+8,1,1,hd);R(cx+e+2,y+9,1,1,hd)}else if(blink<0&&!open)for(const e of[-4,2])R(cx+e,y+9,3,1,hd);else for(const e of[-3,2]){R(cx+e,y+8+up,2,2,'#3a2218');R(cx+e,y+8+up,1,1,'#fff');R(cx+(e<0?e-1:e+2),y+8+up,1,1,hd)}
  R(cx-5,y+10,2,1,'#f2a08e');R(cx+4,y+10,2,1,'#f2a08e');
  if(open){R(cx-2,y+10,5,4,'#7a1f28');R(cx-2,y+10,5,1,'#fff');R(cx-1,y+12,3,2,'#ff7a86')}
  else if(chew>0){const s=Math.floor(chew*11)%2;R(cx-6-s,y+10,2+s,3,skin);R(cx+5,y+10,2+s,3,skin);R(cx-1,y+11,3,1,'#c8505a')}
  else{R(cx-2,y+11,1,1,'#b8434f');R(cx+2,y+11,1,1,'#b8434f');R(cx-1,y+12,3,1,'#b8434f');R(cx-1,y+11,3,1,'#fff')}
  drawArms(p,cx,y+18,y+13,ct,cd,skin,3,1);label('Ася',cx,y-5);
  return y+10;
}
function guyFrame(dt){
  const g=GH-10,cx=Math.floor(GW/2),r=rate(S),lv=levels(S),u=S.up,who=S.me?[asya,serg]:[asya];for(const p of who)p.chew=Math.max(0,p.chew-dt);wave=Math.max(0,wave-dt);shock=Math.max(0,shock-dt);blink-=dt;if(blink<-.13)blink=2+Math.random()*3;
  R(0,0,GW,GH,'#141a33');R(0,GH*.42,GW,GH,'#1b2445');R(0,GH*.66,GW,GH,'#243058');
  for(let i=0;i<28;i++)if(sin(time+i*3)>-.6)R((i*37)%GW,(i*23)%(GH*.55),1,1,i%4?'#5a6a9c':'#dfe8ff');
  const fir=(x,h,c,c2)=>{for(let i=0;i<h;i++){const w=1+Math.floor((i%8)*.7+i*.25);R(x-w,g-h+i,w*2+1,1,i%8<2&&i>1?c2:c)}};fir(cx-33,25,'#1b4a48','#8fa4c4');fir(cx+35,30,'#1d5048','#8fa4c4');fir(cx-18,17,'#1a4246','#7a90b4');fir(cx+18,20,'#1a4246','#7a90b4');
  if(u[4]){santa+=dt*(11+u[4]);const span=GW+80,x=santa%span-50,y=13+3*sin(time*1.3);drawSanta(x,y);if(Math.floor(santa/13)!=Math.floor((santa-dt*(11+u[4]))/13)&&x>0&&x<GW)drops.push({x:x+2,y:y+6,v:8,to:g-3-Math.random()*Math.min(26,lv*.7)*Math.max(0,1-Math.abs(x-cx)/30)})}
  R(0,g,GW,GH,'#dfe8f7');R(0,g,GW,1,'#ffffff');for(let i=0;i<14;i++)R((i*19)%GW,g+3+(i*5)%5,2,1,'#b9c8e4');
  for(const[x,y,q]of heap)mand(cx+x,g+y,q>.45);
  if(u[2])drawTree(cx+32,g,u[2]);if(u[1])drawGranny(Math.max(8,cx-32),g);
  /* Ася сдвигается, когда приходит Серёжа */
  const ax=S.me?cx-12:cx,sx=cx+13;asya.x=asya.x==null?ax:asya.x+(ax-asya.x)*Math.min(1,dt*3);if(S.me)serg.x=serg.x==null?sx:serg.x+clamp(sx-serg.x,-dt*24,dt*24);
  for(const d of drops){d.v+=60*dt;d.y+=d.v*dt;if(d.y<d.to)mand(d.x,d.y)}drops=drops.filter(d=>d.y<d.to);
  /* автоматическая еда */
  const per=lerp(3,.95,Math.min(1,lv/45)),two=lv>=12,mouth=new Map();
  for(const p of who){let near=0;if(r>0)for(const i of two?[0,1]:[p==asya?1:0]){const a=p.arms[i],b=(a+dt/per)%1;if(a<.5&&a>.33)near=1;if(a<.5&&b>=.5)bite(p,r*per/(who.length*(two?2:1)),0);p.arms[i]=b}
    const f=fruit.find(f=>f.p==p),open=near||p.chew<=.12&&f&&f.y>g-60;mouth.set(p,(p==asya?drawAsya:drawMe)(p,g,!!open))}
  if(u[0])drawBag(cx+1,g+3,u[0]);
  if(u[3]){catX+=catDir*dt*(6+u[3]*.6);if(Math.abs(catX)>GW/2-8){catDir*=-1;catX=clamp(catX,-GW/2+8,GW/2-8)}drawCat(cx+catX,g+4,catDir)}
  for(const f of fruit){f.v+=170*dt;f.y+=f.v*dt;f.x+=(f.p.x-f.x)*Math.min(1,dt*7);mand(f.x,f.y)}
  fruit=fruit.filter(f=>{if(f.y<mouth.get(f.p))return true;S.coins+=f.n;bite(f.p,f.n,1);coins();return false});
  gx.textAlign='center';pops=pops.filter(p=>(p.t-=dt)>0);for(const p of pops){p.y-=15*dt;gx.globalAlpha=Math.min(1,p.t*2);gx.font=`700 ${p.tap?8:6}px "Handjet",monospace`;gx.fillStyle=p.tap?'#ffd95a':'#ffb98a';gx.fillText('+'+(p.n<10?String(Math.round(p.n*10)/10).replace('.',','):fmt(p.n)),p.x,p.y)}gx.globalAlpha=1;
  for(const s of gsnow){s[1]+=s[2]*dt;if(s[1]>GH){s[1]=0;s[0]=Math.random()*GW}R(s[0],s[1],1,1,'#dfe8ff')}
}
function bite(p,n,tap){p.chew=.4;if(S.up[1]&&time>nextShock){shock=1.8;nextShock=time+7+Math.random()*5}pops.push({x:p.x+(Math.random()-.5)*14,y:GH-55,t:.9,n,tap});if(pops.length>9)pops.shift();sfx(tap?'eat':'nibble')}
const JOY=['Ась, спасибо, вкусно!','Ещё одну, пожалуйста','Эта была самая сладкая','Косточка попалась','Матильда, не отвлекай','Мандаринок много не бывает','Почистишь мне следующую?','С наступившим, Ась!'];
const SOLO=['Вкусная попалась!','Сладкая!','Ещё одну','Кажется, кого-то не хватает…','Серёжа берёт недорого'];
gc.addEventListener('pointerdown',e=>{e.preventDefault();const r=gc.getBoundingClientRect(),p=S.me&&turn++%2?serg:asya;for(const q of[asya,serg])q.wave=q!=p;if(!S.me)asya.wave=0;
  if(fruit.length<16)fruit.push({p,x:clamp((e.clientX-r.left)/gu,4,GW-4),y:-4-Math.random()*4,v:26,n:power(S)});else{S.coins+=power(S);coins()}if(wave<=0)wave=.9;const n=Date.now();if(n-lastTap>6000||Math.random()<.03){const j=pick(S.me?JOY:SOLO);if(!(j.includes('Матильда')&&!S.up[3]))$('#joy').textContent=j}lastTap=n;sfx('tap')});
function drawUps(){if(!S.me){$('#ups').innerHTML=`<li><div><b>Серёжа</b><span>Встанет рядом и поможет есть. Работает за еду</span></div><button id="hire" data-cost="1">1<small>+1 за касание</small></button></li>`;$('#rate').textContent=`За касание: ${power(S)}`;coins();return}
  $('#ups').innerHTML=UPS.map(([n,d,g],i)=>{const m=S.up[i]>=10,c=upCost(S,i);return`<li><div><b>${n}</b><span>${d}</span><i class="lv" aria-label="Уровень ${S.up[i]} из 10">${Array.from({length:10},(_,k)=>`<u class="${k<S.up[i]?'on':''}"></u>`).join('')}</i></div><button data-up="${i}" ${m?'disabled':`data-cost="${c}"`}>${m?'Максимум':`${fmt(c)}<small>+${String(g).replace('.',',')} в сек</small>`}</button></li>`}).join('');$('#rate').textContent=`Сами едим: ${rate(S).toLocaleString('ru-RU',{maximumFractionDigits:1})} в секунду. За касание: ${power(S)}`;coins()}
$('#ups').addEventListener('click',e=>{if(e.target.closest('#hire')){if(S.coins<1||S.me)return;S.coins--;S.me=1;serg.x=GW+14;$('#joy').textContent='Привет, Ась! Делись мандаринками';sfx('win');save();drawUps();return}const b=e.target.closest('[data-up]');if(!b||b.disabled)return;const i=+b.dataset.up,c=upCost(S,i);if(S.coins<c||S.up[i]>=10)return;S.coins-=c;S.up[i]++;if(S.up[i]==1)$('#joy').textContent=['Теперь есть куда складывать','Ой, здравствуйте! Угощайтесь','Смотри, выросло!','Матильда вышла на работу','Это что, Санта?!'][i];if(levels(S)==12)$('#joy').textContent='Едим обеими руками!';sfx('buy');heapUp();save();drawUps()});

/* ---- Пакеты ---- */
let taps=0,won=null;
function drawPacks(){
  const left=BGNEW.filter(b=>!S.bgs.includes(b.id)).length,c=bgCost(S.bgs.length-2);
  $('#packs').innerHTML=PACKS.map(([n,,,,o,d],i)=>{const p=packCost(S,i);return`<li><canvas data-bag="${i}"></canvas><div><b>${n}</b><span>${d}</span><details><summary>Мифическая: ${String(o[6]).replace('.',',')}%</summary><dl>${o.map((v,k)=>v?`<dt style="color:${RAR[k][2]}">${RAR[k][0]}</dt><dd>${String(v).replace('.',',')}%</dd>`:'').join('')}</dl></details></div><button data-pack="${i}" data-cost="${p}">${fmt(p)}</button></li>`}).join('')+`<li class="bgp"><canvas data-bag="bg"></canvas><div><b>Пакет с фоном</b><span>${left?`Один новый фон для ёлок. Осталось найти ${left}`:'Все фоны уже найдены'}</span></div>${left?`<button data-pack="bg" data-cost="${c}">${fmt(c)}</button>`:''}</li>`;
  const m=makeModel(BAG,{},.35);$$('[data-bag]').forEach(c=>{const p=PACKS[c.dataset.bag]||[0,0,'#4a90d8','#7ad7ff'];thumb(m,{leaf:p[2],leaf2:p[3],top:'#ffe9a0'},c,.45)});
  const k=S.opened?S.pity:PITY-1;$('#pity').innerHTML=`<div class="seg" role="img" aria-label="${k} из ${PITY}">${Array.from({length:PITY},(_,i)=>`<i class="${i<k?'on':i==k?'now':''}"></i>`).join('')}<svg viewBox="0 0 11 11" shape-rendering="crispEdges"><path d="M5 0h1v2h1v2h4v1H9v1H8v2h1v3H8v-1H7V9H4v1H3v1H2V8h1V6H2V5H0V4h4V2h1z"/></svg></div><span>${S.opened?k==PITY-1?'Следующая точно легендарная или мифическая!':`Ещё ${PITY-k} ${plural(PITY-k,'пакет','пакета','пакетов')}, и выпадет легендарная или мифическая`:'В первом пакете точно лежит легендарная'}</span>`;coins()}
$('#packs').addEventListener('click',e=>{const b=e.target.closest('[data-pack]');if(b&&!b.disabled)b.dataset.pack=='bg'?openBg():openPack(+b.dataset.pack)});
function bagScene(name,a,b){const w0=won;go('tree',1);won=w0;document.body.classList.add('opening');mode='bag';taps=0;bagS=.72;model=makeModel(BAG,{},1);cfg={bg:'bokeh',face:1,pal:{}};A.set('classic');const p=BG.bokeh.p;A.palette({leaf:a,leaf2:b,top:'#ffe9a0',b1:p[0],b2:p[1],b3:p[2]});rev=0;$('#title').innerHTML=`<b>${name}</b><span>Нажми на пакет три раза</span>`;layout()}
function openPack(i){
  const p=PACKS[i],c=packCost(S,i);if(won||S.coins<c)return;S.coins-=c;won={t:rollTree(S,i),i};S.opened++;S.pity=won.t.rar>=5?0:S.pity+1;
  won.fresh=!S.seen[won.t.id];S.seen[won.t.id]=(S.seen[won.t.id]||0)+1;if(!won.fresh){won.back=Math.round(c*.25);S.coins+=won.back}S.cur={id:won.t.id};S.bg='';save();
  bagScene(p[0],p[2],p[3]);const w=won;setTimeout(()=>{w.m=makeModel(w.t,w.t.c,1)},60)}
function openBg(){
  const left=BGNEW.filter(b=>!S.bgs.includes(b.id)),c=bgCost(S.bgs.length-2);if(won||!left.length||S.coins<c)return;S.coins-=c;won={bg:pick(left)};S.bgs.push(won.bg.id);S.bg=won.bg.id;if(!S.cur)S.cur={id:'classic'};save();bagScene('Пакет с фоном','#4a90d8','#7ad7ff')}
function tapBag(){if(!won||rev<.7)return;taps++;bagShake=1+taps*.6;sfx('rustle');bagS=.72+taps*.06;if(taps<3){$('#title span').textContent=taps==1?'Там что-то шуршит…':'Ещё разок!';burst(stage.cx,stage.cy-stage.s*.4,18,['snow','leaf']);return}
  const w=won;won=null;if(w.bg){flashC=w.bg.p[2];flash=.9;mode='tree';document.body.classList.remove('opening');S.pal=0;openCur();layout();burst(stage.cx,stage.cy,140,['b1','b3','snow']);sfx('win');$('#title').innerHTML=`<em style="color:${w.bg.p[2]}">Новый фон</em><b>${w.bg.name}</b><span>Поменять можно кнопкой «Фон»</span>`;return}
  flashC=RAR[w.t.rar][2];flash=.9;S.pal=0;mode='tree';document.body.classList.remove('opening');show(w.t.id,null,true,w.m);layout();burst(stage.cx,stage.cy,130+w.t.rar*45);sfx(w.t.rar>=5?'legend':'win');title(w);swatches()}
function title(w){const t=tree,r=RAR[t.rar];$('#title').innerHTML=`<em style="color:${r[2]}">${r[0]}${w?(w.fresh?' · новая!':` · повтор, +${fmt(w.back)} мандаринок`):''}</em><b>${t.name}</b><span>${t.note}</span>`}

/* ---- Опрос ---- */
let quiz=null,seed0=Math.floor(Math.random()*1e6);const POOL=Object.keys(TAG);
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function startQuiz(){quiz={q:shuffle(Q).slice(0,8),i:0,score:{},c:{},r:Object.fromEntries(POOL.map(i=>[i,Math.random()]))};seed0++;S.bg='';S.pal=0;go('tree',1);document.body.classList.add('quiz');show({id:'seed',make(b){SPROUT.make(b)}},{bg:'stars',gar:'none',orn:'none',top:'none',cs:'classic'});$('#title').innerHTML='';ask();layout()}
function ask(){const q=quiz.q[quiz.i];$('#hint').textContent=quiz.i?'':S.quiz?pick(AGAIN):'Каждый ответ меняет ёлку';$('#qt').textContent=q[0];$('#prog').innerHTML=Array.from({length:8},(_,i)=>`<i class="${i<quiz.i?'on':i==quiz.i?'now':''}"></i>`).join('');$('#prog').setAttribute('aria-label',`Вопрос ${quiz.i+1} из 8`);$('#opts').innerHTML=shuffle([1,2,3,4]).map(k=>`<button data-o="${k}">${q[k][0]}</button>`).join('')}
$('#opts').addEventListener('click',e=>{
  const b=e.target.closest('[data-o]');if(!b||!quiz)return;const a=quiz.q[quiz.i][+b.dataset.o];sfx('pick');
  for(const g of a[1].split(' '))quiz.score[g]=(quiz.score[g]||0)+1;Object.assign(quiz.c,a[2]);if(a[2].w)S.pal=a[2].w;quiz.i++;
  /* ёлка подбирается по темам ответов; ещё не найденные получают преимущество */
  const best=POOL.map(id=>{const g=TAG[id].split(' ');return[id,g.reduce((q,x)=>q+(quiz.score[x]||0),0)/Math.sqrt(g.length)+quiz.r[id]*1.6-(S.seen[id]?1.5:0)-(id==quiz.last?.4:0)]}).sort((x,y)=>y[1]-x[1])[0][0],{w,...c}=quiz.c,base=TI[best].c;quiz.last=best;
  /* меняем только то, что этой форме подходит */
  if(base.orn=='none'||best=='pomegranate'||best=='lemon'){delete c.orn;delete c.on;delete c.or}if(base.gar=='none')delete c.gar;if(base.top=='none')delete c.top;c.seed=seed0;
  if(quiz.i<8){show(best,c);ask();return}
  const old=S.seen[best],day=new Date().toDateString(),gives=S.qday!=day;quiz=null;S.quiz++;if(gives){S.qday=day;S.seen[best]=(old||0)+1}S.cur={id:best,c,pal:S.pal};document.body.classList.remove('quiz');show(best,c);layout();burst(stage.cx,stage.cy,200);flashC=RAR[tree.rar][2];flash=.6;sfx('win');title();$('#title em').textContent=RAR[tree.rar][0]+(gives&&!old?' · новая!':'');if(!S.gift){S.gift=1;S.coins=Math.max(S.coins+30,PACKS[0][1]+5);coins()}save();swatches();
  setTimeout(()=>toast(!S.opened?'Теперь загляни в «Пакеты»: на первый мандаринок уже хватает':gives?'Опрос дарит ёлку в коллекцию раз в день. Остальные ждут в пакетах':'Сегодняшняя ёлка из опроса уже в коллекции. Эту можно просто рассматривать'),1800)});
$('#quit').onclick=()=>{quiz=null;document.body.classList.remove('quiz');openCur();layout()};

/* ---- Коллекция ---- */
const thumbs={};let tq=[];
function thumbOf(t){return thumbs[t.id]||(thumbs[t.id]=(()=>{const c=document.createElement('canvas');thumb(makeModel(t,t.c,.3),t.c.pal,c,t.c.face?.2:.45);return c})())}
let tab='trees';
function drawGrid(){
  $$('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab==tab));
  if(tab=='bgs'){const n=S.bgs.length,all=BGNEW.length+2;$('#have').textContent=`Фоны: ${n} из ${all}`;$('#bar').style.width=n/all*100+'%';$('#grid').innerHTML=`<section><div>${[...STARTBG.map(i=>BG[i]),...BGNEW].map(b=>S.bgs.includes(b.id)?`<button data-b="${b.id}" style="--r:${b.p[2]}"><canvas data-bt="${b.id}" width="34" height="44"></canvas><span>${b.name}</span></button>`:`<div class="no"><b>?</b><span>Ещё не найден</span></div>`).join('')}</div></section>`;bgThumbs();return}
  const have=T.filter(t=>S.seen[t.id]).length;$('#have').textContent=`Ёлки: ${have} из ${T.length}`;$('#bar').style.width=have/T.length*100+'%';
  $('#grid').innerHTML=[6,5,4,3,2,1,0].map(r=>{const l=T.filter(t=>t.rar==r).sort((a,b)=>!!S.seen[b.id]-!!S.seen[a.id]),k=l.filter(t=>S.seen[t.id]).length;return`<section><h3 style="color:${RAR[r][2]}">${RAR[r][1]}<small>${k} из ${l.length}</small></h3><div>${l.slice(0,k).map(t=>`<button data-t="${t.id}" style="--r:${RAR[r][2]}"><canvas data-th="${t.id}" width="34" height="44"></canvas><span>${t.name}</span></button>`).join('')}${l.length-k?`<div class="no"><b>?</b><span>Ещё ${l.length-k}</span></div>`:''}</div></section>`}).join('');
  /* иконки рисуем только те, что видны на экране */
  tq=[];if(io)io.disconnect();io=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){io.unobserve(e.target);tq.push(e.target)}step()},{root:$('#vColl'),rootMargin:'300px'});$$('[data-th]').forEach(c=>io.observe(c))}
let io=null,busy=0;function step(){if(busy)return;const c=tq.shift();if(!c)return;busy=1;c.getContext('2d').drawImage(thumbOf(TI[c.dataset.th]),0,0);setTimeout(()=>{busy=0;step()},4)}
function bgThumbs(){$$('[data-bt]').forEach(c=>{const b=BG[c.dataset.bt],x=c.getContext('2d');x.fillStyle='#0b0c11';x.fillRect(0,0,34,44);b.draw(new Pen({cols:34,rows:44,put(a,r,ch,m,l){if(ch==' ')return;x.fillStyle=`rgb(${shade(m=='snow'?'#eef4ff':b.p[+m[1]-1],clamp(l,0,3))})`;x.fillRect(a,r,1,1)}},7.3))})}
$$('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;sfx('pick');drawGrid();$('#vColl').scrollTop=0});
/* выбор фона прямо у ёлки */
function pickBg(){const q=$('#bgs');if(q.classList.toggle('on')){$('#bgl').innerHTML=`<button data-b="own" aria-pressed="${!S.bg}"><span class="own">Родной</span></button>`+S.bgs.map(i=>`<button data-b="${i}" aria-pressed="${S.bg==i}"><canvas data-bt="${i}" width="34" height="44"></canvas><span>${BG[i].name}</span></button>`).join('');bgThumbs()}}
$('#bgb').onclick=()=>{sfx('pick');pickBg()};$('#bgx').onclick=()=>$('#bgs').classList.remove('on');
$('#bgl').addEventListener('click',e=>{const b=e.target.closest('[data-b]');if(!b||!cfg)return;S.bg=b.dataset.b=='own'?'':b.dataset.b;repaint();save();sfx('pick');$$('#bgl button').forEach(q=>q.setAttribute('aria-pressed',q==b))});
$('#grid').addEventListener('click',e=>{const f=e.target.closest('[data-b]');if(f){S.bg=f.dataset.b;save();sfx('pick');go('tree');return}const b=e.target.closest('[data-t]');if(!b)return;S.cur={id:b.dataset.t};S.pal=0;S.bg='';save();sfx('pick');go('tree')});

/* ---- Навигация ---- */
function openCur(){const c=S.cur;if(c&&TI[c.id]){S.pal=S.pal||c.pal||0;show(c.id,c.c);title()}else{show('classic');$('#title').innerHTML='<b>Твоей ёлки ещё нет</b><span>Ответь на восемь вопросов, и она вырастет</span>'}swatches()}
function go(v,quiet){$('#bgs').classList.remove('on');won=null;if(v!='tree'){quiz=null;document.body.classList.remove('quiz','opening')}document.body.dataset.v=v;$$('nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.go==v?'page':'false'));mode=v=='tree'?'tree':v=='guy'?'guy':'grid';$$('.view').forEach(e=>e.scrollTop=0);
  if(v=='tree'){layout();if(!quiet)openCur()}if(v=='guy'){guySize();asya.x=serg.x=null;fruit=[];drawUps();$('#joy').textContent=S.me?'Нажимай, а мы будем ловить':'Нажимай, мандаринки полетят к Асе'}if(v=='packs')drawPacks();if(v=='coll')drawGrid();coins()}
$('nav').addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b&&!document.body.classList.contains('opening')){sfx('pick');go(b.dataset.go)}});
$('#ask').onclick=()=>{sfx('pick');startQuiz()};$('#toPacks').onclick=()=>{sfx('pick');go('packs')};
function swatches(){$('#sw').innerHTML=SW.map((w,i)=>`<button data-s="${i}" aria-label="${i?'Цвет '+i:'Родной цвет'}" aria-pressed="${S.pal==i}" style="--c:${w?w[0]:(cfg?.pal?.leaf||'#3fbf5f')}">${i?'':'<i></i>'}</button>`).join('')}
$('#sw').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b||!cfg)return;S.pal=+b.dataset.s;repaint();rev=calm?1:0;swatches();save();sfx('pick')});
$('#snow').onclick=()=>{S.snow=S.snow?0:1;$('#snow').setAttribute('aria-pressed',!!S.snow);save()};
let tt=0;function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),4200)}

/* ---- Звук: музыкальная шкатулка, мелодии в общественном достоянии ---- */
let AC=null,out=null,song=0,next=0,note=0;
const N={C:0,D:2,E:4,F:5,G:7,A:9,B:11},hz=s=>{const m=/([A-G])(b|#)?(\d)/.exec(s);return 440*Math.pow(2,(N[m[1]]+(m[2]=='b'?-1:m[2]=='#'?1:0)+(+m[3]+1)*12-69)/12)};
const parse=s=>s.trim().split(/\s+/).map(x=>{const[n,d]=x.split(':');return[n,+(d||1)]});
const SONGS=[
 {b:.3,n:parse('E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5:1.5 D5:.5 E5:4 F5 F5 F5:1.5 F5:.5 F5 E5 E5 E5:.5 E5:.5 E5 D5 D5 E5 D5:2 G5:2 E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5:1.5 D5:.5 E5:4 F5 F5 F5:1.5 F5:.5 F5 E5 E5 E5:.5 E5:.5 G5 G5 F5 D5 C5:4 R:4')},
 {b:.4,n:parse('Bb5 A5:.5 Bb5:.5 G5 '.repeat(8)+'Bb5 A5:.5 Bb5:.5 G5 Bb5 A5:.5 Bb5:.5 G5 D5:3 R:3'),bass:['G3','F3','Eb3','D3']},
 {b:.34,n:parse('G4 E5 E5 D5 E5 C5 G4 G4 G4 E5 E5 F5 D5 G5:3 G4 A4 A4 F5 F5 E5 D5 C5 G4 E5 E5 D5 E5 C5:3 R:3')},
 {b:.36,n:parse('G4 C5 C5:.5 D5:.5 C5:.5 B4:.5 A4 A4 A4 D5 D5:.5 E5:.5 D5:.5 C5:.5 B4 G4 G4 E5 E5:.5 F5:.5 E5:.5 D5:.5 C5 A4 G4:.5 G4:.5 A4 D5 B4 C5:2 R:3')}];
function bell(f,t,d=.9,v=.12,type='triangle'){for(const[k,g]of[[1,1],[3.01,.22]]){const a=AC.createOscillator(),e=AC.createGain();a.type=k==1?type:'sine';a.frequency.value=f*k;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(v*g,t+.006);e.gain.exponentialRampToValueAtTime(.0004,t+d/k);a.connect(e).connect(out);a.start(t);a.stop(t+d/k+.05)}}
let beat=0;function sched(){if(!AC||!S.sound||AC.state!='running')return;if(next<AC.currentTime)next=AC.currentTime+.1;while(next<AC.currentTime+.6){const g=SONGS[song],[n,d]=g.n[note];if(n!='R'){bell(hz(n),next,1.3,.09);if(g.bass&&beat%3==0)bell(hz(g.bass[Math.floor(beat/6)%4]),next,1.8,.07)}beat+=d;next+=d*g.b;if(++note>=g.n.length){note=0;beat=0;song=(song+1)%SONGS.length}}}
setInterval(sched,150);
function sound(on){S.sound=on?1:0;$$('.snd').forEach(b=>{b.setAttribute('aria-pressed',!!on);b.textContent=on?'Звук вкл':'Звук выкл'});if(on){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(!out){out=AC.createGain();out.gain.value=.8;out.connect(AC.destination)}AC.resume()}catch{}}else if(AC)AC.suspend();save()}
$$('.snd').forEach(b=>b.onclick=()=>sound(!S.sound));
function sfx(k){if(!AC||!S.sound||AC.state!='running')return;const t=AC.currentTime;
  if(k=='nibble'){bell(190,t,.06,.04,'square')}else if(k=='tap')bell(520+Math.random()*80,t,.12,.05,'square');else if(k=='pick')bell(660,t,.18,.08);else if(k=='buy'){bell(660,t,.2,.09);bell(990,t+.08,.3,.09)}
  else if(k=='eat'){bell(210,t,.08,.12,'square');bell(170,t+.09,.08,.1,'square')}else if(k=='win')[523,659,784,1047].forEach((f,i)=>bell(f,t+i*.09,.7,.1));else if(k=='legend')[392,523,659,784,1047,1319,1568].forEach((f,i)=>bell(f,t+i*.1,1.4,.11));
  else{const n=k=='rustle'?.22:.12,b=AC.createBuffer(1,AC.sampleRate*n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)*(k=='rustle'?Math.random():1);const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();f.type=k=='rustle'?'highpass':'lowpass';f.frequency.value=k=='rustle'?2400:700;g.gain.value=k=='rustle'?.16:.3;s.buffer=b;s.connect(f).connect(g).connect(out);s.start(t)}}
/* звук был включён в прошлый раз: оживляем после первого касания */
addEventListener('pointerdown',()=>{if(S.sound&&!AC)sound(1)},{once:true});

/* ---- Ожидание, полночь, письмо ---- */
function tick(){
  if(document.body.dataset.v!='wait')return;const s=Math.max(0,Math.ceil((TARGET-Date.now())/1000));
  if(isOpen()){midnight();return}
  const d=Math.floor(s/86400),h=Math.floor(s/3600)%24,m=Math.floor(s/60)%60,p=n=>String(n).padStart(2,'0');$('#clock').innerHTML=(d?[[d,plural(d,'день','дня','дней')]]:[]).concat([[p(h),plural(h,'час','часа','часов')],[p(m),plural(m,'минута','минуты','минут')],[p(s%60),plural(s%60,'секунда','секунды','секунд')]]).map(([a,b])=>`<div><b>${a}</b><span>${b}</span></div>`).join('')}
setInterval(tick,250);
function midnight(){balls=[];hold=null;document.body.dataset.v='letter';mode='tree';S.pal=0;show('classic',{bg:'bokeh'});layout();burst(stage.cx,stage.cy,260);flashC='#ffd95a';flash=.9;sfx('legend')}
$('#begin').onclick=()=>{S.hello=1;save();startQuiz()};
$('#clear').onclick=()=>{balls=[];sfx('puff')};
function waitMode(){document.body.dataset.v='wait';mode='wait';sprout=sprout||makeModel(SPROUT,{},1);A.set('classic');A.palette({trunk:'#c08a50',o3:'#ff8a2b',b1:'#6b7390',b2:'#3d4560',b3:'#8b93b8'});layout();tick()}

/* ---- Панель проверки: только для автора ---- */
if(PREVIEW){$('#test').hidden=false;$('#tbtn').onclick=()=>{$('#tmenu').hidden=!$('#tmenu').hidden};
$('#tmenu').onclick=e=>{const k=e.target.dataset.k;if(!k)return;$('#tmenu').hidden=true;document.body.classList.remove('quiz','opening');quiz=null;won=null;
  if(k=='wait'){testOpen=false;S.hello=0;waitMode()}if(k=='open'){testOpen=true;midnight()}if(k=='rich'){S.coins+=50000;coins();toast('+50 000 мандаринок');if(document.body.dataset.v=='packs')drawPacks()}if(k=='ups'){S.me=1;S.up=S.up.map(v=>Math.min(10,v+3));save();go('guy')}
  if(k=='all'){T.forEach(t=>S.seen[t.id]=S.seen[t.id]||1);S.hello=1;S.bgs=[...STARTBG,...BGNEW.map(b=>b.id)];save();go('coll')}
  if(k=='wipe'){for(const q in S)delete S[q];Object.assign(S,{coins:0,up:[0,0,0,0,0],seen:{},opened:0,pity:0,cur:null,pal:0,snow:1,sound:0,ts:Date.now(),hello:0,men:0,quiz:0,qday:'',bgs:[...STARTBG],bg:'',me:0});save();testOpen=false;balls=[];waitMode();coins()}}}

/* ---- Чтобы страница не увеличивалась и не прыгала ---- */
for(const ev of['gesturestart','gesturechange','dblclick','contextmenu'])document.addEventListener(ev,e=>e.preventDefault(),{passive:false});
document.addEventListener('touchmove',e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});
let rz=0;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{layout();if(mode=='guy')guySize()},120)});

/* ---- Старт ---- */
$('#snow').setAttribute('aria-pressed',!!S.snow);$$('.snd').forEach(b=>b.textContent=S.sound?'Звук вкл':'Звук выкл');coins();
const boot=()=>{if(S.hello){offline(S.ts);go('tree')}else waitMode();requestAnimationFrame(frame)};
Promise.race([document.fonts?Promise.all([document.fonts.load('600 16px "JetBrains Mono"','Aя@'),document.fonts.load('600 16px Handjet','Ая1')]):0,new Promise(r=>setTimeout(r,1200))]).then(boot,boot);
}
