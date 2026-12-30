/* ===== Финальная ёлка: за все двести ===== */
RAR.push(['Финальная','Финальная','#ffe07a']);
const RB=MATS.length,hsl=(h,s,l)=>'#'+[0,8,4].map(n=>{const k=(n+h*12)%12,a=s*Math.min(l,1-l);return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')}).join('');
for(let i=0;i<14;i++){MATS.push('r'+i);MI['r'+i]=RB+i;BASE['r'+i]=hsl(i/14,.95,.64)}
const rb=v=>RB+((Math.floor(v*14)%14)+14)%14,h01=(i,k)=>{const v=Math.sin(i*127.1+k*311.7)*43758.5453;return v-Math.floor(v)};
/* путь дракона вокруг ёлки: T — время, s — место на теле */
const flight=(T,s)=>{const w=T*1.25-s*3.3,y=-.05+.55*sin(T*.42-s*1.05),r=.74-(y+.6)*.24;return[cos(w)*r,y+.05*sin(T*3-s*16),sin(w)*r]};
const goldFir=b=>{b.group(()=>b.fir({r:.44,snow:.1}),{});b.top=[0,.81,0]};
/* живая модель: дракон летит, крылья машут, сыплются искры */
function dragonOfLight(){
  const f=makeModel({id:'final',make:goldFir},{gar:'dense',orn:'none',top:'star'},.6),ND=5200,NS=150,n=f.n+ND+NS,M={n,F:new Float32Array(n*6),K:new Uint8Array(n),J:Uint8Array.from({length:n},(_,i)=>h01(i,2)*256)},o=f.n;
  M.F.set(f.F);M.K.set(f.K);M.K.fill(MI.r9,o);const E=Array.from({length:ND+NS},(_,i)=>[h01(i,3),h01(i,4),h01(i,5)]);let t=0;
  return{M,upd(T){t=T;const c=flight(T,.27),d=flight(T,.23),l=Math.hypot(d[0]-c[0],d[2]-c[2])||1,tx=(d[0]-c[0])/l,tz=(d[2]-c[2])/l,q=Math.hypot(c[0],c[2]),nx=c[0]/q,nz=c[2]/q,fl=.5+.55*sin(T*5.5);
    for(let i=0;i<ND+NS;i++){const p=(o+i)*6,[e,g,u]=E[i];
      if(i>=ND){const a=(e+T*.5)%1,s=flight(T-a*1.6,.4+u*.5);M.F[p]=s[0]+(g-.5)*.3;M.F[p+1]=s[1]-a*a*.5;M.F[p+2]=s[2]+(u-.5)*.3;M.F[p+4]=1;M.K[o+i]=a>.7?MI.dark:MI.lb;continue}
      if(i>=3900){const sd=i%2?1:-1,w=e*.42,ch=(g-.3)*.34*(1-e*.55);M.F[p]=c[0]+nx*sd*w*.75-tx*ch;M.F[p+1]=c[1]+w*fl+.03;M.F[p+2]=c[2]+nz*sd*w*.75-tz*ch;M.F[p+3]=nx*.3;M.F[p+4]=.7;M.F[p+5]=nz*.3+.3;continue}
      const s=e*.98,v=flight(T,s),R=s<.07?.095-.03*Math.abs(s-.035)*14:.078*(1-Math.pow(s,1.6))+.01,a=u*TAU,m=Math.hypot(v[0],v[2]);let x=v[0]/m*cos(a),y=sin(a),z=v[2]/m*cos(a);const sp=g>.9&&s>.06?1.9:1;if(sp>1){x*=.2;z*=.2;y=1}
      M.F[p]=v[0]+x*R*sp;M.F[p+1]=v[1]+y*R*sp;M.F[p+2]=v[2]+z*R*sp;M.F[p+3]=x;M.F[p+4]=y;M.F[p+5]=z}},
    tint:(i,x,y,z,k)=>{if(i<o||i>=o+ND)return k;const s=E[i-o][0];return i-o<3900&&s>.015&&s<.03&&E[i-o][1]<.5?MI.snow:rb(s*.9-t*.5)}}
}
/* неподвижная версия: для иконки и леса */
tree('final','Дракон света','Прилетел, когда ты собрала все 200',8,{gar:'dense',orn:'none',top:'star',bg:'galaxy',pal:{leaf:'#f5c64f',leaf2:'#c98a2f'}},b=>{goldFir(b);b.noDeco=1;const T=1.15;b.tube(s=>flight(T,s),s=>s<.07?.1:.085*(1-Math.pow(s,1.6))+.01,s=>'r'+Math.floor(s*12.9));const c=flight(T,.27),q=Math.hypot(c[0],c[2]);for(const s of[-1,1])for(let k=0;k<6;k++)b.line([c[0],c[1],c[2]],[c[0]+c[0]/q*s*.3-c[2]/q*(k-2.5)*.07,c[1]+.36-k*.03,c[2]+c[2]/q*s*.3+c[0]/q*(k-2.5)*.07],.03,'r'+(3+k));b.noDeco=0});
TI.final=T[T.length-1];TI.final.dyn=dragonOfLight;
