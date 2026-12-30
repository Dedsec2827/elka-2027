/* ===== Финальная ёлка: за все двести ===== */
RAR.push(['Финальная','Финальная','#ffe07a']);
GLOWI=MATS.length;const RB=MATS.length,hsl=(h,s,l)=>'#'+[0,8,4].map(n=>{const k=(n+h*12)%12,a=s*Math.min(l,1-l);return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')}).join('');
for(let i=0;i<14;i++){MATS.push('r'+i);MI['r'+i]=RB+i;BASE['r'+i]=hsl(i/14,.95,.64)}
const rb=v=>RB+((Math.floor(v*14)%14)+14)%14,h01=(i,k)=>{const v=Math.sin(i*127.1+k*311.7)*43758.5453;return v-Math.floor(v)};
/* путь дракона вокруг ёлки: T — время, s — место на теле */
const flight=(T,s)=>{const w=T*.95-s*3.3,y=-.05+.55*sin(T*.42-s*1.05),r=.69-(y+.6)*.2;return[cos(w)*r,y+.05*sin(T*3-s*16),sin(w)*r]};
const goldFir=b=>{b.group(()=>b.fir({r:.4,snow:.06}),{});b.top=[0,.81,0]};
/* голова, лапы и хвост: свои системы координат, z смотрит вперёд. Материал r0 потом красится в цвет тела */
const HEAD=b=>{
  b.ell(0,.03,0,.115,.105,.115,'r0');b.ell(0,-.01,.12,.078,.052,.1,'r0');b.ell(0,.012,.19,.07,.036,.042,'r0');
  b.group(()=>b.ell(0,0,.09,.066,.026,.105,'cream'),{y:-.062,rx:.42});b.ell(0,-.052,.105,.05,.014,.085,'red');
  for(const k of[-1,1]){
    b.ell(k*.075,.068,.07,.052,.056,.05,'ink');b.ell(k*.082,.07,.088,.043,.047,.042,'top');b.ell(k*.092,.07,.122,.017,.032,.016,'ink');
    b.ball(k*.03,.036,.218,.015,'ink');for(let i=0;i<3;i++)b.cone(k*(.056-i*.006),-.05,.11+i*.036,.014,-.04,'snow');
    b.tube(t=>[k*(.05+.1*t),.11+.19*t-.04*t*t,-.03-.16*t],t=>.034*(1-t)+.005,'gold');
    b.group(()=>b.poly([[0,-.06],[k*.14,-.02],[k*.1,.02],[k*.16,.07],[0,.06]],0,.014,'pink'),{x:k*.09,y:.0,z:-.05,ry:k*.45})}
  for(let i=0;i<4;i++)b.cone(0,.11-i*.02,-.01-i*.05,.026,.08-i*.01,'gold')};
const LEG=b=>{for(const k of[-1,1]){b.tube(t=>[k*(.05+.05*t),-.03-.11*t,.04*sin(t*3)],t=>.03-.01*t,'r0');b.ell(k*.1,-.145,.02,.03,.018,.04,'r0');for(let i=-1;i<2;i++)b.line([k*.1+i*.018,-.15,.05],[k*.1+i*.022,-.165,.085],t=>.009*(1-t)+.003,'gold')}};
const TAIL=b=>{b.group(()=>b.poly([[0,.03],[.085,-.05],[.0,-.17],[-.085,-.05]],0,.02,'gold'),{rx:1.57})};
const BITS=[[0,HEAD,1.55,.75],[.19,LEG,1,0],[.6,LEG,.8,0],[.985,TAIL,1,0]].map(([at,make,k,turn],i)=>{const b=new B(40+i,i?2.6:5.5);make(b);const n=b.P.length/8,F=new Float32Array(n*6),K=new Uint8Array(n);for(let j=0;j<n;j++){for(let q=0;q<6;q++)F[j*6+q]=b.P[j*8+q]*(q<3?k:1);K[j]=b.P[j*8+6]}return{at,turn,n,F,K}});
/* поставить деталь на тело дракона в момент T */
function seatBit(q,T,out,p0){
  const c=flight(T,q.at),a=flight(T,q.at-.03),z=flight(T,q.at+.03),m=Math.hypot(c[0],c[2]);let f=[a[0]-z[0],a[1]-z[1],a[2]-z[2]],l=Math.hypot(...f);f=f.map((v,i)=>v/l+(i==1?0:c[i]/m*q.turn));l=Math.hypot(...f);f=f.map(v=>v/l);
  let r=[f[2],0,-f[0]];l=Math.hypot(r[0],r[2])||1;r=[r[0]/l,0,r[2]/l];const u=[f[1]*r[2],f[2]*r[0]-f[0]*r[2],-f[1]*r[0]],o=q.at?0:.05;
  for(let i=0;i<q.n;i++){const j=i*6,p=p0+j,F=q.F;for(let e=0;e<3;e++){out[p+e]=c[e]+f[e]*o+r[e]*F[j]+u[e]*F[j+1]+f[e]*F[j+2];out[p+3+e]=r[e]*F[j+3]+u[e]*F[j+4]+f[e]*F[j+5]}}}
/* живая модель: дракон летит, крылья машут, сыплются искры */
function dragonOfLight(){
  const f=makeModel({id:'final',make:goldFir},{gar:'lights',orn:'none',top:'star'},.6),ND=5200,NS=150,NB=BITS.reduce((a,q)=>a+q.n,0),NO=3000+NB,n=f.n+ND+NS+NB,O={n:NO,F:new Float32Array(NO*6),K:new Uint8Array(NO).fill(MI.ink),J:new Uint8Array(NO)},M={n,F:new Float32Array(n*6),K:new Uint8Array(n),J:Uint8Array.from({length:n},(_,i)=>h01(i,2)*256)},o=f.n;
  M.F.set(f.F);M.K.set(f.K);M.K.fill(MI.r9,o,o+ND+NS);const zb=o+ND+NS,src=new Int32Array(NO);for(let i=0;i<NO;i++)src[i]=i<3000?o+i:zb+i-3000;const own=new Float32Array(NB);{let k=0;for(const q of BITS){M.K.set(q.K,zb+k);own.fill(q.at,k,k+q.n);k+=q.n}}const E=Array.from({length:ND+NS},(_,i)=>[h01(i,3),h01(i,4),h01(i,5)]);let t=0;
  return{M,shell:O,upd(T){t=T;const c=flight(T,.27),d=flight(T,.23),l=Math.hypot(d[0]-c[0],d[2]-c[2])||1,tx=(d[0]-c[0])/l,tz=(d[2]-c[2])/l,q=Math.hypot(c[0],c[2]),nx=c[0]/q,nz=c[2]/q,fl=.5+.55*sin(T*5.5);
    {let k=zb;for(const q of BITS){seatBit(q,T,M.F,k*6);k+=q.n}}
    for(let i=0;i<ND+NS;i++){const p=(o+i)*6,[e,g,u]=E[i];
      if(i>=ND){const a=(e+T*.5)%1,s=flight(T-a*1.6,.4+u*.5);M.F[p]=s[0]+(g-.5)*.3;M.F[p+1]=s[1]-a*a*.5;M.F[p+2]=s[2]+(u-.5)*.3;M.F[p+4]=1;M.K[o+i]=a>.7?MI.dark:MI.lb;continue}
      if(i>=3900){const sd=i%2?1:-1,w=e*.42,ch=(g-.3)*.34*(1-e*.55);M.F[p]=c[0]+nx*sd*w*.75-tx*ch;M.F[p+1]=c[1]+w*fl+.03;M.F[p+2]=c[2]+nz*sd*w*.75-tz*ch;M.F[p+3]=nx*.3;M.F[p+4]=.7;M.F[p+5]=nz*.3+.3;continue}
      const s=e*.98,v=flight(T,s),R=(.082-.02*Math.max(0,1-s*9))*(1-Math.pow(s,1.7))+.012,a=u*TAU,m=Math.hypot(v[0],v[2]);let x=v[0]/m*cos(a),y=sin(a),z=v[2]/m*cos(a);const sp=g>.9&&s>.06?1.9:1;if(sp>1){x*=.2;z*=.2;y=1}
      M.F[p]=v[0]+x*R*sp;M.F[p+1]=v[1]+y*R*sp;M.F[p+2]=v[2]+z*R*sp;M.F[p+3]=x;M.F[p+4]=y;M.F[p+5]=z}
    for(let i=0;i<NO;i++){const p=i*6,s=src[i]*6;for(let e=0;e<3;e++){O.F[p+e]=M.F[s+e]+M.F[s+3+e]*.05;O.F[p+3+e]=M.F[s+3+e]}}},
    tint:(i,x,y,z,k,nx,nz)=>{if(i<o)return k;if(i>=zb)return k==MI.r0?rb(own[i-zb]*.9-t*.5):k;if(i>=o+ND)return k;return rb(E[i-o][0]*.9-t*.5)}}
}
/* неподвижная версия: для иконки и леса */
tree('final','Дракон света','Прилетел, когда ты собрала все 200',8,{gar:'dense',orn:'none',top:'star',bg:'galaxy',pal:{leaf:'#c99a3a',leaf2:'#85601f'}},b=>{goldFir(b);b.noDeco=1;const T=1.15;b.tube(s=>flight(T,s),s=>.082*(1-Math.pow(s,1.7))+.012,s=>'r'+Math.floor(s*12.9));const c=flight(T,.27),q=Math.hypot(c[0],c[2]);for(const s of[-1,1])for(let k=0;k<6;k++)b.line([c[0],c[1],c[2]],[c[0]+c[0]/q*s*.3-c[2]/q*(k-2.5)*.07,c[1]+.36-k*.03,c[2]+c[2]/q*s*.3+c[0]/q*(k-2.5)*.07],.03,'r'+(3+k));for(const q of BITS.slice(0,1)){const o=new Float32Array(q.n*6);seatBit(q,T,o,0);for(let i=0;i<q.n;i++)if(b.r()<b.q*1.6)b.add(...o.subarray(i*6,i*6+6),MATS[q.K[i]]=='r0'?'r1':MATS[q.K[i]])}b.noDeco=0});
TI.final=T[T.length-1];TI.final.dyn=dragonOfLight;
