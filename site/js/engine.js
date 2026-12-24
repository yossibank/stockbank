// 売買の練習の計算。値動きは前の版と同じ作り方なので、保存した続きも読める。
const DAYS=120,PRE=40,CASH=1e6,DIVDAY=60;
const CO=[{n:'たいやき本舗',k:'食品・おだやか',p:1200,v:.011,m:.0004,b:.6,d:18},{n:'ロボテック未来',k:'成長・値動きが荒い',p:2400,v:.026,m:.0006,b:1.5,d:0},{n:'みなと電力',k:'電力・配当が多い',p:800,v:.009,m:.0002,b:.4,d:16}];
const NEWS=[['業績予想を上方修正',.06],['業績予想を下方修正',-.07],['新しい商品を発表',.03],['自社株買いを発表',.035],['増資を発表',-.055],['大口の契約を獲得',.045],['主力工場が一時停止',-.04],['来期の増配を発表',.03]];
const WHY=['業績・ニュース','値動きの形','配当','安くなった','なんとなく'];
const newGame=()=>({seed:Math.random()*1e9|0,day:0,cash:CASH,hold:[0,0,0],cost:[0,0,0],orders:[],stops:[0,0,0],why:[4,4,4],done:[],log:[],eq:[CASH],n:0,mk:[]});
const fixGame=g=>g&&Array.isArray(g.hold)&&Number.isFinite(g.seed)?{...newGame(),...g}:newGame();
let pathKey,paths;
function market(seed){if(pathKey===seed)return paths;pathKey=seed;
 const r=rng(seed),nd=()=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r());
 paths=CO.map(c=>({k:[],news:{},p:c.p*(.9+r()*.15),gap:0,dr:0}));
 for(let t=0;t<PRE+DAYS+1;t++){const day=t-PRE,mk=nd()*.007;
  paths.forEach((q,i)=>{const c=CO[i];if(t%25===0)q.dr=nd()*c.v*.13;
   let o=q.p*(1+q.gap+nd()*c.v*.25);if(day===DIVDAY+1)o-=c.d;q.gap=0;o=Math.max(50,Math.round(o));
   let p=o,h=o,l=o;const N=10,tr=(c.m+q.dr+mk*c.b)/N,sd=c.v/Math.sqrt(N);for(let j=0;j<N;j++){p*=1+tr+nd()*sd;h=Math.max(h,p);l=Math.min(l,p)}
   p=Math.max(50,Math.round(p));q.k.push({o,c:p,h:Math.max(Math.round(h),o,p),l:Math.max(45,Math.min(Math.round(l),o,p))});q.p=p;
   if(day>=0&&day<DAYS&&r()<.055){const e=NEWS[r()*NEWS.length|0],odd=r()<.18;q.gap=e[1]*(odd?-.5:.4+r()*1.1);q.news[day]=e[0]}})}
 return paths}
const px=(g,i)=>market(g.seed)[i].k[PRE+g.day].c;
const total=g=>g.cash+g.hold.reduce((a,h,i)=>a+h*px(g,i),0);
const bench=g=>CO.reduce((a,c,i)=>{const k=market(g.seed)[i].k,n=CASH/3/k[PRE].c;return a+n*(k[PRE+g.day].c+(g.day>DIVDAY?c.d:0))},0);
function step(g){if(g.day>=DAYS)return false;const M=market(g.seed),was=[...g.hold];g.day++;const L=(i,t)=>g.log.unshift({d:g.day,i,t});
 const sell=(i,q,p,how)=>{q=Math.min(q,g.hold[i]);if(!q)return;const gain=(p-g.cost[i])*q;g.done.push([i,Math.round(gain),g.why[i]]);g.hold[i]-=q;g.cash+=p*q;if(!g.hold[i]){g.cost[i]=0;g.stops[i]=0}g.n++;g.mk.push([i,g.day,0,p]);L(i,`${how}${yen(p)}円で${q}株を売った（${sg(Math.round(gain))}円）`)};
 if(g.day===DIVDAY+1)CO.forEach((c,i)=>{if(was[i]&&c.d){g.cash+=was[i]*c.d;L(i,`配当 ${yen(was[i]*c.d)}円を受け取った`)}});
 // 前から持っている株の損切り
 g.stops.forEach((s,i)=>{const k=M[i].k[PRE+g.day];if(s&&was[i]&&k.l<=s)sell(i,g.hold[i],Math.min(k.o,s),'損切り：')});
 for(const o of g.orders){const k=M[o.i].k[PRE+g.day],buy=o.s==='buy';let p=null;
  if(o.t==='market')p=k.o;else if(buy&&k.l<=o.p)p=Math.min(k.o,o.p);else if(!buy&&k.h>=o.p)p=Math.max(k.o,o.p);
  if(p===null){L(o.i,`指値${yen(o.p)}円の${buy?'買い':'売り'}は、届かず不成立`);continue}
  if(buy){if(p*o.q>g.cash){L(o.i,`${yen(p)}円で買うには現金が足りず、取り消し`);continue}
   g.cost[o.i]=(g.cost[o.i]*g.hold[o.i]+p*o.q)/(g.hold[o.i]+o.q);g.hold[o.i]+=o.q;g.cash-=p*o.q;g.why[o.i]=o.w??4;if(o.x)g.stops[o.i]=o.x;g.n++;g.mk.push([o.i,g.day,1,p]);L(o.i,`${yen(p)}円で${o.q}株を買った`)}
  else sell(o.i,o.q,p,'')}
 g.orders=[];g.eq.push(Math.round(total(g)));return true}
