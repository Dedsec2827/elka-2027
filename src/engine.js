/* ===== Движок: 3D-модели из точек, нарисованные символами ===== */
const TAU=Math.PI*2, sin=Math.sin, cos=Math.cos, clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
function rngOf(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hash=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};

/* Материалы и их обычные цвета */
const MATS=['leaf','leaf2','trunk','snow','gold','o1','o2','o3','la','lb','lc','red','dark','cream','pink','top','b1','b2','b3','blue','ink','fir1','fir2'];
const MI=Object.fromEntries(MATS.map((m,i)=>[m,i]));
const BASE={leaf:'#3fbf5f',leaf2:'#2a8a4a',trunk:'#a06a3c',snow:'#eef4ff',gold:'#f5c64f',o1:'#ff4d4d',o2:'#4aa8ff',o3:'#ffc93c',la:'#ff6b5e',lb:'#ffe07a',lc:'#7ad7ff',red:'#e8323c',dark:'#5a5f78',cream:'#f6e3bd',pink:'#ff8fc0',top:'#ffd95a',b1:'#6b7390',b2:'#3d4560',b3:'#8b93b8',blue:'#4a90ff',ink:'#262a38',fir1:'#3fbf5f',fir2:'#2a8a4a'};
let GLOWI=999; /* радужные материалы не уходят в тень */
const EMIT=new Set([8,9,10,15].map(Number));

class B{
  constructor(seed,q=1){this.r=rngOf(seed);this.q=q;this.P=[];this.top=[0,.78,0];this.noDeco=0}
  add(x,y,z,a,b,c,m){this.P.push(x,y,z,a,b,c,MI[m]??0,this.noDeco)}
  n(area){return Math.max(3,Math.round(area*3600*this.q))}
  /* тело вращения: rf(t,θ) — радиус, m — материал или функция */
  rev(y0,y1,rf,m,o={}){
    const {x=0,z=0,sides=0}=o;let rm=0,av=0;
    for(let i=0;i<=8;i++){const r=rf(i/8,.3);rm=Math.max(rm,r);av+=r/9}
    rm*=1.12;const h=y1-y0,sl=Math.hypot(h,Math.abs(rf(0,.3)-rf(1,.3)));
    for(let i=0,n=this.n(av*TAU*sl);i<n;){
      const t=this.r(),a=this.r()*TAU;let r=rf(t,a);
      if(this.r()*rm>r+.004){i+=.34;continue}i++;
      const k=-(rf(Math.min(1,t+.04),a)-rf(Math.max(0,t-.04),a))/(.08*h||1);let na=a;
      if(sides){const s=TAU/sides,mid=(Math.floor(a/s)+.5)*s;r*=cos(s/2)/cos(a-mid);na=mid}
      const l=Math.hypot(1,k);
      this.add(x+cos(a)*r,y0+t*h,z+sin(a)*r,cos(na)/l,k/l,sin(na)/l,typeof m=='function'?m(t,a,this.r):m)}
  }
  ell(x,y,z,rx,ry,rz,m){
    const n=this.n(4*Math.PI*Math.pow((rx*ry+ry*rz+rx*rz)/3,1));
    for(let i=0;i<n;i++){const u=this.r()*2-1,a=this.r()*TAU,s=Math.sqrt(1-u*u),X=s*cos(a),Z=s*sin(a);
      const nx=X/rx,ny=u/ry,nz=Z/rz,l=Math.hypot(nx,ny,nz);
      this.add(x+X*rx,y+u*ry,z+Z*rz,nx/l,ny/l,nz/l,typeof m=='function'?m(X,u,Z,this.r):m)}
  }
  ball(x,y,z,r,m){this.ell(x,y,z,r,r,r,m)}
  disc(y,r0,r1,m,o={}){for(let i=0,n=this.n(Math.PI*(r1*r1-r0*r0));i<n;i++){const a=this.r()*TAU,r=Math.sqrt(lerp(r0*r0,r1*r1,this.r()));this.add((o.x||0)+cos(a)*r,y,(o.z||0)+sin(a)*r,0,1,0,typeof m=='function'?m(r,a,this.r):m)}}
  /* трубка вдоль кривой f(t) */
  tube(f,r,m,up=0){/* up: подсветка снизу, чтобы хвост не терялся в тени */
    const put=(x,y,z,nx,ny,nz,c)=>{if(up){ny+=up;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l}this.add(x,y,z,nx,ny,nz,c)};
    let len=0,p=f(0);for(let i=1;i<=20;i++){const q=f(i/20);len+=Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]);p=q}
    const rf=typeof r=='function'?r:()=>r,n=this.n(len*TAU*Math.max(.012,(rf(.1)+rf(.5)+rf(.9))/3));
    for(let i=0;i<n;i++){const t=this.r(),c=f(t),d=f(Math.min(1,t+.01)),e=f(Math.max(0,t-.01));
      let tx=d[0]-e[0],ty=d[1]-e[1],tz=d[2]-e[2],l=Math.hypot(tx,ty,tz)||1;tx/=l;ty/=l;tz/=l;
      let ux=ty,uy=-tx,uz=0;if(Math.abs(tz)>.95){ux=1;uy=0}l=Math.hypot(ux,uy)||1;ux/=l;uy/=l;if(!ux&&!uy)ux=1;
      const vx=ty*uz-tz*uy,vy=tz*ux-tx*uz,vz=tx*uy-ty*ux,a=this.r()*TAU,R=rf(t);
      const nx=ux*cos(a)+vx*sin(a),ny=uy*cos(a)+vy*sin(a),nz=uz*cos(a)+vz*sin(a);
      put(c[0]+nx*R,c[1]+ny*R,c[2]+nz*R,nx,ny,nz,typeof m=='function'?m(t,a,this.r,0,ny):m)}
    /* круглые торцы, чтобы хвосты, лапы и ветки не выглядели отрезанными */
    const A=f(0),Z=f(1);if(Math.hypot(A[0]-Z[0],A[1]-Z[1],A[2]-Z[2])<.02)return;
    for(const[t,c,q]of[[0,A,f(.02)],[1,Z,f(.98)]]){const R=rf(t);if(R<.022)continue;const ox=c[0]-q[0],oy=c[1]-q[1],oz=c[2]-q[2],l=Math.hypot(ox,oy,oz)||1;
      for(let i=0,k=this.n(TAU*R*R);i<k;i++){const u=this.r()*2-1,a=this.r()*TAU,w=Math.sqrt(1-u*u);let x=w*cos(a),y=u,z=w*sin(a);if(x*ox+y*oy+z*oz<0){x=-x;y=-y;z=-z}
        put(c[0]+x*R,c[1]+y*R,c[2]+z*R,x,y,z,typeof m=='function'?m(t,a,this.r,0,y):m)}}
  }
  /* плавная кривая через точки */
  curve(P){const n=P.length-1,g=i=>P[Math.max(0,Math.min(n,i))];return t=>{const k=Math.min(n-1,Math.floor(t*n)),f=t*n-k,A=g(k-1),B=g(k),C=g(k+1),D=g(k+2);return[0,1,2].map(j=>.5*(2*B[j]+(C[j]-A[j])*f+(2*A[j]-5*B[j]+4*C[j]-D[j])*f*f+(3*B[j]-A[j]-3*C[j]+D[j])*f*f*f))}}
  line(a,b,r,m){this.tube(t=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)],r,m)}
  /* коробка; m(u,v,грань): 0 перед,1 зад,2 право,3 лево,4 верх,5 низ */
  box(x,y,z,w,h,d,m){
    const A=[w*h,w*h,d*h,d*h,w*d,w*d];
    for(let f=0;f<6;f++)for(let i=0,n=this.n(A[f]);i<n;i++){const u=this.r()-.5,v=this.r()-.5,k=typeof m=='function'?m(u,v,f,this.r):m;
      if(f<2)this.add(x+u*w,y+v*h,z+(f?-d/2:d/2),0,0,f?-1:1,k);
      else if(f<4)this.add(x+(f==2?w/2:-w/2),y+v*h,z+u*d,f==2?1:-1,0,0,k);
      else this.add(x+u*w,y+(f==4?h/2:-h/2),z+v*d,0,f==4?1:-1,0,k)}
  }
  /* выдавленный многоугольник */
  poly(pts,z,d,m){
    let x0=9,x1=-9,y0=9,y1=-9;for(const[a,b]of pts){x0=Math.min(x0,a);x1=Math.max(x1,a);y0=Math.min(y0,b);y1=Math.max(y1,b)}
    const ins=(x,y)=>{let c=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const[a,b]=pts[i],[e,f]=pts[j];if((b>y)!=(f>y)&&x<(e-a)*(y-b)/(f-b)+a)c=!c}return c};
    for(let i=0,n=this.n((x1-x0)*(y1-y0)*2);i<n;i++){const x=lerp(x0,x1,this.r()),y=lerp(y0,y1,this.r());if(ins(x,y)){const s=this.r()<.5?1:-1;this.add(x,y,z+s*d/2,0,0,s,typeof m=='function'?m(x,y,s,this.r):m)}}
    pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length],L=Math.hypot(q[0]-p[0],q[1]-p[1]),nx=(q[1]-p[1])/L,ny=-(q[0]-p[0])/L;
      for(let k=0,n=this.n(L*d);k<n;k++){const t=this.r();const x=lerp(p[0],q[0],t),y=lerp(p[1],q[1],t);this.add(x,y,z+(this.r()-.5)*d,nx,ny,0,typeof m=='function'?m(x,y,0,this.r):m)}})
  }
  loft(y0,y1,w,d,m){for(let i=0,n=this.n((y1-y0)*2*(w(.5)+d(.5)));i<n;i++){const t=this.r(),W=w(t)/2,D=d(t)/2,y=lerp(y0,y1,t),k=typeof m=='function'?m(t,this.r):m;
    if(this.r()<W/(W+D)){const s=this.r()<.5?1:-1;this.add((this.r()*2-1)*W,y,s*D,0,.1,s,k)}else{const s=this.r()<.5?1:-1;this.add(s*W,y,(this.r()*2-1)*D,s,.1,0,k)}}}
  cylx(x,y,z,r,w,m,hub){for(let i=0,n=this.n(TAU*r*w+TAU*r*r);i<n;i++){const a=this.r()*TAU;if(this.r()<w/(w+r))this.add(x+(this.r()-.5)*w,y+cos(a)*r,z+sin(a)*r,0,cos(a),sin(a),m);else{const s=this.r()<.5?1:-1,R=r*Math.sqrt(this.r());this.add(x+s*w/2,y+cos(a)*R,z+sin(a)*R,s,0,0,R<r*.5?hub:m)}}}
  /* сдвинуть/повернуть всё, что добавит cb */
  group(cb,{x=0,y=0,z=0,s=1,rx=0,ry=0,rz=0}={}){
    const i0=this.P.length,q=this.q;this.q=q*s*s;cb(this);this.q=q;const P=this.P;
    const R=(a,b,c)=>{let t=a*cos(rz)-b*sin(rz);b=a*sin(rz)+b*cos(rz);a=t;t=b*cos(rx)-c*sin(rx);c=b*sin(rx)+c*cos(rx);b=t;t=a*cos(ry)+c*sin(ry);c=-a*sin(ry)+c*cos(ry);return[t,b,c]};
    for(let i=i0;i<P.length;i+=8){const p=R(P[i]*s,P[i+1]*s,P[i+2]*s),n=R(P[i+3],P[i+4],P[i+5]);P[i]=p[0]+x;P[i+1]=p[1]+y;P[i+2]=p[2]+z;P[i+3]=n[0];P[i+4]=n[1];P[i+5]=n[2]}
  }
  /* еловые ярусы */
  fir({y0=-.78,y1=.75,r=.62,tiers=6,jag=.1,k=11,snow=.12,over=1.6,x=0,z=0,trunk=true,tw=.075,pow=.95}={}){
    const H=y1-y0;
    for(let i=0;i<tiers;i++){const a=i/tiers,yb=y0+H*a,yt=Math.min(y1,yb+H/tiers*over),R=r*Math.pow(1-a,pow),ph=this.r()*6;
      this.rev(yb,yt,(t,q)=>R*(1-t*.78*(i==tiers-1?1.25:1))*(1+(1-t)*jag*sin(q*k+ph)),(t,q,rn)=>t<.2&&rn()<snow*3.2||rn()<snow*.25?'snow':rn()<.42?(this.green?'fir2':'leaf2'):this.green?'fir1':'leaf',{x,z})}
    if(trunk)this.rev(-1,y0+.12,()=>tw,'trunk',{x,z});
    if(!x&&!z)this.top=[0,y1+.06,0];
  }
}

/* ---- Верхушки ---- */
const starPts=(r,R,n=5)=>Array.from({length:n*2},(_,i)=>{const a=i*Math.PI/n;return[sin(a)*(i%2?r:R),cos(a)*(i%2?r:R)]});
const TOPS={
  none(){},
  star(b){b.poly(starPts(.055,.135),0,.05,'top')},
  star6(b){b.poly(starPts(.045,.14,6),0,.04,'top');b.group(()=>b.poly(starPts(.045,.14,6),0,.04,'top'),{ry:1.57})},
  heart(b){const p=[];for(let i=0;i<22;i++){const a=i/22*TAU;p.push([.0078*16*Math.pow(sin(a),3),.0078*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))])}b.poly(p,0,.07,'top')},
  crown(b){b.rev(-.07,.04,(t,a)=>.1+.02*t,'top');for(let i=0;i<6;i++){const a=i/6*TAU;b.line([cos(a)*.12,.02,sin(a)*.12],[cos(a)*.13,.13,sin(a)*.13],t=>.025*(1-t)+.004,'top');b.ball(cos(a)*.13,.14,sin(a)*.13,.018,'la')}},
  tooth(b){b.ell(0,.03,0,.1,.075,.08,'snow');b.ell(-.05,.09,0,.045,.035,.05,'snow');b.ell(.05,.09,0,.045,.035,.05,'snow');for(const s of[-1,1])b.line([s*.05,0,0],[s*.07,-.1,0],t=>.04*(1-t)+.008,'snow')},
  moon(b){const p=[];for(let i=0;i<=14;i++){const a=-2.1+i/14*4.2;p.push([-cos(a)*.13+.03,sin(a)*.13])}for(let i=14;i>=0;i--){const a=-2.1+i/14*4.2;p.push([-cos(a)*.085+.0,sin(a)*.11])}b.poly(p,0,.05,'top')},
  flame(b){b.rev(-.06,.17,t=>.075*Math.sqrt(Math.max(0,sin(Math.PI*Math.pow(t,.6)))),t=>t<.4?'top':'la')},
  mandarin(b){b.ball(0,.03,0,.09,'o3');b.ell(.05,.13,0,.05,.015,.03,'leaf')},
  cherry(b){b.ball(0,.03,0,.075,'red');b.line([0,.09,0],[.05,.19,0],.008,'leaf')},
  planet(b){b.ball(0,.04,0,.08,'top');b.tube(t=>[cos(t*TAU)*.16,.04+sin(t*TAU)*.05,sin(t*TAU)*.15],.012,'lc')}
};

/* ---- Игрушки ---- */
const ORN={
  balls(b,r,m){b.ball(0,0,0,r,m)},
  stars(b,r,m){b.poly(starPts(r*.55,r*1.35),0,r*.6,m)},
  hearts(b,r,m){b.ball(-r*.45,r*.3,0,r*.6,m);b.ball(r*.45,r*.3,0,r*.6,m);b.rev(-r*1.1,r*.2,t=>r*t*.95,m)},
  cubes(b,r,m){b.box(0,0,0,r*1.6,r*1.6,r*1.6,(u,v)=>Math.abs(u)<.14||Math.abs(v)<.14?'gold':m)},
  drops(b,r,m){b.rev(-r*1.8,r*.9,t=>r*.8*sin(Math.PI*Math.pow(t,.75)),m)},
  rings(b,r,m){b.tube(t=>[cos(t*TAU)*r,sin(t*TAU)*r,0],r*.32,m)},
  candy(b,r,m){b.tube(t=>t<.6?[r*.5,-r*2+t*r*4.6,0]:[r*.5*cos((t-.6)*7.8),r*.75+sin((t-.6)*7.8)*r*.6,0],r*.34,t=>Math.floor(t*9)%2?'red':'snow')},
  pomegranates(b,r){b.ball(0,0,0,r*1.05,'red');b.rev(-r*1.7,-r*.7,t=>r*(.55-t*.3),'gold')},
  mandarins(b,r){b.ball(0,0,0,r,'o3');b.ell(r*.4,r*1.1,0,r*.6,r*.2,r*.35,'leaf')},
  teeth(b,r){b.group(()=>TOPS.tooth(b),{s:r*8})}
};

/* Радиус поверхности на каждой высоте и угле: по нему ложатся гирлянды */
function skin(P){
  const Y=56,A=40,R=new Float32Array(Y*A);
  for(let i=0;i<P.length;i+=8){if(P[i+7])continue;const y=Math.floor((P[i+1]+1.05)/2.1*Y);if(y<0||y>=Y)continue;let a=Math.atan2(P[i+2],P[i]);if(a<0)a+=TAU;const k=y*A+Math.min(A-1,Math.floor(a/TAU*A)),r=Math.hypot(P[i],P[i+2]);if(r>R[k])R[k]=r}
  return(y,a)=>{const yi=Math.floor((y+1.05)/2.1*Y);a=((a%TAU)+TAU)%TAU;const ai=Math.floor(a/TAU*A);let m=0;for(let d=-1;d<=1;d++)for(let e=-1;e<=1;e++){const q=yi+d;if(q>=0&&q<Y)m=Math.max(m,R[q*A+(ai+e+A)%A])}return m}
}
const GAR={
  none(){},
  lights:{turns:5,cord:'dark',step:.13,bulb:.013},
  dense:{turns:8,cord:0,step:.1,bulb:.011},
  beads:{turns:6,cord:0,step:.05,bulb:.018,mats:['gold','gold','snow']},
  big:{turns:4,cord:'dark',step:.2,bulb:.027},
  tinsel:{turns:5,fuzz:'gold'}, tinselR:{turns:5,fuzz:'red'}, tinselS:{turns:6,fuzz:'snow'},
  ribbon:{turns:3.5,band:'red'}, ribbonP:{turns:3.5,band:'pink'},
  cross:{turns:4,cord:'dark',step:.14,bulb:.012,cross:1},
  drops:{vert:12,step:.1,bulb:.02}
};
function decorate(b,c){
  const S=skin(b.P),r=b.r,ys=b.gy||[-.72,.62],G=GAR[c.gar];
  const surf=[];for(let i=0;i<b.P.length;i+=8)if(!b.P[i+7]&&(b.P[i+6]<2||b.anyOrn))surf.push(i);
  const L=['la','lb','lc'];
  if(G&&c.gar!='none'){
    const run=(dir,ph)=>{let a=ph,y=ys[0],k=0,acc=0;const dy=(ys[1]-ys[0])/(G.turns*150),da=TAU/150*dir;let px=null;
      while(y<ys[1]){a+=da;y+=dy;const R=S(y,a);if(R<.03){px=null;continue}const R2=(R+S(y,a+.12)+S(y,a-.12))/3+.018,x=cos(a)*R2,z=sin(a)*R2,yy=y-.02*Math.abs(sin(a*4));
        if(px)acc+=Math.min(.1,Math.hypot(x-px[0],yy-px[1],z-px[2]));px=[x,yy,z];
        const m=Math.max(1,Math.round(7*b.q));
        if(G.cord)for(let j=0;j<m/2;j++)b.add(x,yy,z,cos(a),0,sin(a),G.cord);
        if(G.fuzz)for(let j=0;j<m*3;j++){const u=(r()-.5)*.055,v=(r()-.5)*.055;b.add(x+cos(a)*r()*.03,yy+u,z+sin(a)*r()*.03,cos(a),v*10,sin(a),r()<.75?G.fuzz:'snow')}
        if(G.band)for(let j=0;j<m*3;j++){const u=(r()-.5)*.075;b.add(x,yy+u,z,cos(a),0,sin(a),Math.abs(u)>.028?'gold':G.band)}
        if(G.bulb&&acc>G.step){acc=0;k++;b.ball(x,yy,z,G.bulb*(b.q<.6?1.5:1),(G.mats||L)[k%3])}}};
    if(G.vert)for(let i=0;i<G.vert;i++){const a=i/G.vert*TAU;let k=i;for(let y=ys[0];y<ys[1];y+=G.step){const R=S(y,a);if(R>.05)b.ball(cos(a)*(R+.015),y,sin(a)*(R+.015),G.bulb,L[k++%3])}}
    else{run(1,0);if(G.cross)run(-1,1.5)}
  }
  if(c.orn&&c.orn!='none'&&surf.length){
    const pos=[],N=c.on??26,R0=c.or??.052;
    for(let t=0;t<N*30&&pos.length<N;t++){const i=surf[Math.floor(r()*surf.length)],x=b.P[i],y=b.P[i+1],z=b.P[i+2];if(y>ys[1]-.02||y<ys[0]-.06)continue;const q=Math.hypot(x,z);if(!b.anyOrn&&q<S(y,Math.atan2(z,x))*.8)continue;
      if(pos.some(p=>Math.hypot(p[0]-x,p[1]-y,p[2]-z)<R0*3.1))continue;pos.push([x,y,z]);
      const nx=b.P[i+3],nz=b.P[i+5],s=R0*(.8+r()*.45),m=['o1','o2','o3'][pos.length%3];
      b.group(()=>ORN[c.orn](b,s,m),{x:x+nx*s*.55,y:y-.01,z:z+nz*s*.55,ry:Math.atan2(nx,nz)})}
  }
  b.group(()=>(TOPS[c.top]||TOPS.none)(b),{x:b.top[0],y:b.top[1]+.05,z:b.top[2],s:b.ts||1.05});
}
const GREEN=new Set('elephant wave flamingo arena balloon sock owl jewel scooter ferris blackhole'.split(' '));
/* готовая модель: типизированные массивы */
function makeModel(tree,cfg,q=1){
  const b=new B(hash(tree.id+(cfg.seed||'')),q);b.green=GREEN.has(tree.id);tree.make(b);decorate(b,cfg);
  /* невидимое внутри выбрасываем, лишнее прореживаем */
  if(b.P.length/8>32000*q){const S=skin(b.P),P=b.P,Q=[];for(let i=0;i<P.length;i+=8){if(P[i+6]<8&&!P[i+7]&&P[i+4]<.6&&Math.hypot(P[i],P[i+2])<.62*S(P[i+1],Math.atan2(P[i+2],P[i])))continue;for(let j=0;j<8;j++)Q.push(P[i+j])}
    const k=33000*q/(Q.length/8);b.P=[];for(let i=0;i<Q.length;i+=8)if(k>=1||b.r()<k||Q[i+6]>7&&Q[i+6]<11)for(let j=0;j<8;j++)b.P.push(Q[i+j])}
  const n=b.P.length/8,F=new Float32Array(n*6),K=new Uint8Array(n),J=new Uint8Array(n);
  /* перемешиваем, чтобы на слабом телефоне можно было рисовать каждую вторую точку */
  for(let i=0;i<n;i++){const p=i*8;for(let j=0;j<6;j++)F[i*6+j]=b.P[p+j];K[i]=b.P[p+6];J[i]=Math.floor(b.r()*256)}
  return{n,F,K,J};
}

/* ---- Символы ---- */
const SETS={classic:'.:-=+*#%@',code:'.;:/=<>{}#&',binary:'..:0101011',name:'.:асяася АСЯ'.replace(' ',''),soft:'..,:~+oO@',math:'.-+=x*%#8',love:"..':v+*xX%"};
const FIXED={3:'.~~%*%%',8:'oO0@',9:'oO0@',10:'oO0@',15:'+*#%@',5:'o0O@@',6:'o0O@@',7:'o0O@@'};
const GL=[...new Set((Object.values(SETS).join('')+Object.values(FIXED).join('')+'_|^()!? >bd$,"\'`\\').split(''))],GI=Object.fromEntries(GL.map((c,i)=>[c,i]));
const BLANK=GI[' '];
const enc=s=>[...s].map(c=>GI[c]);
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const LV=[.46,.74,.98,1.2];
const shade=(h,l)=>hex(h).map(v=>Math.min(255,Math.round(v*LV[l]+(l==3?18:0))));

class Ascii{
  constructor(cv){this.cv=cv;this.cx=cv.getContext('2d',{alpha:false});this.stride=1;this.at=document.createElement('canvas');this.pal={};this.set('classic')}
  set(name){const s=enc(SETS[name]||SETS.classic);this.cs=MATS.map((m,i)=>FIXED[i]?enc(FIXED[i]):s)}
  size(w,h,dpr){
    this.W=w;this.H=h;this.d=Math.min(2,dpr||1);const cw=clamp(Math.min(w/76,h/92),4.6,8.4);
    this.gw=Math.round(cw*this.d);this.gh=Math.round(cw*1.62*this.d);this.cols=Math.ceil(w*this.d/this.gw);this.rows=Math.ceil(h*this.d/this.gh);
    this.cv.width=w*this.d;this.cv.height=h*this.d;const N=this.cols*this.rows;this.Z=new Float32Array(N);this.G=new Uint8Array(N);this.C=new Uint8Array(N);this.atlas();
  }
  palette(p){this.pv=(this.pv||0)+1;this.pal={...BASE,...p};if(this.gw)this.atlas()}
  atlas(){
    const{gw,gh}=this,p=this.pad=Math.round(gw*.5),a=this.at,x=(a.width=(gw+2*p)*GL.length,a.height=(gh+2*p)*MATS.length*4,a.getContext('2d'));
    x.clearRect(0,0,a.width,a.height);x.textAlign='center';x.textBaseline='middle';x.font=`600 ${Math.round(gh*.98)}px "JetBrains Mono",ui-monospace,Menlo,"Roboto Mono",monospace`;
    MATS.forEach((m,i)=>{for(let l=0;l<4;l++){const y=(i*4+l)*(gh+2*p)+p+gh/2,c=shade(this.pal[m]||BASE[m],l);x.fillStyle=`rgb(${c})`;
      GL.forEach((g,k)=>{const cx=k*(gw+2*p)+p+gw/2;if(EMIT.has(i)&&l>1){x.globalAlpha=.11;x.beginPath();x.arc(cx,y,gw*.9,0,TAU);x.fill();x.globalAlpha=1}x.fillText(g,cx,y)})}});
  }
  clear(){this.Z.fill(-99);this.G.fill(255)}
  put(c,r,ch,m,l,z=-50){if(c<0||r<0||c>=this.cols||r>=this.rows)return;const k=r*this.cols+c;if(z<this.Z[k])return;this.Z[k]=z;this.G[k]=GI[ch]??0;this.C[k]=(typeof m=='number'?m:MI[m])*4+clamp(l|0,0,3)}
  px(x,y,ch,m,l,z){this.put(Math.floor(x*this.d/this.gw),Math.floor(y*this.d/this.gh),ch,m,l,z)}
  /* модель: rot — поворот, rev — насколько выросла 0..1 */
  model(M,{cx,cy,s,rot=0,tilt=.17,rev=1,t=0,roll=0,tint=null,zb=0}){
    const{F,K,J,n}=M,{cols,rows,Z,G,C}=this,kx=this.d/this.gw,ky=this.d/this.gh,cr=cos(rot),sr=sin(rot),ct=cos(tilt),st=sin(tilt),co=cos(roll),so=sin(roll),cut=-1.12+rev*2.3;
    const bl=[0,1,2].map(i=>sin(t*2.6+i*2.1)>-.2?3:1);
    for(let i=0;i<n;i+=this.stride){
      const p=i*6,Y=F[p+1];if(Y>cut)continue;
      const X=F[p],V=F[p+2],x=X*cr+V*sr,z=-X*sr+V*cr;let y2=Y*ct-z*st;let z2=Y*st+z*ct;const w=3.8/(3.8-z2);z2+=zb;let xx=x*w,yy=y2*w;
      if(roll){const q=xx*co-yy*so;yy=xx*so+yy*co;xx=q}
      const c=(cx+xx*s)*kx|0,r=(cy-yy*s)*ky|0;if(c<0||r<0||c>=cols||r>=rows)continue;const k=r*cols+c;if(z2<=Z[k])continue;
      const nx=F[p+3]*cr+F[p+5]*sr,nz=-F[p+3]*sr+F[p+5]*cr,ny=F[p+4]*ct-nz*st,m=tint?tint(i,X,Y,V,K[i],nx,nz):K[i];if(m<0)continue;Z[k]=z2;
      let u=clamp(.27-.27*nx+.36*ny+.64*(F[p+4]*st+nz*ct),.17,1),l;if(m>=GLOWI)u=.4+u*.6;
      if(m>7&&m<11)l=bl[m-8],u=l/3;else if(m==15)l=3,u=.55+J[i]/600;else l=u<.28?0:u<.52?1:u<.86?2:3;
      if(rev<1&&Y>cut-.09)l=3;
      const cs=this.cs[m];G[k]=cs[Math.min(cs.length-1,Math.max(0,(u*.8+J[i]/255*.34)*cs.length|0))];C[k]=m*4+l;
    }
  }
  /* фон рисуется в свой слой несколько раз в секунду: густые узоры реже, чтобы не тормозить */
  layer(draw,key,now){
    const L=this.L||(this.L=document.createElement('canvas'));
    if(L.width!=this.cv.width||L.height!=this.cv.height){L.width=this.cv.width;L.height=this.cv.height;this.lk=null}
    if(this.lk===key&&now-this.lt<this.lp&&now>=this.lt)return;this.lk=key;this.lt=now;this.clear();draw();const n=this.paint(L.getContext('2d',{alpha:false}),true);this.lp=n>1900?.19:n>900?.1:.045;
  }
  paint(x,fill){
    const{gw,gh,pad:p,cols,rows,G,C,Z,at}=this,w=gw+2*p,h=gh+2*p;let n=0;x.fillStyle='#0b0c11';if(fill)x.fillRect(0,0,this.cv.width,this.cv.height);
    else for(let r=0;r<rows;r++)for(let c=0,s=-1;c<=cols;c++){const on=c<cols&&Z[r*cols+c]>-10;if(on&&s<0)s=c;else if(!on&&s>=0){x.fillRect(s*gw,r*gh,(c-s)*gw,gh);s=-1}}
    for(let r=0,k=0;r<rows;r++)for(let c=0;c<cols;c++,k++){const g=G[k];if(g!=255&&g!=BLANK){n++;x.drawImage(at,g*w,C[k]*h,w,h,c*gw-p,r*gh-p,w,h)}}
    return n
  }
  flush(layered){if(layered)this.cx.drawImage(this.L,0,0);this.paint(this.cx,!layered)}
}
/* пиксельная иконка дерева для коллекции */
function thumb(M,pal,cv,rot=.45,dim=0){
  const W=34,H=44,Z=new Float32Array(W*H).fill(-9),x=cv.getContext('2d'),p={...BASE,...pal},cr=cos(rot),sr=sin(rot);cv.width=W;cv.height=H;const im=x.createImageData(W,H);
  for(let i=0;i<M.n;i++){const f=i*6,X=M.F[f],Y=M.F[f+1],V=M.F[f+2],a=X*cr+V*sr,z=-X*sr+V*cr,c=Math.floor(W/2+a*21),r=Math.floor(H/2+1-Y*20+z*2.5);if(c<0||r<0||c>=W||r>=H)continue;const k=r*W+c;if(z<=Z[k])continue;Z[k]=z;
    const nz=-M.F[f+3]*sr+M.F[f+5]*cr,nx=M.F[f+3]*cr+M.F[f+5]*sr,m=M.K[i],u=clamp(.3-.3*nx+.38*M.F[f+4]+.62*nz,.15,1),l=m>7&&m<11?dim?0:3:m==15?3:u<.3?0:u<.55?1:u<.85?2:3,q=shade(p[MATS[m]],l);im.data.set([...q,255],k*4)}
  x.putImageData(im,0,0);
}
