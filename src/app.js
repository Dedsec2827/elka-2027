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
const S=Object.assign({coins:0,up:[0,0,0,0,0],seen:{},opened:0,pity:0,cur:null,pal:0,snow:1,sound:0,ts:Date.now(),hello:0,men:0,quiz:0,qday:'',bgs:[...STARTBG],bg:'',me:0,pets:0,gran:0,intro:0,gday:'',yard:[]},(()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return{}}})());
if(!Array.isArray(S.bgs))S.bgs=[...STARTBG];if(levels(S))S.me=1;let wiped=0;const save=()=>{if(wiped)return;S.ts=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
let testOpen=false;const isOpen=()=>testOpen||Date.now()>=TARGET||S.hello>0;

/* ---- Экран: символьный холст ---- */
/* телефон лежит на боку: показываем просьбу повернуть, а игру не перестраиваем */
const lying=matchMedia('(orientation:landscape) and (max-height:540px) and (pointer:coarse)');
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
let dyn=null;
function show(id,c,grow=true,ready=null){
  tree=typeof id=='string'?TI[id]:id;cfg={...(tree.c||{}),...c};dyn=tree.dyn?tree.dyn():null;if(dyn)dyn.upd(time);model=dyn?dyn.M:ready||makeModel(tree,cfg,1);A.set(cfg.cs);repaint();rev=grow&&!calm?0:1;if(grow)rot=cfg.face?-.5:.4;vr=0;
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
let balls=[],hold=null,ground=0,sprout=null,quip=0,trail=[],heaps=[],yard=0,yardM=null;
const GRAV=1500,MAXB=21;
function groundInit(){ground=stage.cy+stage.s*.62;for(const b of balls){b.x=clamp(b.x,20,innerWidth-20);if(!b.on)b.y=clamp(b.y,ground+8,innerHeight-20)}}
const kids=b=>balls.filter(k=>k.on==b),rootOf=b=>b.on?rootOf(b.on):b,chain=b=>{const k=kids(b)[0];return[b,...(k?chain(k):[])]};
const newBall=(x,y,r)=>({x,y,r,vx:0,vy:0,rot:Math.random()*6,sq:0,hop:0,on:null,air:0,floor:y});
/* верхние шары тянутся за нижними с небольшой упругостью */
function follow(b,dt){const o=b.on;if(!o)return;const k=Math.min(1,dt*26);b.x+=(o.x-b.x)*k;b.y+=(o.y-(o.r+b.r)*.8-b.y)*Math.min(1,dt*34)}
function drawBall(b,z){
  const cw=A.gw/A.d,ch=A.gh/A.d,s='.~~%*%%',q=b.sq>0?.24*sin(b.sq*9)*b.sq*2:0,rx=b.r*(1+q),ry=b.r*(1-q),oy=b.r-ry,co=cos(b.rot),si=sin(b.rot);
  for(let y=-ry;y<=ry;y+=ch)for(let x=-rx;x<=rx;x+=cw){const X=x/rx,Y=y/ry,d=X*X+Y*Y;if(d>1)continue;const nz=Math.sqrt(1-d),tx=(X*co+Y*si)*5,ty=(Y*co-X*si)*5,u=.25-.45*X-.4*Y+.55*nz+.13*sin(tx*1.7+nz*3)*sin(ty*1.9);A.px(b.x+x,b.y+y+oy,s[clamp(Math.floor(u*6),0,6)],'snow',u<.35?0:u<.6?1:u<.9?2:3,z)}
}
function drawMan(root,z){
  const c=chain(root);if(c.length<3)return;const h=c[2],m=c[1],r=h.r,p=(b,x,y,g,k,l=3)=>A.px(b.x+x*b.r,b.y+y*b.r,g,k,l,z+1),cw=A.gw/A.d,w=root.hop>0?sin(root.hop*16)*5:0;
  for(const s of[-1,1]){p(h,s*.36,-.18,'@','ink');p(m,0,-.35+.35*(s+1),'o','ink');for(let i=0;i<7;i++)A.px(m.x+s*(m.r+i*cw),m.y-m.r*.2-i*(3.4+(s>0?w*.5:0)),s<0?'\\':'/','trunk',3,z+1)}
  for(let i=0;i<3;i++)A.px(h.x+i*cw,h.y+r*.12,'>','o3',3,z+1);
  for(let i=-2;i<=2;i++)p(h,i*.17,.5-Math.abs(i)*.07,'.','ink');
  for(let x=-r*.95;x<=r*.95;x+=cw)A.px(h.x+x,h.y+r*.86,x>r*.3&&x<r*.6?'#':'=','red',3,z+2);
  for(let y=0;y<r*.95;y+=A.gh/A.d)for(let x=-r*.55;x<=r*.55;x+=cw)A.px(h.x+x,h.y-r*.75-y,y<8?'%':'#',y<8?'red':'blue',y<8?3:2,z+2);
  for(let x=-r*.9;x<=r*.9;x+=cw)A.px(h.x+x,h.y-r*.7,'=','blue',3,z+3);
}
/* брызги снега и сугробик, который медленно тает */
function splat(x,y,r,vx=0,floor=y,dressed){
  const n=Math.round(r*(dressed?1.5:1.3));for(let i=0;i<n;i++){const a=Math.random()*TAU,v=40+Math.random()*(150+r*3);parts.push({x:x+cos(a)*r*.6,y:y+sin(a)*r*.6,vx:cos(a)*v+vx*.3,vy:sin(a)*v-120,l:.45+Math.random()*.7,m:dressed&&i%5==0?pick(['red','blue','o3','trunk']):'snow',c:pick('*.%~o')})}
  heaps.push({x,y:floor,w:r*1.7,t:7});if(heaps.length>14)heaps.shift();sfx('puff')}
function crumble(b,vx=0){
  const full=chain(rootOf(b)).length>=3,fl=rootOf(b).floor||rootOf(b).y;for(const k of kids(b)){k.on=null;k.air=1;k.soft=1;k.vx=vx*.12+(Math.random()-.5)*60;k.vy=-90;k.floor=fl}
  if(hold&&hold.b==b)hold=null;balls=balls.filter(o=>o!=b);splat(b.x,b.y,b.r,vx,fl,full)}
/* куда сядет шар, если отпустить */
function seat(b){const mine=chain(b);return balls.filter(o=>!mine.includes(o)&&!o.air&&!kids(o).length&&chain(rootOf(o)).length+mine.length<=3&&Math.abs(o.x-b.x)<o.r*1.05+4&&b.y<o.y+o.r*.25&&o.y-b.y<(o.r+b.r)*1.9).sort((p,q)=>Math.hypot(p.x-b.x,p.y-p.r-b.y)-Math.hypot(q.x-b.x,q.y-q.r-b.y))[0]}
function physics(dt){
  if(hold){const b=hold.b;
    if(hold.make&&!hold.moved){b.r=Math.min(48,b.r+dt*34*(1-b.r/56));b.rot+=dt*2.4;if(Math.random()<dt*26){const a=Math.random()*TAU,d=b.r+22;parts.push({x:b.x+cos(a)*d,y:b.y+sin(a)*d*.6,vx:-cos(a)*85,vy:-sin(a)*52-30,l:.26,m:'snow',c:pick('.*')})}}
    if(hold.moved){const k=Math.min(1,dt*24),dx=(hold.tx-b.x)*k,dy=(hold.ty-b.y)*k;b.x+=dx;b.y+=dy;const low=b.y>ground+4;b.rot+=dx/Math.max(10,b.r);
      if(low&&!hold.full&&!b.on&&!seat(b)){const d=Math.hypot(dx,dy);b.r=Math.min(48,b.r+d*.03*(1-b.r/54));b.floor=b.y;if(d>1.2)trail.push({x:b.x,y:b.y+b.r*.8,w:b.r*.55,t:5})}}}
  if(trail.length>150)trail.splice(0,trail.length-150);
  for(const b of[...balls]){if(!balls.includes(b))continue;if(b.hop>0)b.hop-=dt;if(b.sq>0)b.sq-=dt;
    if(!b.air)continue;b.vy+=GRAV*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.rot+=b.vx*dt/Math.max(10,b.r);
    if(b.x<b.r||b.x>innerWidth-b.r){b.x=clamp(b.x,b.r,innerWidth-b.r);b.vx*=-.5}
    const v=Math.hypot(b.vx,b.vy);let gone=0;
    if(!b.soft&&v>240){const mine=chain(b);for(const o of balls){if(mine.includes(o)||o.air||hold&&hold.b==o)continue;if(Math.hypot(o.x-b.x,o.y-b.y)<(o.r+b.r)*.84){const man=chain(rootOf(o)).length>=3,vx=b.vx;crumble(o,vx);for(const m of mine.reverse())if(balls.includes(m))crumble(m,-vx*.3);if(man)say(pick(['Эй! Я только собрался!','Прямое попадание!','Снеговик рассыпался, но не обиделся']));shakeY=.35;gone=1;break}}}
    if(gone||!balls.includes(b))continue;
    if(b.vy>0&&b.y>=b.floor){if(!b.soft||b.vy>950){for(const m of chain(b).reverse())if(balls.includes(m))crumble(m,b.vx)}
      else{b.y=b.floor;if(b.vy>330){b.vy*=-.22;b.vx*=.4}else{b.air=0;b.soft=0;b.vx=b.vy=0}b.sq=.35;sfx('puff');keepYard()}}}
  for(const r of balls.filter(b=>!b.on))for(const b of chain(r).slice(1))follow(b,dt);
}
let shakeY=0;
function waitScene(dt){
  physics(dt);backdrop(BG.stars);const rows=A.rows,g0=Math.floor(ground*A.d/A.gh),ph=A.gh/A.d,pw=A.gw/A.d;
  for(let r=g0;r<rows;r++)for(let c=0;c<A.cols;c++){const w=sin(c*.12+r*.6)+sin(c*.31-r*.35);if(r==g0&&w<0)continue;const k=(c*7+r*13)%11;A.put(c,r,w>.9?'~':k<3?'.':k==5?'*':' ','snow',r-g0<3?1:0,-40)}
  trail=trail.filter(t=>(t.t-=dt)>0);for(const t of trail)for(let x=-t.w;x<=t.w;x+=pw)A.px(t.x+x,t.y,Math.abs(x)>t.w-pw?'~':' ','snow',t.t>2?2:1,-39);
  heaps=heaps.filter(h=>(h.t-=dt)>0);for(const h of heaps){const q=Math.min(1,h.t/3);for(let y=0;y<3;y++)for(let x=-h.w*(1-y*.3)*q;x<=h.w*(1-y*.3)*q;x+=pw)if(hh(x+h.x,y+1)>.25)A.px(h.x+x,h.y+4-y*ph,y==2?'.':hh(x,y)>.5?'*':'%','snow',h.t>2?2:1,-38)}
  A.model(yard&&yardM?yardM:sprout,{cx:stage.cx,cy:stage.cy-(yard?stage.s*.12:0),s:stage.s*(yard?.84:.72),rot:time*.35,t:time,rev:1});
  const roots=balls.filter(b=>!b.on).sort((a,b)=>(a.air?a.floor:a.y)-(b.air?b.floor:b.y));
  roots.forEach((r,i)=>{const c=chain(r),h=r.hop>0?Math.abs(sin(r.hop*9))*12:0;
    if(r.air||hold&&hold.b==r&&r.y<ground)for(let x=-r.r*.7;x<=r.r*.7;x+=pw)A.px(r.x+x,Math.max(ground+6,r.floor)+4,'.','snow',2,-37);
    for(const b of c)b.y-=h;c.forEach((b,j)=>drawBall(b,10+i*3+j*.1));drawMan(r,11+i*3);for(const b of c)b.y+=h});
  /* подсказка: сюда шар сядет ровно */
  if(hold&&hold.moved&&!hold.full){const t=seat(hold.b);if(t)for(let a=0;a<14;a++){const q=a/14*TAU+time*2;A.px(t.x+cos(q)*(t.r+7),t.y-t.r*.2+sin(q)*(t.r+7),'+','top',3,90)}}
  particles(dt);snowfall(dt);if(shakeY>0)shakeY-=dt;
}
const near=(x,y)=>[...balls].sort((a,b)=>b.y-a.y).find(b=>Math.hypot(b.x-x,b.y-y)<Math.max(27,b.r+8));
function manMade(root){S.men++;save();root.hop=.9;sfx('win');buzz(25);const g=S.men<=6?15:0;if(g){S.coins+=g;coins()}say(g?`Снеговик ${S.men} из 6 готов! +${g} мандаринок`:pick(['Ещё один! Скоро их будет больше, чем нас','Снеговик передаёт привет','Этот похож на стоматолога']));secrets()}
const buzz=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch{}};
function say(t,ms=2600){const e=$('#say');e.textContent=t;e.classList.add('on');clearTimeout(quip);quip=setTimeout(()=>e.classList.remove('on'),ms)}
/* снеговики остаются стоять до следующего визита */
function keepYard(){if(lying.matches)return;S.yard=balls.filter(b=>!b.air).map(b=>[+(b.x/innerWidth).toFixed(3),+(b.y/innerHeight).toFixed(3),Math.round(b.r),balls.filter(b=>!b.air).indexOf(b.on)]);save()}
function loadYard(){balls=(Array.isArray(S.yard)?S.yard:[]).map(([x,y,r])=>newBall(x*innerWidth,y*innerHeight,r));(S.yard||[]).forEach(([,,,o],i)=>{if(o>=0&&balls[o]&&o!=i)balls[i].on=balls[o]});for(const b of balls)b.floor=b.y}
function yardDown(e){const x=e.clientX,y=e.clientY,b=near(x,y);
  if(b){if(b.air){b.air=0;b.soft=0}const full=chain(rootOf(b)).length>=3,k=full?rootOf(b):b;if(!full&&k.on){k.floor=rootOf(k).y;k.on=null}hold={id:e.pointerId,b:k,dx:k.x-x,dy:k.y-y,x,y,tx:k.x,ty:k.y,full,h:[[performance.now(),x,y]]}}
  else if(y>ground-6){if(balls.length>=MAXB){say('Снег кончился. Разбей что-нибудь или нажми «Убрать снежки»');return}const n=newBall(x,Math.max(y,ground+6),8);balls.push(n);hold={id:e.pointerId,b:n,dx:0,dy:0,make:1,x,y,tx:x,ty:y,h:[[performance.now(),x,y]]};sfx('puff')}}
function yardMove(e){const h=hold;if(Math.hypot(e.clientX-h.x,e.clientY-h.y)>7)h.moved=1;h.h.push([performance.now(),e.clientX,e.clientY]);if(h.h.length>12)h.h.shift();h.tx=clamp(e.clientX+h.dx,8,innerWidth-8);h.ty=clamp(e.clientY+h.dy,24,innerHeight-14)}
function yardUp(){const h=hold,b=h.b,t1=performance.now();hold=null;
  if(h.full&&!h.moved){b.hop=.7;say(pick(['Ась, с наступающим! Я пока постою','У меня нос из морковки, а у тебя мандаринки','Потрогала снеговика: удача на весь год']));return}
  if(!h.moved){b.sq=.3;keepYard();return}
  const old=h.h.find(q=>t1-q[0]<75)||h.h[h.h.length-1],n=h.h[h.h.length-1],dt=Math.max(.012,(n[0]-old[0])/1000),fresh=t1-n[0]<70;let vx=(n[1]-old[1])/dt,vy=(n[2]-old[2])/dt;const v=Math.hypot(vx,vy);
  /* резкое движение: бросок */
  if(fresh&&v>540){const k=Math.min(1,1500/v);b.on=null;b.air=1;b.soft=0;b.vx=vx*k;b.vy=Math.min(vy*k,-230);b.floor=clamp(Math.max(b.floor,ground+10),ground+10,innerHeight-24);sfx('whoosh');return}
  const t=!h.full&&seat(b);
  if(t){b.on=t;b.air=0;if(b.r>t.r*.88)b.r=t.r*.88;b.sq=.35;t.sq=.35;sfx('puff');buzz(12);const root=rootOf(b);if(chain(root).length==3)manMade(root);keepYard()}
  else if(b.y<ground+4){b.vx=vx*.15;b.vy=0;b.air=1;b.soft=1;b.floor=ground+10+Math.random()*14}
  else{b.floor=b.y;keepYard()}}

/* ---- Касания по сцене ---- */
const sky=$('#sky');
sky.addEventListener('pointerdown',e=>{
  if(drag||hold)return;try{sky.setPointerCapture(e.pointerId)}catch{}
  if(mode=='wait'){yardDown(e);return}
  if(mode=='finale')return;if(mode=='bag'){tapBag();return}
  drag={id:e.pointerId,x:e.clientX,r:rot,lx:e.clientX,t:performance.now(),t0:performance.now()};vr=0;
});
sky.addEventListener('pointermove',e=>{
  if(hold&&hold.id==e.pointerId)yardMove(e);
  if(drag&&drag.id==e.pointerId){const dx=e.clientX-drag.lx;rot+=dx*.0095;vr=dx*.0095;drag.lx=e.clientX}
});
const up=e=>{if(hold&&hold.id==e.pointerId)yardUp();if(drag&&drag.id==e.pointerId){if(performance.now()-drag.t>40&&Math.abs(vr)<.002)vr=0;if(e.type=='pointerup'&&document.body.classList.contains('clean')&&Math.abs(e.clientX-drag.x)<7&&performance.now()-drag.t0<400)clean(false);else if(e.type=='pointerup'&&tree&&tree.id=='final'&&mode=='tree'&&Math.abs(e.clientX-drag.x)<7&&performance.now()-drag.t0<400){if(document.body.classList.contains('fin'))finaleEnd();else{burst(e.clientX,e.clientY,110,Array.from({length:14},(_,i)=>'r'+i));sfx('win')}}drag=null}};
addEventListener('pointerup',up);addEventListener('pointercancel',up);

/* ---- Кадр ---- */
let last=0,slow=0,frames=0;
function frame(now){
  requestAnimationFrame(frame);if(document.hidden)return;const el=now-last;if(el<31)return;last=now;const dt=Math.min(.08,el/1000);time+=dt;earn(dt);if(lying.matches)return;
  if(mode=='guy'){guyFrame(dt);return}if(mode=='grid'){if(tab=='forest')forestFrame(dt);return}
  const t0=performance.now();let lay=0;
  if(mode=='finale'){finaleScene(dt);return}
  if(dyn&&mode=='tree')dyn.upd(time);
  if(mode=='wait'){A.clear();waitScene(dt)}
  else{
    const b=mode=='bag'?BG.bokeh:bgOf();lay=1;A.layer(()=>backdrop(b),b.id+A.pv,time);A.clear();if(S.snow||mode=='bag')snowfall(dt,cfg&&cfg.bg=='blizzard'?2:1);
    if(!drag){if(cfg&&cfg.face){rot+=vr;vr*=.94;if(Math.abs(vr)<.004){const r=Math.atan2(sin(rot),cos(rot));rot=r+(.42*sin(time*.6)-r)*Math.min(1,dt*1.4)}}else{rot+=vr+(calm?0:dt*.5);vr*=.94}}
    const cap=quiz&&quiz.i?.17+.045*quiz.i:1;if(calm&&cap<1)rev=cap;if(rev<cap)rev=Math.min(cap,rev+dt/1.25);
    if(model){let x=0,ro=0;if(mode=='bag'){bagShake*=.9;ro=sin(time*38)*bagShake*.16;x=sin(time*31)*bagShake*9}
      A.model(model,{cx:stage.cx+x,cy:stage.cy,s:stage.s*(mode=='bag'?bagS:dyn?.82:1),rot:mode=='bag'?.45*sin(time*.9):rot,t:time,rev,roll:ro,tint:dyn&&mode!='bag'?dyn.tint:null});if(dyn&&mode!='bag')A.model(dyn.shell,{cx:stage.cx,cy:stage.cy,s:stage.s*.82,rot,t:time,rev,zb:-.2})}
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
let awayAt=0;document.addEventListener('visibilitychange',()=>{if(document.hidden){awayAt=Date.now();save();if(AC)AC.suspend()}else{askUi();giftUi();if(awayAt)offline(awayAt);awayAt=0;last=performance.now();if(AC&&S.sound)AC.resume()}});
function offline(from){const s=clamp((Date.now()-from)/1000,0,8*3600),g=Math.floor(s*rate(S)*.35);if(s>60&&g>0){S.coins+=g;coins();toast(`Пока тебя не было, прикатилось ${fmt(g)} ${plural(g,'мандаринка','мандаринки','мандаринок')}`)}}

/* ===== Серёжа и мандаринки ===== */
const gc=$('#guy'),guyCtx=gc.getContext('2d');let gx=guyCtx;let gu=1,GW=0,GH=0,fruit=[],drops=[],wave=0,pops=[],blink=0,gsnow=[],lastTap=0,turn=0,shock=0,nextShock=0,catX=0,catDir=1,santa=0,heap=[];
function guySize(){const r=gc.parentElement.getBoundingClientRect();gu=Math.max(3,Math.floor(Math.min(r.width/74,r.height/62)*2)/2);const d=Math.min(2,devicePixelRatio||1);GW=Math.ceil(r.width/gu);GH=Math.ceil(r.height/gu);gc.width=r.width*d;gc.height=r.height*d;gx.setTransform(gu*d,0,0,gu*d,0,0);gsnow=Array.from({length:40},()=>[Math.random()*GW,Math.random()*GH,3+Math.random()*6]);heapUp()}
/* гора за спиной растёт с каждым улучшением */
function heapUp(){heap=[];const n=levels(S),rows=Math.min(11,Math.ceil(n/4.2)),rnd=rngOf(7);for(let r=0;r<rows;r++){const w=(rows-r)*2.6+Math.min(10,n*.3);for(let i=-w/2;i<w/2;i++)heap.push([Math.round(i*4+(r%2)*2+rnd()*1.4),-2-r*3-Math.floor(rnd()*1.3),rnd()])}}
/* кто ест: Ася с самого начала, Серёжа приходит за одну мандаринку */
let leave=0,fade=0,shd='#b9c8e4';const asya={x:null,chew:0,arms:[0,.5],hw:7},serg={x:null,chew:0,arms:[.45,.95],hw:10};
const R=(x,y,w,h,c)=>{gx.fillStyle=c;gx.fillRect(Math.round(x),Math.round(y),w,h)};
const mand=(x,y,big=1)=>{if(big){R(x-2,y-1,5,4,'#ff9430');R(x-1,y-2,3,6,'#ff9430');R(x-1,y-1,1,2,'#ffc27a');R(x+1,y+2,2,1,'#d96a18');R(x,y-3,1,1,'#7a5230');R(x+1,y-4,2,1,'#5ac85a')}else{R(x-1,y-1,3,3,'#ff9430');R(x-1,y-1,1,1,'#ffc27a');R(x+1,y-2,1,1,'#5ac85a')}};
const pline=(x0,y0,x1,y1,w,c)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let i=0;i<=n;i++)R(lerp(x0,x1,i/n)-w/2,lerp(y0,y1,i/n)-w/2,w,w,c)};
function drawGranny(x,g){const s=shock>0,y=g-23;
  R(x-6,g-1,13,2,'#b9c8e4');R(x-5,y+11,11,12,'#6a4a8a');R(x-6,y+17,13,6,'#6a4a8a');R(x-3,y+12,7,10,'#e8e0f0');for(let i=0;i<3;i++)R(x-2+i*2,y+14+i*2,1,1,'#e8323c');
  R(x-5,y+1,11,11,'#d8483f');R(x-4,y,9,2,'#d8483f');for(const[a,b]of[[-3,1],[1,0],[4,3],[-5,5]])R(x+a,y+b,1,1,'#ffd98a');R(x-3,y+3,7,7,'#f0c4a0');R(x-3,y+3,7,1,'#d8d8e0');
  R(x-3,y+(s?4:5),3,s?3:2,'#ffffff');R(x+1,y+(s?4:5),3,s?3:2,'#ffffff');R(x-2,y+(s?5:6),1,1,'#22252f');R(x+2,y+(s?5:6),1,1,'#22252f');R(x-3,y+4,3,1,'#8a7a90');R(x+1,y+4,3,1,'#8a7a90');
  if(s){R(x-1,y+8,3,2,'#7a1f28');R(x-5,y+7,2,3,'#f0c4a0');R(x+4,y+7,2,3,'#f0c4a0');R(x+8,y-2,1,3,'#fff');R(x+8,y+2,1,1,'#fff')}else{R(x-1,y+9,3,1,'#a85a50');R(x-7,y+13,2,6,'#6a4a8a');R(x+6,y+13,2,6,'#6a4a8a');R(x+6,y+19,6,4,'#a8683a');mand(x+8,y+18,0);mand(x+10,y+18,0)}
  R(x-2,y+10,5,2,'#d8483f')}
function drawTree(x,g,l){const h=10+l*2.2,w=5+l*.95,y=g-h;R(x-w*.7,g-1,w*1.4,2,'#b9c8e4');R(x-1,y+h*.4,3,h*.6,'#7a4f30');for(let j=-w;j<=w*.85;j++){const q=Math.floor(Math.sqrt(Math.max(0,w*w-j*j))*(1+.06*sin(j*2)));R(x-q,y+j*.8,q*2+1,1,j<-w*.3?'#4fae52':j<w*.3?'#3f9a48':'#2f8040')}const rnd=rngOf(3);for(let i=0;i<(leave&&leave.t>1?0:3+l*1.6);i++){const a=rnd()*TAU,r=Math.sqrt(rnd())*w*.78;mand(x+cos(a)*r,y+sin(a)*r*.75,l>5&&i%3==0)}}
function drawCat(x,g,d){const step=Math.floor(time*7)%2,c='#7d8292',k='#5f6474',m=v=>x+v*d;const B=(a,y,w,h,q)=>R(d>0?x+a:x-a-w+1,y,w,h,q);
  R(x-8,g-1,17,2,'#b9c8e4');B(-7,g-9,13,6,c);B(-6,g-10,10,1,c);B(-7,g-6,13,2,k);B(-10,g-14+step,2,7,c);B(-9,g-9,2,2,c);
  B(-6+step,g-3,2,3,k);B(-3-step,g-3,2,3,c);B(1+step,g-3,2,3,k);B(4-step,g-3,2,3,c);
  B(4,g-15,9,8,c);B(4,g-18,2,3,c);B(10,g-18,2,3,c);B(5,g-17,1,1,'#e8a0a8');B(3,g-12,11,4,c);
  if(sin(time*.8)>-.95){B(6,g-13,2,2,'#ffb52e');B(10,g-13,2,2,'#ffb52e');B(7,g-13,1,2,'#14161f');B(11,g-13,1,2,'#14161f')}else{B(6,g-12,2,1,k);B(10,g-12,2,1,k)}B(9,g-11,1,1,'#4c5060');if(!leave&&!S.home)mand(m(11),g-7,0)}
function drawSanta(x,y){const w=Math.floor(time*8)%2;for(const[dx,dy]of[[26,1],[36,0]]){R(x+dx,y+dy,7,4,'#9a6438');R(x+dx+6,y+dy-4,3,4,'#9a6438');R(x+dx+8,y+dy-2,2,2,dx>30?'#ff4d4d':'#5a3a24');R(x+dx+5,y+dy-7,1,3,'#d8b88a');R(x+dx+8,y+dy-7,1,3,'#d8b88a');R(x+dx+4,y+dy-6,1,1,'#d8b88a');R(x+dx+(w?0:1),y+dy+4,1,3,'#7a4c28');R(x+dx+(w?6:5),y+dy+4,1,3,'#7a4c28')}
  R(x+15,y+2,22,1,'#ffd35a');R(x-2,y,17,6,'#c8323c');R(x-3,y-4,3,8,'#c8323c');R(x-2,y+5,17,1,'#ffd35a');R(x-4,y+8,22,1,'#ffd35a');R(x,y+6,1,2,'#ffd35a');R(x+12,y+6,1,2,'#ffd35a');R(x-1,y-6,7,6,'#ff9430');for(let i=0;i<3;i++)mand(x+i*2.5,y-7+(i%2),0);
  R(x+7,y-6,6,7,'#e23b3f');R(x+8,y-11,5,5,'#f2c8a0');R(x+8,y-8,5,3,'#fff');R(x+7,y-13,6,2,'#fff');R(x+8,y-15,4,2,'#e23b3f');R(x+6,y-15,2,2,'#fff');R(x+11,y-10,1,1,'#22252f')}
function drawBag(x,g,l){const w=4+Math.min(5,l*.6),h=5+l*.7;R(x-w,g-1,w*2+1,2,'#b9c8e4');for(let i=0;i<Math.ceil(h/3);i++)for(let k=-w+2;k<=w-1;k+=3)mand(x+k,g-2-i*3,0);for(let j=0;j<h;j++)for(let k=-w;k<=w;k++)if((k+j)%3==0||(k-j)%3==0)if(Math.abs(k)<=w-(j<1?1:0))R(x+k,g-1-j,1,1,(k+j)%3==0?'#5f9ad8':'#7ab0e8');pline(x-w,g-h,x-1,g-h-6,1,'#7ab0e8');pline(x+w,g-h,x+1,g-h-6,1,'#7ab0e8')}
const label=(t,x,y)=>{gx.textAlign='center';gx.font='700 6px "Handjet",monospace';gx.fillStyle='#0b0c11';gx.fillText(t,x,y+.5);gx.fillStyle='#fff';gx.fillText(t,x,y)};
/* руки: с улучшениями сами берут мандаринки и несут ко рту */
function drawArms(p,cx,sy,my,c1,c2,skin,w,book){
  const auto=rate(S)>0&&!leave&&!S.home,two=levels(S)>=12,W=p.hw;
  for(const[i,s]of[[0,-1],[1,1]]){const act=auto&&(two||i==(p==asya?1:0)),sx=cx+s*W;let hx=cx+s*(W+2),hy=sy+10,f=0;
    if(act){const q0=p.arms[i],q=q0<.5?q0*2:(1-q0)*2,e=q*q*(3-2*q);hx=lerp(cx+s*(W+4),cx+s*5,e);hy=lerp(sy+12,my,e);f=q0<.5}
    else if(p.th>0&&i==(p==asya?1:0)){if(p.th>.16){hx=cx+s*(W-1);hy=sy-11;R(hx-2,hy-4,4,4,'#fff')}else{hx=cx+s*(W+8);hy=sy-1}}
    else if(p.dance){[hx,hy]=dancePose(cx,sy,s,W)}
    else if(wave>0&&i==(p==asya?0:1)&&p.wave){hx=cx+s*(W+3+Math.floor(wave*8)%2*2);hy=sy-12}
    const ex=cx+s*(W+(act?4:3)),ey=Math.min(sy+7,(sy+hy)/2+3);pline(sx,sy,ex,ey,w,c1);pline(ex,ey,hx,hy,w,s>0?c2:c1);
    if(book&&!S.home&&i==0&&!act&&hy>sy){R(hx-3,hy-6,7,8,'#f3dc94');R(hx-3,hy-6,1,8,'#c9a850');R(hx-1,hy-4,4,1,'#d99a3a');R(hx-1,hy-2,3,1,'#d99a3a')}
    R(hx-2,hy-1,w-(w>3?0:0),3,skin);if(f)mand(hx,hy-3,1)}
}
function drawMe(p,g,open){
  const cx=Math.round(p.x),chew=p.chew;
  const skin='#eebc92',sh='#d39a6e',hair='#17171f',hl='#2d2d3b',hd='#a4adbd',hs='#838c9d',hh='#bcc4d2',pn='#23252f',bob=chew>0?Math.floor(chew*11)%2:Math.floor(time*1.5)%2*(open?0:1),y=g-40+bob;
  R(cx-12,g-1,25,2,shd);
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
const AS={skin:'#f6cba6',sh:'#e0a681',h:'#4b2a20',hl:'#754431',hd:'#331a15'};
function asyaHair(cx,y,sway){const{skin,sh,h,hl,hd}=AS;
  for(let j=0;j<25;j++){const w=Math.round(1.3*sin(j*.62)+(j>14?sway*.6:0)),t=j>19?j-19:0;R(cx-8+w+(t>>1),y+2+j,17+(j>9?2:0)-t,1,j%6==2?hl:j%6==5?hd:h)}
}
function asyaHead(cx,y){const{skin,sh,h,hl,hd}=AS;
  /* голова */
  R(cx-2,y+12,5,3,sh);R(cx-5,y+3,11,10,skin);R(cx-4,y+13,9,1,skin);R(cx-3,y+14,7,1,sh);
  R(cx-6,y,13,4,h);R(cx-5,y-2,11,2,h);R(cx-3,y-3,7,1,h);R(cx-3,y-1,6,1,hl);R(cx-6,y+3,2,8,h);R(cx+5,y+3,2,8,h);R(cx-4,y+4,3,1,h);R(cx-4,y+5,1,1,h);R(cx+2,y+4,3,1,h);R(cx-6,y+5,1,4,hl);
}
function asyaFront(cx,y,open,chew){const{skin,sh,h,hl,hd}=AS;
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
}
function drawAsya(p,g,open){
  const cx=Math.round(p.x),chew=p.chew,skin='#f6cba6',sh='#e0a681',h='#4b2a20',hl='#754431',hd='#331a15',ct='#222c50',cd='#171e3a',cl='#35426f',sc='#f6f2ee',ss='#d6cfcf',bob=chew>0?Math.floor(chew*11)%2:Math.floor(time*1.4+.7)%2*(open?0:1),y=g-38+bob,sway=Math.round(sin(time*1.1));
  R(cx-10,g-1,21,2,shd);
  /* длинные волнистые волосы за спиной */
  asyaHair(cx,y,sway);
  R(cx-4,g-10,3,8,'#3a2b38');R(cx+1,g-10,3,8,'#3a2b38');R(cx-5,g-3,4,3,'#15131b');R(cx+1,g-3,4,3,'#15131b');
  /* пальто */
  R(cx-7,y+16,14,9,ct);R(cx-8,y+25,16,5,ct);R(cx-8,y+29,16,1,cd);R(cx+4,y+17,3,12,cd);R(cx-7,y+17,1,10,cl);R(cx,y+18,1,11,cd);for(const[a,b]of[[-3,20],[2,20],[-3,24],[2,24]])R(cx+a,y+b,1,1,'#b9a06a');
  asyaHead(cx,y);
  /* шарф */
  R(cx-5,y+14,11,3,sc);R(cx-5,y+16,11,1,ss);R(cx-4,y+17,3,7,sc);R(cx-4,y+19,3,1,ss);R(cx-4,y+22,3,1,ss);R(cx-4,y+24,1,1,sc);R(cx-2,y+24,1,1,sc);
  asyaFront(cx,y,open,chew);
  drawArms(p,cx,y+18,y+13,ct,cd,skin,3,1);label('Ася',cx,y-5);
  return y+10;
}

/* ===== После всех ёлок: мандаринки тают, Ася уходит из леса домой ===== */
const atHome=()=>S.home&&!S.wood&&!leave;
const BYE=[['a','Так. А где все мандаринки?'],['s','Кажется, мы всё съели'],['a','Зато двести ёлок собрала! И замёрзла как сосулька'],['a','Всё, я домой. Там горячий шоколад и телевизор'],['s','А я?'],['a','А ты ёлки посторожи']];
let puffs=[];
const byeNow=()=>!S.home&&(S.seen.final||S.bye);
function startLeave(){const at=S.byeAt|0,was=S.bye&&at>0;S.bye=1;talking=0;$('#bub').classList.remove('on');heapUp();fruit=[];drops=[];pops=[];hearts=[];guest=null;puffs=[];fade=0;asya.chew=serg.chew=0;if(!here())serg.x=was?null:GW+14;leave={t:was?2.9:0,n:was?0:heap.length,i:-1,go:0,f:0,say:BYE};$('#joy').textContent='';drawUps()}
function leaveSay(i){leave.i=i;S.byeAt=i;save();const b=$('#bub'),[w,t]=leave.say[i],x=(w=='a'?asya.x:serg.x)*gu,W=GW*gu;b.textContent=t;b.style.top='8px';b.style.maxWidth=Math.min(W-24,250)+'px';b.style.left='0px';b.classList.add('top');b.classList.remove('on');void b.offsetWidth;b.classList.add('on');const l=clamp(x-b.offsetWidth/2,10,W-b.offsetWidth-10);b.style.left=l+'px';b.style.setProperty('--tail',clamp(x-l-8,8,b.offsetWidth-24)+'px');$('#joy').textContent='Нажми, чтобы продолжить';sfx('pick')}
function leaveTap(){if(leave.i<0||leave.go)return;if(leave.i+1<leave.say.length){leaveSay(leave.i+1);return}leave.go=1;$('#bub').classList.remove('on','top');$('#joy').textContent='';serg.wave=1;asya.wave=0;sfx('win')}
function leaveStep(dt,g,cx){const l=leave;l.t+=dt;
  const n=Math.max(0,Math.floor(heap.length*(1-(l.t-.5)/2.2)));while(l.n>n){const[x,y,q]=heap[--l.n];if(q>.35||l.n<12)puffs.push({x:cx+x,y:g+y,t:.9});if(l.n%9==0)sfx('pick')}
  puffs=puffs.filter(p=>(p.t-=dt)>0);for(const p of puffs){p.y-=16*dt;if(p.t>.4)mand(p.x,p.y,0);else{R(p.x-1,p.y,3,1,'#ffe9a8');R(p.x,p.y-1,1,3,'#ffe9a8')}}
  if(l.i<0&&l.t>3.3)leaveSay(Math.min(S.byeAt|0,l.say.length-1));
  if(l.go){if(here())wave=.9;if(asya.x<-14){l.f+=dt*1.5;gx.globalAlpha=Math.min(1,l.f);R(0,0,GW,GH,'#0b0c11');gx.globalAlpha=1;if(l.f>=1.15){leave=0;S.home=1;S.bye=S.byeAt=0;S.wood=0;S.dance=0;serg.x=null;save();homeIn();drawUps();askUi()}}}}
function fadeIn(dt){if(fade<=0)return;gx.globalAlpha=Math.min(1,fade);R(0,0,GW,GH,'#0b0c11');gx.globalAlpha=1;fade-=dt*1.6}
function homeIn(){fade=1.1;wave=0;pops=[];hearts=[];if(!S.dance)serg.x=null;$('#joy').textContent='Нажми, Ася помашет'}
function move(quiet){asya.x=serg.x=null;fruit=[];drops=[];pops=[];wave=0;catX=0;balls2=[];bits=[];for(const p of[asya,serg]){p.th=p.hop=p.kick=p.snow=p.chew=p.wait=0;p.wave=0}serg.dance=0;if(atHome())homeIn();else{hits=[0,0];fade=1.1;guest=null;nextGuest=time+12;$('#joy').textContent='Нажимай, Ася бросит снежок'}if(!quiet){sfx('pick');save()}drawUps()}
function homeUps(){$('#rate').textContent='Все ёлки собраны. Можно отдыхать';$('#ups').innerHTML=`<li><div><b>Серёжа</b><span>${S.dance?'Танцует на фоне':'Ждёт за дверью и уже разминается'}</span></div><button id="dance" class="calm">${S.dance?'Прогнать':'Позвать'}</button></li><li><div><b>Лес</b><span>Поиграть в снежки</span></div><button id="place" class="calm">В лес</button></li>`}
/* три движения по очереди: руки вверх, волна, диско */
function dancePose(cx,sy,s,W){const k=Math.floor(time/3.2)%3,b=Math.floor(time*4)%2;if(k==0)return[cx+s*(W+2+b*2),sy-13+b*2];if(k==1)return(b?s>0:s<0)?[cx+s*(W+5),sy-11]:[cx+s*(W+5),sy+4];return s>0?(b?[cx+W+7,sy-13]:[cx-2,sy+9]):[cx-W-1,sy+8]}
const oval=(x,y,a,b,c)=>{for(let j=-b;j<=b;j++){const q=Math.round(a*Math.sqrt(Math.max(0,1-j*j/(b*b+.01))));R(x-q,y+j,q*2+1,1,c)}};
function homeTV(x,g){const w=25,h=16,X=x-12,Y=g-27;
  R(x-13,g-9,27,8,'#5b3a2a');R(x-13,g-9,27,1,'#7d533b');R(x-11,g-7,11,4,'#46291d');R(x+2,g-7,11,4,'#46291d');R(x-7,g-5,3,1,'#c9a06a');R(x+6,g-5,3,1,'#c9a06a');R(x-11,g-1,2,2,'#3a2118');R(x+10,g-1,2,2,'#3a2118');
  R(x-3,g-11,7,2,'#14151c');R(X-1,Y-1,w+2,h+2,'#14151c');
  gx.save();gx.beginPath();gx.rect(X,Y,w,h);gx.clip();const ch=Math.floor(time/7)%4,t=time%7;
  if(ch==0){R(X,Y,w,h,'#17305e');for(let i=0;i<12;i++)R(X+(i*7+Math.floor(time*2))%w,Y+(i*5+Math.floor(time*5))%h,1,1,'#dfe8ff');R(X,Y+13,w,3,'#dfe8f7');for(let i=0;i<10;i++)R(x-(i>>1)-(i%3),Y+3+i,((i>>1)+(i%3))*2+1,1,i%3?'#2f9a55':'#3fbf6a');R(x,Y+2,1,1,'#ffd35a');for(let i=0;i<5;i++)R(x-2+(i*3)%5,Y+6+i+(i>3?1:0),1,1,Math.floor(time*3+i)%2?'#ff5d5d':'#ffd35a')}
  else if(ch==1){R(X,Y,w,h,'#8fc7f0');R(X,Y+9,w,7,'#4b4f5c');for(let i=0;i<4;i++)R(X+((i*9-Math.floor(time*26))%36+36)%36-5,Y+12,5,1,'#f2f2f2');const q=Math.round(x-7+4*sin(time*1.7));R(q,Y+8,14,3,'#e2343c');R(q+4,Y+6,5,2,'#e2343c');R(q+6,Y+6,2,1,'#14151c');R(q-1,Y+5,2,4,'#b3222c');R(q+1,Y+10,3,3,'#14151c');R(q+10,Y+10,3,3,'#14151c')}
  else if(ch==2){R(X,Y,w,h,'#243058');R(X,Y+13,w,3,'#dfe8f7');drawLeo(Math.round(X-12+(t*14)%49),Y+14,1)}
  else{R(X,Y,w,h,'#3a1d4e');for(let i=0;i<8;i++)R(X+(i*11)%w,Y+(i*5)%h,1,1,'#ffd9a0');drawDrago(Math.round(X+w+10-(t*16)%52),Y+9,-1)}
  R(X,Y,w,1,'rgba(255,255,255,.12)');gx.restore();
  return ['#9fc3ff','#bfe0ff','#8fa4ff','#c79bff'][ch]}
function homeRoom(g,cx){
  R(0,0,GW,g,'#43304a');for(let x=cx%8-8;x<GW;x+=8)R(x,0,3,g,'#4b3652');R(0,g-3,GW,3,'#6d4a3a');R(0,g-3,GW,1,'#8a6049');
  R(0,g,GW,GH-g+2,'#8a5a3c');for(let j=0;j<GH-g;j+=4){R(0,g+j,GW,1,'#74492f');for(let i=0;i<5;i++)R((i*23+j*5)%GW,g+j,1,4,'#74492f')}
  /* окно */
  const X=cx-37,Y=10;R(X-1,Y-1,22,21,'#c9a27c');R(X,Y,20,19,'#16244c');for(const[a,h]of[[4,9],[10,12],[16,8]])for(let i=0;i<h;i++){const w=(i>>1)+i%2;R(Math.max(X,X+a-w),Y+17-h+i,Math.min(w*2+1,X+20-Math.max(X,X+a-w)),1,'#1f5a50')}R(X,Y+16,20,3,'#cfdcf2');for(let i=0;i<14;i++)R(X+(i*7+Math.floor(time*1.2+i))%20,Y+Math.floor(i*5+time*(4+i%3))%18,1,1,'#eef4ff');R(X+9,Y,2,19,'#c9a27c');R(X,Y+9,20,1,'#c9a27c');R(X-2,Y+19,24,2,'#e0bd98');
  /* гирлянда под потолком */
  const L=['#ff5d5d','#ffd35a','#5ad0ff','#7be07b'];for(let x=0;x<GW;x++){const y=3+Math.round(3*Math.abs(sin(x*.11)));R(x,y,1,1,'#2b4a3a');if(x%5==2)R(x-.5,y+1,2,2,(Math.floor(time*1.6)+Math.floor(x/5))%3?L[Math.floor(x/5)%4]:'#6a4a5a')}
  /* картина с ёлкой */
  const P=cx+27;R(P,12,11,12,'#d8a852');R(P+1,13,9,10,'#f4ead6');for(let i=0;i<6;i++)R(P+5-(i>>1)-i%2,14+i,((i>>1)+i%2)*2+1,1,'#3a9a58');R(P+5,20,1,2,'#7a4f30');
  /* ёлочка с подарками */
  const T=Math.max(5,cx-33),H=24;R(T-1,g-4,3,4,'#6a4228');for(let i=0;i<H;i++){const w=1+Math.floor((i%7)*.6+i*.27);R(T-w,g-3-H+i,w*2+1,1,i%7<1&&i>1?'#48b070':'#2a8050')}R(T-1,g-5-H,3,3,'#ffd35a');R(T,g-6-H,1,5,'#ffd35a');for(let i=0;i<13;i++){const j=3+i*1.6,w=j*.3+1;R(T+w*sin(i*2.4),g-3-H+j,1,1,Math.floor(time*2+i)%3?L[i%4]:'#fff')}
  R(T+3,g-5,7,6,'#e0484f');R(T+6,g-5,1,6,'#ffe9a8');R(T+3,g-3,7,1,'#ffe9a8');R(T-7,g-3,6,4,'#5a8ae0');R(T-5,g-3,1,4,'#fff')}
/* Ася дома: сидит боком к телевизору, нога на ногу. Чёрное поло, джинсы, красное круглое кресло, какао */
function asyaHome(cx,g){
  const sip=clamp(Math.min((time%10-6)*1.6,(8.8-time%10)*1.6),0,1),y=g-37,hy=y+(Math.floor(time*.9)%2&&!sip?1:0),sk=AS.skin,ss=AS.sh,bl='#1d1e27',bh='#343644',je='#3c65a3',jd='#2a4a7c',jh='#5580bb',re='#dc2b2b',rd='#a81c22',rh='#ff6a62',sl='#ff9ec4',sd='#e0789f';
  /* кресло: спинка, сиденье, дальний подлокотник */
  R(cx-16,g-1,34,2,shd);oval(cx-3,y+21,15,16,re);oval(cx-1,y+23,11,12,rd);for(let i=0;i<8;i++)R(cx-15+(i<4?4-i:0)+(i>5?0:0),y+10+i,2,1,rh);
  asyaHair(cx,hy,0);
  R(cx-15,y+30,27,7,re);R(cx-16,y+31,28,4,re);R(cx-14,y+36,25,1,rd);R(cx-13,y+30,24,1,rd);
  /* дальняя нога стоит на полу */
  R(cx+2,y+27,10,4,jd);R(cx+8,y+30,4,5,jd);R(cx+8,y+35,4,1,ss);R(cx+7,y+36,8,2,sd);R(cx+10,y+36,4,1,sl);
  /* ближняя закинута сверху */
  R(cx-7,y+25,16,6,je);R(cx+8,y+24,5,6,je);R(cx+12,y+25,2,5,je);R(cx-5,y+25,14,1,jh);R(cx+8,y+24,4,1,jh);R(cx-7,y+30,15,1,jd);
  for(let i=0;i<4;i++)R(cx+11+i,y+28+i,4,1,je);R(cx+15,y+31,1,1,jh);R(cx+15,y+32,3,1,sk);R(cx+15,y+33,7,1,sl);R(cx+18,y+32,4,1,sl);R(cx+20,y+31,2,1,sl);R(cx+15,y+34,6,1,sd);
  /* поло и ремень */
  R(cx-6,y+15,13,9,bl);R(cx-5,y+17,1,6,bh);R(cx-6,y+24,13,2,'#8a4a2c');R(cx,y+24,3,2,'#e8c25a');R(cx+1,y+24,1,1,'#8a4a2c');
  asyaHead(cx,hy);R(cx-2,hy+14,5,2,ss);R(cx-5,y+15,4,2,bh);R(cx+2,y+15,4,2,bh);R(cx,y+17,1,3,bh);R(cx,y+18,1,1,'#7a7d8c');
  asyaFront(cx,hy,0,0);
  /* левая от нас рука: машет от локтя или лежит на подлокотнике */
  if(wave>0){const k=Math.round(1.6*sin(wave*15));pline(cx-6,y+17,cx-9,y+19,4,bl);pline(cx-10,y+20,cx-14,y+19,3,sk);pline(cx-14,y+19,cx-14+k*.6,y+9,3,sk);R(cx-16+k*.6,y+10,4,1,'#22252f');R(cx-16+k,y+4,4,4,sk);R(cx-12+k,y+6,1,2,sk);R(cx-16+k,y+3,1,1,sk);R(cx-14+k,y+3,1,1,sk)}
  else{pline(cx-6,y+17,cx-8,y+20,4,bl);pline(cx-9,y+22,cx-11,y+25,3,sk);pline(cx-11,y+25,cx-8,y+27,3,sk);R(cx-11,y+25,2,2,'#22252f')}
  R(cx-16,y+27,7,8,re);R(cx-17,y+28,8,6,re);R(cx-16,y+27,5,1,rh);R(cx-17,y+28,1,2,rh);
  /* правая держит кружку */
  const mx=Math.round(lerp(cx+4,cx+2,sip)),my=Math.round(lerp(y+19,hy+10,sip)),ey=lerp(y+23,y+19,sip);pline(cx+6,y+17,cx+8,y+19,4,bl);pline(cx+9,y+20,cx+9,ey,3,sk);pline(cx+9,ey,mx+3,my+3,3,sk);R(mx-3,my,6,5,'#f6f2ee');R(mx-3,my,6,1,'#6b3a22');R(mx-1,my-1,2,1,'#fff');R(mx-2,my+2,1,1,'#e0484f');R(mx,my+2,1,1,'#e0484f');R(mx-2,my+3,3,1,'#e0484f');R(mx+2,my+2,3,2,sk);
  if(!sip)for(let i=0;i<3;i++){const t=(time*.6+i/3)%1;gx.globalAlpha=.8*(1-t);R(mx-1+1.4*sin(time*2+i*2+t*4),my-3-t*6,1,2,'#fff')}gx.globalAlpha=1;
  label('Ася',cx,y-5)}
function homeCat(x,g){const c='#7d8292',k='#5f6474',u=Math.floor(time*.8)%2;R(x-9,g-1,19,2,shd);oval(x,g-4,9,4,c);if(u)R(x-4,g-9,8,1,c);R(x-5,g-6,9,1,k);R(x-9,g-2,13,2,k);R(x+4,g-8,8,6,c);R(x+4,g-10,2,2,c);R(x+10,g-10,2,2,c);R(x+6,g-5,2,1,'#3c3f4c');R(x+9,g-5,2,1,'#3c3f4c');R(x+8,g-4,1,1,'#e8a0a8');for(let i=0;i<2;i++){const t=(time*.35+i/2)%1;gx.globalAlpha=1-t;const a=x+13+t*4,b=g-11-t*9;R(a,b,3,1,'#fff');R(a+1,b+1,1,1,'#fff');R(a,b+2,3,1,'#fff')}gx.globalAlpha=1}
function homeFrame(dt){const g=GH-11,cx=Math.floor(GW/2),ax=cx-10,tx=Math.min(cx+27,GW-15),sx=cx+14;wave=Math.max(0,wave-dt);blink-=dt;if(blink<-.13)blink=2+Math.random()*3;shd='#5f3b27';
  homeRoom(g,cx);
  /* Серёжа танцует за креслом и телевизором */
  const to=S.dance?sx:GW+15;if(serg.x!=null)serg.x+=clamp(to-serg.x,-dt*26,dt*26);else if(S.dance)serg.x=to;
  if(serg.x!=null&&serg.x<GW+13){const on=S.dance&&Math.abs(serg.x-sx)<1;serg.dance=on?1:0;serg.chew=0;const beat=time*4,X=serg.x,b=Math.floor(beat)%2;drawMe({...serg,x:X+(on?Math.round(2.4*sin(beat*Math.PI/2)):0)},g-4-(on&&b?2:0),0);
    if(on)for(let i=0;i<3;i++){const t=(time*.45+i/3)%1,a=X+(i%2?1:-1)*(13+i*2)+2*sin(t*8),y=g-26-t*20,c=L3N[i];gx.globalAlpha=Math.min(1,(1-t)*2);R(a,y,1,5,c);R(a-2,y+4,2,2,c);R(a+1,y,2,1,c);gx.globalAlpha=1}}
  else if(!S.dance)serg.x=null;
  oval(cx-6,g+4,27,3,'#b8484e');oval(cx-6,g+4,23,2,'#d8646a');
  const c=homeTV(tx,g);gx.globalAlpha=.07+.03*sin(time*9);R(tx-16,g,32,GH-g,c);R(tx-20,g+3,40,GH-g,c);gx.globalAlpha=1;
  asyaHome(ax,g+1);homeCat(Math.min(GW-14,cx+24),g+7);fadeIn(dt)}
const L3N=['#ffd35a','#ff8fb4','#7fd6ff'];

/* ===== Лес после дома: прокачки нет, Ася и Серёжа кидаются снежками, бабушка смотрит ===== */
let balls2=[],bits=[],hits=[0,0],granX=0;
function forestBack(g,cx){
  R(0,0,GW,GH,'#141a33');R(0,GH*.42,GW,GH,'#1b2445');R(0,GH*.66,GW,GH,'#243058');
  for(let i=0;i<28;i++)if(sin(time+i*3)>-.6)R((i*37)%GW,(i*23)%(GH*.55),1,1,i%4?'#5a6a9c':'#dfe8ff');
  const fir=(x,h,c,c2)=>{for(let i=0;i<h;i++){const w=1+Math.floor((i%8)*.7+i*.25);R(x-w,g-h+i,w*2+1,1,i%8<2&&i>1?c2:c)}};fir(cx-33,25,'#1b4a48','#8fa4c4');fir(cx+35,30,'#1d5048','#8fa4c4');fir(cx-18,17,'#1a4246','#7a90b4');fir(cx+18,20,'#1a4246','#7a90b4');
  R(0,g,GW,GH,'#dfe8f7');R(0,g,GW,1,'#ffffff');for(let i=0;i<14;i++)R((i*19)%GW,g+3+(i*5)%5,2,1,'#b9c8e4');
}
function fightUps(){$('#rate').textContent=`Снежки: Ася ${hits[0]}, Серёжа ${hits[1]}`;$('#ups').innerHTML='<li><div><b>Дом</b><span>Горячий шоколад и телевизор</span></div><button id="place">Домой</button></li>'}
function throwSnow(p,q){if(p.th>0||fade>.5)return;p.th=.36;p.to=q;p.out=0;if(p==asya&&!serg.wait&&Math.random()<.7)serg.wait=.55+Math.random()*.35;sfx('tap')}
function boom(x,y,n){for(let i=0;i<n;i++){const a=Math.random()*TAU,v=8+Math.random()*26;bits.push({x,y,vx:cos(a)*v,vy:sin(a)*v-14,t:.35+Math.random()*.4})}}
function fightFrame(dt){const g=GH-10,cx=Math.floor(GW/2);shd='#b9c8e4';wave=0;shock=Math.max(0,shock-dt);blink-=dt;if(blink<-.13)blink=2+Math.random()*3;
  forestBack(g,cx);santa+=dt*12;drawSanta(santa%(GW+80)-50,15+1.5*sin(time*1.3));
  granX=cx-1;drawGranny(granX,g-1);
  const ax=Math.max(13,cx-22),sx=Math.min(GW-14,cx+22);asya.x=ax;serg.x=sx;
  if(serg.wait>0&&(serg.wait-=dt)<=0){serg.wait=0;throwSnow(serg,asya)}
  for(const p of[asya,serg]){const d=p==asya?1:-1;p.chew=Math.max(0,p.chew-dt);p.kick=Math.max(0,p.kick-dt);p.hop=Math.max(0,p.hop-dt);p.snow=Math.max(0,p.snow-dt*.22);
    if(p.th>0){p.th-=dt;if(p.th<.16&&!p.out){p.out=1;const miss=Math.random()<.18;balls2.push({q:p.to,p,t:0,miss,x0:p.x+d*(p.hw+9),y0:g-23,x1:p.to.x-d*(miss?-3:5),y1:miss?g-2:g-27-Math.random()*5})}}
    const hop=p.hop>0?Math.round(10*sin(Math.PI*(1-p.hop/.5))):0,X=p.x-(p.kick>0?d*2:0);R(X-10,g-1,21,2,'#b9c8e4');shd='rgba(0,0,0,0)';(p==asya?drawAsya:drawMe)({...p,x:X},g-hop,0);shd='#b9c8e4';
    /* снег на голове после попаданий */
    const n=Math.ceil(p.snow),T=g-hop-(p==asya?41:44);if(n>0){R(X-3-(n>1),T,7+(n>1)*2,2,'#f4f8ff');if(n>1)R(X-3,T-1,6,1,'#f4f8ff');if(n>2){R(X-2,T-2,4,1,'#f4f8ff');R(X-5,T+2,2,2,'#f4f8ff');R(X+4,T+2,2,1,'#f4f8ff')}}}
  for(const b of balls2){const was=b.t;b.t+=dt/.46;const t=Math.min(1,b.t),x=lerp(b.x0,b.x1,t),y=lerp(b.y0,b.y1,t)-44*t*(1-t);R(x-1,y-2,3,4,'#fff');R(x-2,y-1,5,2,'#fff');R(x+1,y+1,1,1,'#c4d4ee');
    if(b.miss&&was<.55&&b.t>=.55)b.q.hop=.5;
    if(b.t>=1){const A=b.p==asya;boom(x,y,b.miss?6:13);if(b.miss)$('#joy').textContent=A?'Серёжа увернулся!':'Ася увернулась!';else{const q=b.q;q.chew=.45;q.kick=.28;q.snow=Math.min(3,q.snow+1);hits[A?0:1]++;if(Math.random()<.3)shock=1.2;$('#rate').textContent=`Снежки: Ася ${hits[0]}, Серёжа ${hits[1]}`;$('#joy').textContent=pick(A?['Ася попала!','Серёжа: Эй!','Серёжа: Холодно же!','Серёжа: Ну всё, держись']:['Серёжа попал!','Ася: Ах так?!','Ася: За шиворот!','Ася: Сейчас отвечу']);sfx('pick');if(!A)buzz(12)}}}
  balls2=balls2.filter(b=>b.t<1);
  for(const b of bits){b.t-=dt;b.vy+=90*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;R(b.x,b.y,b.t>.3?2:1,b.t>.3?2:1,'#fff')}bits=bits.filter(b=>b.t>0&&b.y<g+3);
  guests(dt,g,cx);catX+=catDir*dt*9;if(Math.abs(catX)>GW/2-8){catDir*=-1;catX=clamp(catX,-GW/2+8,GW/2-8)}drawCat(cx+catX,g+4,catDir);
  hearts=hearts.filter(h=>(h.t-=dt)>0);for(const h of hearts){h.y-=14*dt;const x=h.x+sin(h.t*7+h.p)*1.5;R(x-2,h.y,2,1,'#ff6f91');R(x+1,h.y,2,1,'#ff6f91');R(x-2,h.y+1,5,1,'#ff6f91');R(x-1,h.y+2,3,1,'#ff6f91');R(x,h.y+3,1,1,'#ff6f91')}
  for(const s of gsnow){s[1]+=s[2]*dt;if(s[1]>GH){s[1]=0;s[0]=Math.random()*GW}R(s[0],s[1],1,1,'#dfe8ff')}fadeIn(dt)}
/* Серёжу можно прогнать и позвать обратно: доход от этого не меняется */
const here=()=>leave||S.home||S.me&&!S.gone;
function guyFrame(dt){if(atHome()){homeFrame(dt);return}if(S.home&&!leave){fightFrame(dt);return}granX=Math.max(8,Math.floor(GW/2)-32);shd='#b9c8e4';
  const g=GH-10,cx=Math.floor(GW/2),r=rate(S),lv=levels(S),u=S.up,who=here()||serg.x!=null&&serg.x<GW+12?[asya,serg]:[asya];for(const p of who)p.chew=Math.max(0,p.chew-dt);wave=Math.max(0,wave-dt);shock=Math.max(0,shock-dt);blink-=dt;if(blink<-.13)blink=2+Math.random()*3;
  forestBack(g,cx);
  if(u[4]&&!leave){santa+=dt*(11+u[4]);const span=GW+80,x=santa%span-50,y=13+3*sin(time*1.3);drawSanta(x,y);if(Math.floor(santa/13)!=Math.floor((santa-dt*(11+u[4]))/13)&&x>0&&x<GW)drops.push({x:x+2,y:y+6,v:8,to:g-3-Math.random()*Math.min(26,lv*.7)*Math.max(0,1-Math.abs(x-cx)/30)})}
  for(const[x,y,q]of leave?heap.slice(0,leave.n):heap)mand(cx+x,g+y,q>.45);
  if(u[2])drawTree(cx+32,g,u[2]);if(u[1])drawGranny(Math.max(8,cx-32),g);
  /* Ася сдвигается, когда приходит Серёжа */
  const ax=here()?cx-12:cx,sx=here()?cx+13:GW+14;asya.x=asya.x==null?ax:leave&&leave.go?asya.x-dt*17:asya.x+(ax-asya.x)*Math.min(1,dt*3);if(here()||serg.x!=null)serg.x=serg.x==null?sx:serg.x+clamp(sx-serg.x,-dt*24,dt*24);
  for(const d of drops){d.v+=60*dt;d.y+=d.v*dt;if(d.y<d.to)mand(d.x,d.y)}drops=drops.filter(d=>d.y<d.to);
  /* автоматическая еда */
  const per=lerp(3,.95,Math.min(1,lv/45)),two=lv>=12,mouth=new Map();
  for(const p of who){let near=0;if(r>0&&!leave)for(const i of two?[0,1]:[p==asya?1:0]){const a=p.arms[i],b=(a+dt/per)%1;if(a<.5&&a>.33)near=1;if(a<.5&&b>=.5)bite(p,r*per/(who.length*(two?2:1)),0);p.arms[i]=b}
    const f=fruit.find(f=>f.p==p),open=near||p.chew<=.12&&f&&f.y>g-60;mouth.set(p,(p==asya?drawAsya:drawMe)(p,g,!!open))}
  if(u[0]&&!(leave&&leave.t>2.2))drawBag(cx+1,g+3,u[0]);guests(dt,g,cx);
  if(u[3]){catX+=catDir*dt*(6+u[3]*.6);if(leave&&leave.go)catDir=-1;else if(Math.abs(catX)>GW/2-8){catDir*=-1;catX=clamp(catX,-GW/2+8,GW/2-8)}drawCat(cx+catX,g+4,catDir)}
  for(const f of fruit){f.v+=170*dt;f.y+=f.v*dt;f.x+=(f.p.x-f.x)*Math.min(1,dt*7);mand(f.x,f.y)}
  fruit=fruit.filter(f=>{if(f.y<mouth.get(f.p))return true;S.coins+=f.n;bite(f.p,f.n,1);coins();return false});
  hearts=hearts.filter(h=>(h.t-=dt)>0);for(const h of hearts){h.y-=14*dt;const x=h.x+sin(h.t*7+h.p)*1.5;R(x-2,h.y,2,1,'#ff6f91');R(x+1,h.y,2,1,'#ff6f91');R(x-2,h.y+1,5,1,'#ff6f91');R(x-1,h.y+2,3,1,'#ff6f91');R(x,h.y+3,1,1,'#ff6f91')}
  gx.textAlign='center';pops=pops.filter(p=>(p.t-=dt)>0);for(const p of pops){p.y-=15*dt;gx.globalAlpha=Math.min(1,p.t*2);gx.font=`700 ${p.tap?8:6}px "Handjet",monospace`;gx.fillStyle=p.tap?'#ffd95a':'#ffb98a';gx.fillText('+'+(p.n<10?String(Math.round(p.n*10)/10).replace('.',','):fmt(p.n)),p.x,p.y)}gx.globalAlpha=1;
  for(const s of gsnow){s[1]+=s[2]*dt;if(s[1]>GH){s[1]=0;s[0]=Math.random()*GW}R(s[0],s[1],1,1,'#dfe8ff')}
  if(leave)leaveStep(dt,g,cx);fadeIn(dt);
}
function bite(p,n,tap){p.chew=.4;if(S.up[1]&&time>nextShock){shock=1.8;nextShock=time+7+Math.random()*5}pops.push({x:p.x+(Math.random()-.5)*14,y:GH-55,t:.9,n,tap});if(pops.length>9)pops.shift();sfx(tap?'eat':'nibble')}
const JOY=['Ась, спасибо, вкусно!','Ещё одну, пожалуйста','Эта была самая сладкая','Косточка попалась','Матильда, не отвлекай','Мандаринок много не бывает','Почистишь мне следующую?','С наступившим, Ась!'];
/* гости: Лео пробегает по снегу, дракон пролетает мимо */
let guest=null,nextGuest=25,hearts=[],talking=0;
const love=(x,y,n=5)=>{n=Math.min(n,4);for(let i=0;i<n;i++)hearts.push({x:x+(i-(n-1)/2)*7,y:y-(i%2)*6-Math.random()*3,t:.8+Math.random()*.7,p:i})};
function drawLeo(x,g,d){const s=Math.floor(time*10)%2,c='#e8c48c',k='#b98a50',B=(a,y,w,h,q)=>R(d>0?x+a:x-a-w+1,y,w,h,q);R(x-7,g-1,15,2,'#b9c8e4');B(-6,g-9,12,5,c);B(-6,g-6,12,2,'#f6e4c4');B(-9,g-12+s,3,3,c);B(-8,g-10,2,2,c);B(-6+s,g-4,2,4,k);B(-2-s,g-4,2,4,c);B(2+s,g-4,2,4,k);B(5-s,g-4,2,4,c);B(4,g-15,8,7,c);B(10,g-12,4,3,'#f6e4c4');B(13,g-12,1,1,'#22252f');B(9,g-13,1,2,'#22252f');B(4,g-15,3,6,k);B(11,g-9,2,2,'#ff7a86');B(4,g-9,7,1,'#e23b3f')}
function drawDrago(x,y,d){const f=Math.floor(time*6)%2,c='#8f5cf0',k='#5f35b8',B=(a,b,w,h,q)=>R(d>0?x+a:x-a-w+1,y+b,w,h,q);B(-6,0,13,5,c);B(-5,4,10,2,'#d8b8ff');B(-10,1,5,3,c);B(-13,0,4,2,c);B(-15,-1,2,2,'#ffcf5a');B(6,-4,5,6,c);B(9,-5,6,5,c);B(13,-3,4,3,c);B(11,-4,2,2,'#ffe07a');B(8,-8,1,3,'#ffcf5a');B(10,-8,1,3,'#ffcf5a');for(let i=0;i<4;i++)B(-4+i*3,-1,1,1,'#ffcf5a');if(f){B(-4,-9,8,3,k);B(-2,-6,6,3,k);B(0,-3,4,3,k)}else{B(-3,3,7,3,k);B(-5,6,7,3,k)}B(-2,5,2,2,k);B(3,5,2,2,k)}
function guests(dt,g,cx){
  if(talking||leave)return;if(!guest){if(time>nextGuest){const d=Math.random()<.5?1:-1,k=Math.random()<.55?'leo':'dragon';guest={k,d,x:d>0?-16:GW+16,y:k=='leo'?g+5:16+Math.random()*8,v:k=='leo'?17:15};$('#joy').textContent=k=='leo'?'Смотри, Лео бежит! Погладь его':'Дракон! Лови, пока не улетел'}return}
  const q=guest;q.x+=q.d*q.v*dt;const y=q.k=='leo'?q.y-(q.hit?Math.abs(sin(time*11))*3:0):q.y+2.5*sin(time*2);q.py=y;(q.k=='leo'?drawLeo:drawDrago)(Math.round(q.x),Math.round(y),q.d);
  if(q.x<-26||q.x>GW+26){guest=null;nextGuest=time+45+Math.random()*50}}
function poke(x,y){const g=GH-10,cx=Math.floor(GW/2),q=guest;
  if(q&&!q.hit&&Math.abs(x-q.x)<15&&y>q.py-(q.k=='leo'?18:14)&&y<q.py+(q.k=='leo'?4:12)){q.hit=1;q.v*=1.9;const n=Math.round(Math.max(20,power(S)*12+rate(S)*40));S.coins+=n;coins();love(q.x,q.py-10,7);pops.push({x:clamp(q.x,10,GW-10),y:q.py-14,t:1.4,n,tap:1});$('#joy').textContent=q.k=='leo'?'Лео доволен и делится мандаринками':'Дракон одобряет. Держи мандаринки';sfx('win');buzz(15);return 1}
  if((S.up[3]||S.home)&&Math.abs(x-cx-catX)<11&&y>g-15&&y<g+6){S.pets++;love(cx+catX,g-14,3);$('#joy').textContent=pick(['Мур','Мурррр','Матильда не против','Ещё за ушком']);sfx('pick');save();secrets();return 1}
  if((S.up[1]||S.home)&&Math.abs(x-granX)<8&&y>g-25&&y<g+2){S.gran++;shock=1.4;$('#joy').textContent=pick(['Бабушка: «Кушай, кушай»','Бабушка: «Шапку надень!»','Бабушка: «Вам ещё положить?»','Бабушка: «Худенькие какие»']);sfx('pick');save();secrets();return 1}
  return 0}
/* первая встреча: Ася осматривается */
const TALK=['Ну и куда он меня запихнул..','Снег, ёлки… и небо какое-то пиксельное','Так, стоп. Это что, мандаринки падают?','Ладно, одну съем. А там посмотрим'];
function talk(n){talking=n>TALK.length?0:n;const b=$('#bub');if(!talking){b.classList.remove('on');if(n>TALK.length){S.intro=1;save();$('#joy').textContent='Нажимай, мандаринки полетят к Асе'}return}if(S.me){talking=0;S.intro=1;return}b.textContent=TALK[n-1];b.style.left=(Math.floor(GW/2)+10)*gu+'px';b.style.maxWidth=GW*gu-(Math.floor(GW/2)+10)*gu-8+'px';b.style.top=Math.max(8,(GH-50)*gu)+'px';b.classList.remove('on');void b.offsetWidth;b.classList.add('on');sfx('pick')}
$('#bub').onclick=()=>{if(leave)leaveTap();else if(talking)talk(talking+1)};
const SOLO=['Вкусная попалась!','Сладкая!','Ещё одну','Кажется, кого-то не хватает…','Серёжа берёт недорого'];
gc.addEventListener('pointerdown',e=>{e.preventDefault();if(leave){leaveTap();return}if(atHome()){wave=1.3;sfx('tap');return}if(S.home){if(!poke((e.clientX-gc.getBoundingClientRect().left)/gu,(e.clientY-gc.getBoundingClientRect().top)/gu))throwSnow(asya,serg);return}const r=gc.getBoundingClientRect(),tx=(e.clientX-r.left)/gu,ty=(e.clientY-r.top)/gu;if(talking){talk(talking+1);return}if(poke(tx,ty))return;const p=here()&&turn++%2?serg:asya;for(const q of[asya,serg])q.wave=q!=p;if(!here())asya.wave=0;
  if(fruit.length<16)fruit.push({p,x:clamp((e.clientX-r.left)/gu,4,GW-4),y:-4-Math.random()*4,v:26,n:power(S)});else{S.coins+=power(S);coins()}if(wave<=0)wave=.9;const n=Date.now();if(n-lastTap>6000||Math.random()<.03){const j=pick(here()?JOY:S.me?SOLO.slice(0,4):SOLO);if(!(j.includes('Матильда')&&!S.up[3]))$('#joy').textContent=j}lastTap=n;sfx('tap')});
function drawUps(){$('.scene').classList.toggle('home',!!atHome());if(leave){$('#ups').innerHTML='';$('#rate').textContent='Все ёлки собраны';return}if(atHome()){homeUps();return}if(S.home){fightUps();return}if(!S.me){$('#ups').innerHTML=`<li><div><b>Серёжа</b><span>Встанет рядом и поможет есть. Работает за еду</span></div><button id="hire" data-cost="1">1<small>+1 за касание</small></button></li>`;$('#rate').textContent=`За касание: ${power(S)}`;coins();return}
  $('#ups').innerHTML=UPS.map(([n,d,g],i)=>{const m=S.up[i]>=10,c=upCost(S,i);return`<li><div><b>${n}</b><span>${d}</span><i class="lv" aria-label="Уровень ${S.up[i]} из 10">${Array.from({length:10},(_,k)=>`<u class="${k<S.up[i]?'on':''}"></u>`).join('')}</i></div><button data-up="${i}" ${m?'disabled':`data-cost="${c}"`}>${m?'Максимум':`${fmt(c)}<small>+${String(g).replace('.',',')} в сек</small>`}</button></li>`}).join('')+`<li><div><b>Серёжа</b><span>${S.gone?'Ушёл. Мандаринки присылает по-прежнему':'Стоит рядом и ест'}</span></div><button id="kick">${S.gone?'Позвать':'Прогнать'}</button></li>`;$('#rate').textContent=`Сами едим: ${rate(S).toLocaleString('ru-RU',{maximumFractionDigits:1})} в секунду. За касание: ${power(S)}`;coins()}
$('#ups').addEventListener('click',e=>{if(e.target.closest('#hire')){if(S.coins<1||S.me)return;S.coins--;S.me=1;S.gone=0;serg.x=GW+14;if(talking){talking=0;S.intro=1;$('#bub').classList.remove('on')}$('#joy').textContent='Серёжа: Привет, Ась! Делись мандаринками';setTimeout(()=>{if(document.body.dataset.v=='guy'&&here())$('#joy').textContent='Ася: А, вот кто во всём виноват'},2600);sfx('win');save();drawUps();return}if(e.target.closest('#place')){S.wood=S.wood?0:1;move();return}if(e.target.closest('#dance')){S.dance=S.dance?0:1;if(S.dance&&serg.x==null)serg.x=GW+14;$('#joy').textContent=S.dance?'Серёжа: О, моя песня!':'Серёжа: Ладно, дотанцую на улице';sfx(S.dance?'win':'pick');save();drawUps();return}if(e.target.closest('#kick')){S.gone=S.gone?0:1;if(S.gone)for(const f of fruit)f.p=asya;else if(serg.x==null)serg.x=GW+14;$('#joy').textContent=S.gone?'Серёжа: Ладно, ладно, ухожу…':'Серёжа: Я знал, что позовёшь!';sfx(S.gone?'pick':'win');save();drawUps();return}const b=e.target.closest('[data-up]');if(!b||b.disabled)return;const i=+b.dataset.up,c=upCost(S,i);if(S.coins<c||S.up[i]>=10)return;S.coins-=c;S.up[i]++;if(S.up[i]==1)$('#joy').textContent=['Теперь есть куда складывать','Ой, здравствуйте! Угощайтесь','Смотри, выросло!','Матильда вышла на работу','Это что, Санта?!'][i];if(levels(S)==12)$('#joy').textContent='Едим обеими руками!';sfx('buy');heapUp();save();drawUps()});

/* ---- Пакеты ---- */
let taps=0,won=null;
function drawPacks(){
  const left=BGNEW.filter(b=>!S.bgs.includes(b.id)).length,c=bgCost(S.bgs.length-2);
  $('#packs').innerHTML=PACKS.map(([n,,,,o,d],i)=>{const p=packCost(S,i);return`<li><canvas data-bag="${i}"></canvas><div><b>${n}</b><span>${d}</span><details><summary>Мифическая: ${String(o[6]).replace('.',',')}%</summary><dl>${o.map((v,k)=>v?`<dt style="color:${RAR[k][2]}">${RAR[k][0]}</dt><dd>${String(v).replace('.',',')}%</dd>`:'').join('')}</dl></details></div><button data-pack="${i}" data-cost="${p}">${fmt(p)}</button></li>`}).join('')+`<li class="bgp"><canvas data-bag="bg"></canvas><div><b>Пакет с фоном</b><span>${left?`Один новый фон для ёлок. Осталось найти ${left}`:'Все фоны уже найдены'}</span></div>${left?`<button data-pack="bg" data-cost="${c}">${fmt(c)}</button>`:''}</li>`;
  const m=makeModel(BAG,{},.35);$$('[data-bag]').forEach(c=>{const p=PACKS[c.dataset.bag]||[0,0,'#4a90d8','#7ad7ff'];thumb(m,{leaf:p[2],leaf2:p[3],top:'#ffe9a0'},c,.45)});
  const k=S.opened?S.pity:PITY-1;$('#pity').innerHTML=`<div class="seg" role="img" aria-label="${k} из ${PITY}">${Array.from({length:PITY},(_,i)=>`<i class="${i<k?'on':i==k?'now':''}"></i>`).join('')}<svg viewBox="0 0 11 11" shape-rendering="crispEdges"><path d="M5 0h1v2h1v2h4v1H9v1H8v2h1v3H8v-1H7V9H4v1H3v1H2V8h1V6H2V5H0V4h4V2h1z"/></svg></div><span>${S.opened?k==PITY-1?'Следующая точно легендарная или мифическая!':`Ещё ${PITY-k} ${plural(PITY-k,'пакет','пакета','пакетов')}, и выпадет легендарная или мифическая`:'В первом пакете точно лежит легендарная'}</span>`;coins()}
$('#packs').addEventListener('click',e=>{const b=e.target.closest('[data-pack]');if(b&&!b.disabled)b.dataset.pack=='bg'?openBg():openPack(+b.dataset.pack)});
function bagScene(name,a,b){const w0=won;go('tree',1);won=w0;document.body.classList.add('opening');mode='bag';taps=0;bagS=.72;dyn=null;model=makeModel(BAG,{},1);cfg={bg:'bokeh',face:1,pal:{}};A.set('classic');const p=BG.bokeh.p;A.palette({leaf:a,leaf2:b,top:'#ffe9a0',b1:p[0],b2:p[1],b3:p[2]});rev=0;$('#title').innerHTML=`<b>${name}</b><span>Нажми на пакет три раза</span>`;layout()}
function openPack(i,free){
  const p=PACKS[i],c=packCost(S,i);if(won||!free&&S.coins<c)return;if(!free)S.coins-=c;won={t:rollTree(S,i),i};S.opened++;S.pity=won.t.rar>=5?0:S.pity+1;
  won.fresh=!S.seen[won.t.id];S.dup=won.fresh?0:(S.dup||0)+1;S.seen[won.t.id]=(S.seen[won.t.id]||0)+1;if(!won.fresh){won.back=Math.round(c*.25);S.coins+=won.back}S.cur={id:won.t.id};S.bg='';save();
  bagScene(p[0],p[2],p[3]);const w=won;setTimeout(()=>{w.m=makeModel(w.t,w.t.c,1)},60)}
function openBg(free){
  const left=BGNEW.filter(b=>!S.bgs.includes(b.id)),c=bgCost(S.bgs.length-2);if(won||!left.length||!free&&S.coins<c)return;if(!free)S.coins-=c;won={bg:pick(left)};S.bgs.push(won.bg.id);S.bg=won.bg.id;if(!S.cur)S.cur={id:'classic'};save();bagScene('Пакет с фоном','#4a90d8','#7ad7ff')}
function tapBag(){if(!won||rev<.7)return;taps++;bagShake=1+taps*.6;sfx('rustle');bagS=.72+taps*.06;if(taps<3){$('#title span').textContent=taps==1?'Там что-то шуршит…':'Ещё разок!';burst(stage.cx,stage.cy-stage.s*.4,18,['snow','leaf']);return}
  const w=won;won=null;if(w.bg){flashC=w.bg.p[2];flash=.9;mode='tree';document.body.classList.remove('opening');S.pal=0;openCur();layout();burst(stage.cx,stage.cy,140,['b1','b3','snow']);sfx('win');$('#title').innerHTML=`<em style="color:${w.bg.p[2]}">Новый фон</em><b>${w.bg.name}</b><span>Поменять можно кнопкой «Фон»</span>`;return}
  flashC=RAR[w.t.rar][2];flash=.9;S.pal=0;mode='tree';document.body.classList.remove('opening');show(w.t.id,null,true,w.m);layout();burst(stage.cx,stage.cy,130+w.t.rar*45);sfx(w.t.rar>=5?'legend':'win');title(w);swatches();setTimeout(secrets,2600)}
function title(w){const t=tree,r=RAR[t.rar];$('#title').innerHTML=`<em style="color:${r[2]}">${r[0]}${w?(w.fresh?' · новая!':` · повтор, +${fmt(w.back)} мандаринок`):''}</em><b>${t.name}</b><span>${t.note}</span>`}

/* ---- Опрос ---- */
let quiz=null,seed0=Math.floor(Math.random()*1e6);const POOL=Object.keys(TAG);
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
/* опрос раз в день: после него кнопка прячется до завтра, а вопросы не повторяются, пока не кончатся все */
const quizDay=()=>today().toDateString();function askUi(){$('nav [data-go=guy]').classList.toggle('new',!!byeNow());$('#ask').hidden=S.qday==quizDay()}
function questions(){let old=new Set(S.qs||[]),left=Q.map((q,i)=>i).filter(i=>!old.has(i));if(left.length<8){const add=shuffle(Q.map((q,i)=>i).filter(i=>old.has(i))).slice(0,8-left.length);left=left.concat(add);S.qs=[]}return shuffle(left).slice(0,8)}
/* первый опрос обязателен: без него нет ни меню, ни пакетов */
const firstQuiz=()=>!S.quiz&&!S.opened&&!Object.keys(S.seen).length;
function startQuiz(){$('#quit').hidden=firstQuiz();const ids=questions();quiz={ids,q:ids.map(i=>Q[i]),i:0,score:{},c:{},r:Object.fromEntries(POOL.map(i=>[i,Math.random()]))};seed0++;S.bg='';S.pal=0;go('tree',1);document.body.classList.add('quiz');show({id:'seed',make(b){SPROUT.make(b)}},{bg:'stars',gar:'none',orn:'none',top:'none',cs:'classic'});$('#title').innerHTML='';ask();layout()}
function ask(){const q=quiz.q[quiz.i];$('#hint').textContent=quiz.i?'':S.quiz?pick(AGAIN):'Каждый ответ меняет ёлку';$('#qt').textContent=q[0];$('#prog').innerHTML=Array.from({length:8},(_,i)=>`<i class="${i<quiz.i?'on':i==quiz.i?'now':''}"></i>`).join('');$('#prog').setAttribute('aria-label',`Вопрос ${quiz.i+1} из 8`);$('#opts').innerHTML=shuffle([1,2,3,4]).map(k=>`<button data-o="${k}">${q[k][0]}</button>`).join('')}
$('#opts').addEventListener('click',e=>{
  const b=e.target.closest('[data-o]');if(!b||!quiz)return;const a=quiz.q[quiz.i][+b.dataset.o];sfx('pick');
  for(const g of a[1].split(' '))quiz.score[g]=(quiz.score[g]||0)+1;Object.assign(quiz.c,a[2]);if(a[2].w)S.pal=a[2].w;quiz.i++;
  /* ёлка подбирается по темам ответов; ещё не найденные получают преимущество */
  const best=POOL.map(id=>{const g=TAG[id].split(' ');return[id,g.reduce((q,x)=>q+(quiz.score[x]||0),0)/Math.sqrt(g.length)+quiz.r[id]*1.6-(S.seen[id]?1.5:0)-(id==quiz.last?.4:0)]}).sort((x,y)=>y[1]-x[1])[0][0],{w,...c}=quiz.c,base=TI[best].c;quiz.last=best;
  /* меняем только то, что этой форме подходит */
  if(base.orn=='none'||best=='pomegranate'||best=='lemon'){delete c.orn;delete c.on;delete c.or}if(base.gar=='none')delete c.gar;if(base.top=='none')delete c.top;c.seed=seed0;
  if(quiz.i<8){show(best,c);ask();return}
  const old=S.seen[best],day=quizDay(),gives=S.qday!=day;S.qs=[...(S.qs||[]),...quiz.ids];setTimeout(()=>{secrets();giftUi()},4500);quiz=null;S.quiz++;if(gives){S.qday=day;S.seen[best]=(old||0)+1}askUi();S.cur={id:best,c,pal:S.pal};document.body.classList.remove('quiz');show(best,c);layout();burst(stage.cx,stage.cy,200);flashC=RAR[tree.rar][2];flash=.6;sfx('win');title();$('#title em').textContent=RAR[tree.rar][0]+(gives&&!old?' · новая!':'');if(!S.gift){S.gift=1;S.coins=Math.max(S.coins+30,PACKS[0][1]+5);coins()}save();swatches();
  setTimeout(()=>toast(!S.opened?'Теперь загляни в «Пакеты»: на первый мандаринок уже хватает':gives?'Опрос дарит ёлку в коллекцию раз в день. Остальные ждут в пакетах':'Сегодняшняя ёлка из опроса уже в коллекции. Эту можно просто рассматривать'),1800)});
$('#quit').onclick=()=>{quiz=null;document.body.classList.remove('quiz');openCur();layout()};

/* ---- Коллекция ---- */
const thumbs={};let tq=[];
function thumbOf(t){return thumbs[t.id]||(thumbs[t.id]=(()=>{const c=document.createElement('canvas'),m=makeModel(t,t.c,.3),r=t.c.face?.2:.45;thumb(m,t.c.pal,c,r);c.dim=document.createElement('canvas');thumb(m,t.c.pal,c.dim,r,1);return c})())}
let tab='trees';
function drawGrid(){
  $$('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab==tab));
  const fo=tab=='forest';$('#vColl').classList.toggle('fo',fo);if(fo){const n=T.filter(t=>S.seen[t.id]).length;$('#have').textContent=n?`В твоём лесу ${n} ${plural(n,'ёлка','ёлки','ёлок')}. Листай вбок`:'Лес пока пустой. Первая ёлка вырастет после опроса';$('#grid').innerHTML='';forestOpen();return}
  if(tab=='bgs'){const n=S.bgs.length,all=BGNEW.length+2;$('#have').textContent=`Фоны: ${n} из ${all}`;$('#bar').style.width=n/all*100+'%';$('#grid').innerHTML=`<section><div>${[...STARTBG.map(i=>BG[i]),...BGNEW].map(b=>S.bgs.includes(b.id)?`<button data-b="${b.id}" style="--r:${b.p[2]}"><canvas data-bt="${b.id}" width="34" height="44"></canvas><span>${b.name}</span></button>`:`<div class="no"><b>?</b><span>Ещё не найден</span></div>`).join('')}</div></section>`;bgThumbs();return}
  const have=TREES.filter(t=>S.seen[t.id]).length;$('#have').textContent=`Ёлки: ${have} из ${TREES.length}`;$('#bar').style.width=have/TREES.length*100+'%';
  $('#grid').innerHTML=[8,7,6,5,4,3,2,1,0].map(r=>{const l=T.filter(t=>t.rar==r).sort((a,b)=>!!S.seen[b.id]-!!S.seen[a.id]),k=l.filter(t=>S.seen[t.id]).length;return`<section><h3 style="color:${RAR[r][2]}">${RAR[r][1]}<small>${k} из ${l.length}</small></h3><div>${l.slice(0,k).map(t=>`<button data-t="${t.id}" style="--r:${RAR[r][2]}"><canvas data-th="${t.id}" width="34" height="44"></canvas><span>${t.name}</span></button>`).join('')}${r>6?l.slice(k).map(t=>`<div class="no"><b>?</b><span>${r==8?`Собери все ${TREES.length}. Осталось ${TREES.length-have}`:HINT[t.id]}</span></div>`).join(''):l.length-k?`<div class="no"><b>?</b><span>Ещё ${l.length-k}</span></div>`:''}</div></section>`}).join('');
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

/* ---- Секретные ёлки ---- */
let testDay='';const today=()=>testDay?new Date(testDay+'T12:00:00'):new Date(),dayKey=d=>`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;
const COND={s_cat:()=>S.pets>=27,s_snow:()=>S.men>=6,s_jars:()=>S.gran>=10,s_nest:()=>TREES.filter(t=>t.rar==6).every(t=>S.seen[t.id])};
/* до полуночи копим молча, показываем после открытия сайта */
function secrets(){if(mode=='finale'||$('#secret').classList.contains('on')||document.body.classList.contains('clean')||!S.hello||quiz||won||document.body.classList.contains('opening'))return;const t=SECRET.find(t=>!S.seen[t.id]&&COND[t.id]());if(!t){if(!S.seen.final&&document.body.dataset.v!='wait'&&TREES.every(t=>S.seen[t.id]))finale();return}S.seen[t.id]=1;save();
  const e=$('#secret');$('#secname').textContent=t.name;$('#secnote').textContent=t.note;const c=$('#secpic');c.getContext('2d').clearRect(0,0,34,44);c.getContext('2d').drawImage(thumbOf(t),0,0);e.dataset.t=t.id;e.classList.add('on');sfx('legend');buzz(40)}
$('#secgo').onclick=()=>{$('#secret').classList.remove('on');S.cur={id:$('#secret').dataset.t};S.pal=0;S.bg='';save();go('tree');burst(stage.cx,stage.cy,240);setTimeout(secrets,5000)};
$('#secx').onclick=()=>{$('#secret').classList.remove('on');secrets()};

/* ---- Финал: все двести слетаются, и прилетает дракон ---- */
let fin=null;
function finale(){
  if(mode=='finale')return;clean(false);document.body.dataset.v='tree';document.body.classList.add('fin');mode='finale';parts=[];$$('nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.go=='tree'?'page':'false'));const p=BG.galaxy.p;A.set('classic');A.palette({b1:p[0],b2:p[1],b3:p[2]});
  const ids=shuffle(TREES);fin={t:0,ids,fly:[],n:0,boom:0};$('#fint').textContent='0 из 200';sfx('whoosh');layout()}
const FLY=6.2;
function finaleScene(dt){
  const f=fin,t=f.t+=dt,w=innerWidth,h=innerHeight,cx=w/2,cy=h*.46,d=A.d,x=A.cx;
  /* каждую секунду подлетают новые ёлки по спирали */
  if(t<FLY-1.3){const e=performance.now();do{const q=f.ids[f.fly.length%f.ids.length];f.fly.push({c:thumbOf(q),t,a:f.fly.length*2.4,r:Math.max(w,h)*.72})}while(performance.now()-e<5&&f.fly.length<t*34)}
  A.layer(()=>BG.galaxy.draw(new Pen(A,time*(1+t*.6))),'fin',time);A.clear();
  if(t<FLY)for(let i=0;i<60+t*30;i++){const a=i*2.4+t*(1.5+t*.35),r=(1-((t*.5+h01(i,1))%1))*w*.75;A.px(cx+cos(a)*r,cy+sin(a)*r,i%3?'.':'*','r'+i%14,2,3)}
  particles(dt);A.flush(1);x.imageSmoothingEnabled=false;let on=0;
  for(const q of f.fly){const u=(t-q.t)/2.3;if(u>1||u<0){if(u>1)on++;continue}const e=u*u*(3-2*u),r=q.r*(1-e),a=q.a+u*u*5,s=(1.9-1.5*e)*d;x.globalAlpha=Math.min(1,u*5);x.drawImage(q.c,(cx+cos(a)*r)*d-17*s,(cy+sin(a)*r)*d-22*s,34*s,44*s)}x.globalAlpha=1;
  const k=Math.min(1,t/(FLY-.4)),g=8+k*k*64+Math.sin(t*22)*3*k,gr=x.createRadialGradient(cx*d,cy*d,0,cx*d,cy*d,g*2.4*d);gr.addColorStop(0,'#fffbe6');gr.addColorStop(.3,hsl((t*.5)%1,.95,.68));gr.addColorStop(1,'#0b0c1100');x.fillStyle=gr;x.fillRect((cx-g*2.4)*d,(cy-g*2.4)*d,g*4.8*d,g*4.8*d);
  const n=Math.floor(TREES.length*Math.pow(k,1.4));if(n!=f.n){f.n=n;$('#fint').textContent=`${n} из ${TREES.length}`;if(n%12==0)sfx('pick')}
  if(t>=FLY){S.seen.final=1;S.cur={id:'final'};S.pal=0;S.bg='';save();fin=null;mode='tree';flashC='#fffbe6';flash=1.5;show('final');layout();for(let i=0;i<3;i++)setTimeout(()=>{burst(stage.cx+(i-1)*70,stage.cy-(i%2)*60,170,Array.from({length:14},(_,i)=>'r'+i));sfx('legend')},i*650);buzz(60);
    $('#fint').textContent='Ася, ты собрала их все!';setTimeout(finaleEnd,6500)}
}
function finaleEnd(){if(!document.body.classList.contains('fin')||mode=='finale')return;document.body.classList.remove('fin');title();swatches();layout();if(!S.home){askUi();toast('Загляни в «Мандарины»: Ася что-то задумала')}}

/* ---- Подарок дня: с 1 по 14 января ---- */
const GIFTS=['bg','m','p1','bg','m','p2','bg','m','p2','bg','m','p3','bg','p4'];
const giftDay=()=>{const d=today();return d.getFullYear()==2027&&d.getMonth()==0&&d.getDate()<=14?d.getDate():0};
function giftUi(){const n=giftDay(),on=S.hello&&S.quiz&&n&&S.gday!=dayKey(today());$('#gift').hidden=!on;if(on)$('#gift').textContent=`Подарок ${n} из 14`}
$('#gift').onclick=()=>{const n=giftDay();if(!n||S.gday==dayKey(today())||won)return;const g=GIFTS[n-1];S.gday=dayKey(today());const left=BGNEW.filter(b=>!S.bgs.includes(b.id)).length;
  if(g[0]=='p')openPack(+g[1],1);else if(g=='bg'&&left)openBg(1);else{const m=Math.round(Math.max(150+n*40,rate(S)*900)/10)*10;S.coins+=m;coins();sfx('win');toast(`Подарок дня: ${fmt(m)} ${plural(m,'мандаринка','мандаринки','мандаринок')}. Завтра будет следующий`)}
  save();giftUi()};

/* ---- Лес: все найденные ёлки вместе ---- */
const fc=$('#forest'),fx=fc.getContext('2d');let FW=0,FH=0,fu=2,cam=0,camv=0,fdrag=null,wood=[],fw=0,fq=[];
function forestOpen(){
  const r=$('#vColl').getBoundingClientRect(),y=fc.getBoundingClientRect().top;fc.style.height=Math.max(240,r.bottom-y-8)+'px';const w=fc.clientWidth,h=fc.clientHeight,d=Math.min(2,devicePixelRatio||1);fu=2;FW=w/fu;FH=h/fu;fc.width=w*d;fc.height=h*d;fx.setTransform(fu*d,0,0,fu*d,0,0);fx.imageSmoothingEnabled=false;
  const l=T.filter(t=>S.seen[t.id]).sort((a,b)=>hash(a.id)-hash(b.id)),n=5,step=[34,38,42,46,50],cnt=Math.ceil(l.length/n);fw=Math.max(FW,cnt*50+70);
  wood=l.map((t,i)=>{const row=i%n,k=Math.floor(i/n),sc=.8+row*.13+(t.rar==8?.6:t.rar>4?.22:0);return{t,row,sc,x:58+(k+(row*.382)%1+(hh(i,3)-.5)*.25)*(fw-76)/Math.max(cnt,1),y:FH*(.42+.125*row)+(hh(i,5)-.5)*6}}).sort((a,b)=>a.y-b.y);
  fq=wood.filter(w=>!thumbs[w.t.id]).sort((a,b)=>a.x-b.x);cam=clamp(cam,0,Math.max(0,fw-FW));camv=0}
function forestFrame(dt){
  const e=performance.now();while(fq.length&&performance.now()-e<9)thumbOf(fq.shift().t);
  if(!fdrag){cam+=camv*dt;camv*=.94}cam=clamp(cam,0,Math.max(0,fw-FW));const F=(x,y,w,h,c)=>{fx.fillStyle=c;fx.fillRect(Math.round(x),Math.round(y),w,h)};
  F(0,0,FW,FH,'#0f1430');F(0,FH*.2,FW,FH,'#151c3e');for(let i=0;i<70;i++)if(sin(time*1.2+i*2.7)>-.5)F(((hh(i)*FW*1.6-cam*.08)%FW+FW)%FW,hh(i,2)*FH*.36,1,1,i%5?'#6d7bb0':'#f0f4ff');
  const mx=FW*.78-cam*.05;for(let j=-9;j<=9;j++){const q=Math.floor(Math.sqrt(81-j*j));F(mx-q,FH*.11+j,q*2+1,1,'#f4ecc8')}F(mx-4,FH*.11-3,3,2,'#d9cf9f');F(mx+2,FH*.11+3,4,2,'#d9cf9f');
  for(let x=0;x<FW;x+=2){const X=x+cam*.25,h=FH*(.3-.05*sin(X*.021)-.03*sin(X*.057+1));F(x,h,2,FH,'#1e2850')}
  const snow=['#8f9fc8','#a9b7da','#c0cce8','#d3ddf1','#e3eaf8'];let r=-1;const base=q=>FH*(.4+.125*q);
  for(let q=0;q<5;q++){for(let x=0;x<FW;x+=2)F(x,base(q)-7+2.5*sin((x+cam)*.05+q*2),2,FH,snow[q]);
    for(const w of wood)if(w.row==q){const x=w.x-cam,s=w.sc,W=34*s,H=44*s;if(x<-W||x>FW+W)continue;F(x-W*.3,w.y-1,W*.6,2,'#7f8fb8');const c=thumbs[w.t.id];if(c)fx.drawImage(sin(time*2+w.x)>0?c:c.dim||c,Math.round(x-W/2),Math.round(w.y-H*.93),Math.round(W),Math.round(H))}}
  if(cam<90){const g0=gx,x=22-cam;gx=fx;const pa={x:x-1,chew:0,arms:[0,.5],hw:7};fx.save();fx.translate(0,FH-4-FH*.0);fx.scale(.9,.9);drawAsya({...pa,x:(x)/.9},-2,0);fx.restore();gx=g0}
  for(const s of flakes){s.fy=(s.fy??Math.random()*FH)+s.v*.35*dt;if(s.fy>FH)s.fy=0;F((s.x/fu+sin(time+s.p)*3)%FW,s.fy,1,1,'#ffffff')}
}
fc.addEventListener('pointerdown',e=>{try{fc.setPointerCapture(e.pointerId)}catch{}fdrag={x:e.clientX,y:e.clientY,l:e.clientX,m:0,t:performance.now()};camv=0});
fc.addEventListener('pointermove',e=>{if(!fdrag)return;const d=(e.clientX-fdrag.l)/fu,n=performance.now();cam-=d;camv=-d/Math.max(.008,(n-fdrag.t)/1000)*.6;fdrag.t=n;fdrag.l=e.clientX;fdrag.m+=Math.abs(d)});
const fup=e=>{if(!fdrag)return;const m=fdrag.m;if(performance.now()-fdrag.t>80)camv=0;fdrag=null;if(m>5||e.type=='pointercancel')return;const b=fc.getBoundingClientRect(),x=(e.clientX-b.left)/fu+cam,y=(e.clientY-b.top)/fu,w=[...wood].reverse().find(w=>Math.abs(w.x-x)<13*w.sc&&y<w.y+3&&y>w.y-42*w.sc);if(w){S.cur={id:w.t.id};S.pal=0;S.bg='';save();sfx('pick');go('tree')}};
fc.addEventListener('pointerup',fup);fc.addEventListener('pointercancel',fup);
$('#toYard').onclick=()=>{sfx('pick');openYard()};
function openYard(){yard=1;document.body.classList.add('yard');document.body.dataset.v='wait';mode='wait';const c=S.cur&&TI[S.cur.id]?S.cur:{id:'classic'},t=TI[c.id];yardM=makeModel(t,{...t.c,...c.c},1);A.set(t.c.cs);const p=BG.stars.p;A.palette({...t.c.pal,red:'#e8323c',blue:'#4a90ff',snow:'#eef4ff',ink:'#262a38',b1:p[0],b2:p[1],b3:p[2]});parts=[];loadYard();layout()}
$('#yback').onclick=()=>{keepYard();yard=0;document.body.classList.remove('yard');balls=[];hold=null;parts=[];go('coll')};

/* ---- Навигация ---- */
function openCur(){const c=S.cur;if(c&&TI[c.id]){S.pal=S.pal||c.pal||0;show(c.id,c.c);title()}else{show('classic');$('#title').innerHTML='<b>Твоей ёлки ещё нет</b><span>Ответь на восемь вопросов, и она вырастет</span>'}swatches()}
/* только ёлка, без кнопок */
function clean(on){document.body.classList.toggle('clean',on);place();if(on&&!S.eye){S.eye=1;save();toast('Крути пальцем. Нажми на экран, чтобы вернуть кнопки')}}
$('#eye').onclick=()=>{sfx('pick');clean(true)};
function go(v,quiet){if(mode=='finale')return;askUi();document.body.classList.remove('fin');clean(false);if(yard){keepYard();yard=0;document.body.classList.remove('yard');balls=[];hold=null;parts=[]}$('#bgs').classList.remove('on');won=null;if(v!='tree'){quiz=null;document.body.classList.remove('quiz','opening')}document.body.dataset.v=v;$$('nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.go==v?'page':'false'));mode=v=='tree'?'tree':v=='guy'?'guy':'grid';$$('.view').forEach(e=>e.scrollTop=0);
  if(v=='tree'){layout();if(!quiet)openCur()}giftUi();if(!quiet)setTimeout(secrets,900);if(v=='guy'){guySize();asya.x=serg.x=null;fruit=[];guest=null;nextGuest=time+18+Math.random()*20;leave=0;fade=0;$('#bub').classList.remove('on','top');if(byeNow())startLeave();else if(S.home){talk(0);move(1)}else{drawUps();talk(S.intro?0:1);$('#joy').textContent=here()?'Нажимай, а мы будем ловить':S.intro?'Нажимай, мандаринки полетят к Асе':'Нажми, чтобы продолжить'}}if(v=='packs')drawPacks();if(v=='coll')drawGrid();coins()}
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
  if(k=='whoosh'){k='rustle'}if(k=='nibble'){bell(190,t,.06,.04,'square')}else if(k=='tap')bell(520+Math.random()*80,t,.12,.05,'square');else if(k=='pick')bell(660,t,.18,.08);else if(k=='buy'){bell(660,t,.2,.09);bell(990,t+.08,.3,.09)}
  else if(k=='eat'){bell(210,t,.08,.12,'square');bell(170,t+.09,.08,.1,'square')}else if(k=='win')[523,659,784,1047].forEach((f,i)=>bell(f,t+i*.09,.7,.1));else if(k=='legend')[392,523,659,784,1047,1319,1568].forEach((f,i)=>bell(f,t+i*.1,1.4,.11));
  else{const n=k=='rustle'?.22:.12,b=AC.createBuffer(1,AC.sampleRate*n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)*(k=='rustle'?Math.random():1);const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();f.type=k=='rustle'?'highpass':'lowpass';f.frequency.value=k=='rustle'?2400:700;g.gain.value=k=='rustle'?.16:.3;s.buffer=b;s.connect(f).connect(g).connect(out);s.start(t)}}
/* звук был включён в прошлый раз: оживляем после первого касания */
addEventListener('pointerdown',()=>{if(S.sound&&!AC)sound(1)},{once:true});

/* ---- Ожидание, полночь, письмо ---- */
function tick(){
  if(yard)return;if(document.body.dataset.v!='wait')return;const s=Math.max(0,Math.ceil((TARGET-Date.now())/1000));
  if(isOpen()){midnight();return}
  const d=Math.floor(s/86400),h=Math.floor(s/3600)%24,m=Math.floor(s/60)%60,p=n=>String(n).padStart(2,'0');$('#clock').innerHTML=(d?[[d,plural(d,'день','дня','дней')]]:[]).concat([[p(h),plural(h,'час','часа','часов')],[p(m),plural(m,'минута','минуты','минут')],[p(s%60),plural(s%60,'секунда','секунды','секунд')]]).map(([a,b])=>`<div><b>${a}</b><span>${b}</span></div>`).join('')}
setInterval(tick,250);
function midnight(){keepYard();balls=[];hold=null;parts=[];document.body.dataset.v='letter';mode='tree';S.pal=0;show('classic',{bg:'bokeh'});layout();burst(stage.cx,stage.cy,260);flashC='#ffd95a';flash=.9;sfx('legend')}
$('#begin').onclick=()=>{S.hello=1;save();startQuiz()};
$('#clear').onclick=()=>{for(const b of balls)splat(b.x,b.y,b.r*.7,0,(rootOf(b).floor||b.y));balls=[];keepYard()};
function waitMode(){yard=0;document.body.classList.remove('yard');document.body.dataset.v='wait';mode='wait';sprout=sprout||makeModel(SPROUT,{},1);A.set('classic');A.palette({trunk:'#c08a50',o3:'#ff8a2b',b1:'#6b7390',b2:'#3d4560',b3:'#8b93b8'});loadYard();layout();tick()}

/* ---- Панель проверки: только для автора ---- */
if(PREVIEW){$('#test').hidden=false;$('#tbtn').onclick=()=>{$('#tmenu').hidden=!$('#tmenu').hidden};
$('#tmenu').onclick=e=>{const k=e.target.dataset.k;if(!k)return;$('#tmenu').hidden=true;document.body.classList.remove('quiz','opening');quiz=null;won=null;
  testDay=k=='gift'?(testDay&&giftDay()<14?`2027-01-${String(giftDay()+1).padStart(2,'0')}`:'2027-01-01'):testDay;if(k=='gift'){S.hello=1;S.quiz=S.quiz||1;save();go('tree')}if(k=='final'){TREES.forEach(t=>S.seen[t.id]=S.seen[t.id]||1);S.seen.s_nest=1;delete S.seen.final;S.hello=1;finale()}if(k=='home'){S.hello=1;S.intro=1;S.home=S.wood=S.dance=S.byeAt=0;S.bye=1;go('guy')}if(k=='guest'){S.hello=1;if(S.home)S.wood=1;go('guy');nextGuest=0}if(k=='talk'){S.home=S.wood=S.bye=S.byeAt=0;S.intro=0;S.me=0;S.up=[0,0,0,0,0];go('guy')}if(k=='wait'){testOpen=false;S.hello=0;waitMode()}if(k=='open'){testOpen=true;midnight()}if(k=='rich'){S.coins+=50000;coins();toast('+50 000 мандаринок');if(document.body.dataset.v=='packs')drawPacks()}if(k=='ups'){S.me=1;S.up=S.up.map(v=>Math.min(10,v+3));save();go('guy')}
  if(k=='all'){TREES.forEach(t=>S.seen[t.id]=S.seen[t.id]||1);S.hello=1;S.bgs=[...STARTBG,...BGNEW.map(b=>b.id)];save();go('coll')}
  if(k=='wipe'){for(const q in S)delete S[q];Object.assign(S,{coins:0,up:[0,0,0,0,0],seen:{},opened:0,pity:0,cur:null,pal:0,snow:1,sound:0,ts:Date.now(),hello:0,men:0,quiz:0,qday:'',bgs:[...STARTBG],bg:'',me:0,pets:0,gran:0,intro:0,gday:'',yard:[]});save();testOpen=false;balls=[];waitMode();coins()}}}

/* ---- Чтобы страница не увеличивалась и не прыгала ---- */
for(const ev of['gesturestart','gesturechange','dblclick','contextmenu'])document.addEventListener(ev,e=>e.preventDefault(),{passive:false});
document.addEventListener('touchmove',e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});
let rz=0,wasFlat=lying.matches;const fit=()=>{if(lying.matches){wasFlat=wasFlat||2;return}scrollTo(0,0);if(wasFlat===true)loadYard();wasFlat=0;layout();if(mode=='grid'&&tab=='forest')forestOpen();if(mode=='guy')guySize()};
/* айфон сообщает новый размер с опозданием, поэтому после поворота меряем ещё раз */
const refit=()=>{clearTimeout(rz);rz=setTimeout(()=>{const w=innerWidth,h=innerHeight;fit();setTimeout(()=>{if(innerWidth!=w||innerHeight!=h)fit()},450)},120)};addEventListener('resize',refit);lying.addEventListener&&lying.addEventListener('change',refit);

/* ---- Старт ---- */
$('#snow').setAttribute('aria-pressed',!!S.snow);$$('.snd').forEach(b=>b.textContent=S.sound?'Звук вкл':'Звук выкл');coins();
const boot=()=>{if(S.hello){offline(S.ts);if(firstQuiz())startQuiz();else go('tree')}else waitMode();requestAnimationFrame(frame)};
Promise.race([document.fonts?Promise.all([document.fonts.load('600 16px "JetBrains Mono"','Aя@'),document.fonts.load('600 16px Handjet','Ая1')]):0,new Promise(r=>setTimeout(r,1200))]).then(boot,boot);
}
