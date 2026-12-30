/* ===== Баланс ===== */
const UPS=[['Авоська','Мандаринки падают в сетку сами',.2,60],['Бабушка с рынка','Даже ее внуки так не едят',.8,400],['Мандариновое дерево','Растёт прямо у ног',2.5,2200],['Матильда-курьер','Приносит в зубах, когда захочет',7,11000],['Санта на санях','Сбрасывает мандаринки сверху',18,50000]];
const PACKS=[['Пакетик',100,'#f0d9a4','#b5935a',[40,34,17,6,2,.9,.1],'Маленький, для начала'],['Хороший пакет',600,'#5cc06a','#2f7a45',[22,38,24,10,4,1.5,.5],'Такой жалко выбрасывать'],['Подарочный пакет',3000,'#ff6f91','#b83a5e',[8,28,32,18,9,3.5,1.5],'С ленточкой'],['Мешок Деда Мороза',12000,'#e8323c','#9a1f2c',[0,12,30,27,18,9,4],'Тяжёлый и загадочный'],['Пакет с пакетами',45000,'#a06bff','#ffcf5a',[0,0,16,28,28,18,10],'Есть на каждой кухне']];
const PK=[14,1.35],PITY=15,GROW=1.42;
const levels=s=>s.up.reduce((a,b)=>a+b,0),rate=s=>s.up.reduce((q,l,i)=>q+l*UPS[i][2]*(l>=10?1.25:1),0),power=s=>1+(s.me?1:0)+Math.floor(levels(s)*.3)+Math.floor(rate(s)*.12),upCost=(s,i)=>Math.round(UPS[i][3]*Math.pow(GROW,s.up[i])/10)*10;
/* пакеты дорожают вместе с коллекцией, поэтому улучшения нужны */
const packCost=(s,i)=>{const n=Object.keys(s.seen).length,v=PACKS[i][1]*(1+Math.pow(n/PK[0],PK[1]));return v<1000?Math.round(v/10)*10:Math.round(v/100)*100};
const bgCost=n=>Math.round((250+90*n+3.2*n*n)/50)*50;
function rollTree(s,i,rnd=Math.random){
  let r;if(!s.opened)r=5;else if(s.pity+1>=PITY)r=rnd()<.2?6:5;else{let x=rnd()*100;r=PACKS[i][4].findIndex(o=>(x-=o)<0);if(r<0)r=6}
  /* после трёх повторов подряд следующая точно новая: берём ненайденную самой близкой редкости */
  if((s.dup||0)>=3){const left=TREES.filter(t=>!s.seen[t.id]);if(left.length){const d=Math.min(...left.map(t=>Math.abs(t.rar-r))),near=left.filter(t=>Math.abs(t.rar-r)==d);return near[Math.floor(rnd()*near.length)]}}
  const all=T.filter(t=>t.rar==r),fresh=all.filter(t=>!s.seen[t.id]),from=fresh.length&&rnd()<.82?fresh:all;return from[Math.floor(rnd()*from.length)]}
