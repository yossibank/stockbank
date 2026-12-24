// 計算と図の部品。どの章からも使う。
const yen=n=>Math.round(n).toLocaleString('ja-JP'),
 sg=(n,d=0)=>(+n.toFixed(d)>0?'+':+n.toFixed(d)<0?'−':'±')+Math.abs(n).toLocaleString('ja-JP',{maximumFractionDigits:d}),
 cl=n=>n>1e-9?'up':n<-1e-9?'dn':'';
const F={yen:v=>yen(v)+'円',man:v=>yen(v)+'万円',pc:v=>v+'%',bai:v=>v+'倍',sh:v=>yen(v)+'株',yr:v=>v+'年',day:v=>v+'日',mo:v=>v+'か月',ko:v=>yen(v)+'個',sya:v=>v+'社',no:v=>v+'番'};
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const norm=r=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r());
// 部品
const nums=a=>`<dl class="nums">${a.map(([k,v,c,s])=>`<div><dt>${k}</dt><dd class="${c||''}">${v}</dd>${s?`<small>${s}</small>`:''}</div>`).join('')}</dl>`;
const bars=(a,mx)=>{mx=mx||Math.max(...a.map(x=>Math.abs(x[1])),1e-9);return `<div class="bars">${a.map(([k,v,t,c])=>`<div><span>${k}</span><i><b class="${c||''}" style="width:${Math.min(100,Math.abs(v)/mx*100)}%"></b></i><em>${t}</em></div>`).join('')}</div>`};
const pivot=(a,mx)=>`<div class="bars pv">${a.map(([k,v,t])=>`<div><span>${k}</span><i><b class="${v>=0?'up':'dn'}" style="width:${Math.min(50,Math.abs(v)/mx*50)}%;${v>=0?'left:50%':'right:50%'}"></b></i><em class="${cl(v)}">${t}</em></div>`).join('')}</div>`;
const say=t=>`<p class="say">${t}</p>`;
// 折れ線。ser=[{p:[..],c:'var(--ink)',n:'名前',w:2}], band=[lo[],hi[]]
function lines(w,h,ser,o={}){
 const all=ser.flatMap(s=>s.p).concat(o.band?o.band.flat():[],o.zero?[0]:[]);let lo=o.lo??Math.min(...all),hi=o.hi??Math.max(...all);if(hi-lo<1e-9)hi=lo+1;const pad=(hi-lo)*.06;if(o.lo==null)lo-=pad;if(o.hi==null)hi+=pad;
 const n=o.n||ser[0].p.length,L=54,R=10,T=14,B=26,X=i=>L+(w-L-R)*i/(n-1),Y=v=>T+(h-T-B)*(1-(v-lo)/(hi-lo)),f=o.f||yen;
 const step=(()=>{const r=(hi-lo)/4,m=10**Math.floor(Math.log10(r));return[1,2,2.5,5,10].map(x=>x*m).find(x=>x>=r)})();
 let g='';for(let t=Math.ceil(lo/step)*step;t<=hi;t+=step)g+=`<path class="gr${Math.abs(t)<1e-9?' z':''}" d="M${L},${Y(t)}H${w-R}"/><text x="${L-6}" y="${Y(t)+4}" text-anchor="end">${f(t)}</text>`;
 const d=p=>p.map((v,i)=>`${i?'L':'M'}${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join('');
 const b=o.band?`<path fill="var(--field)" d="${d(o.band[0])}${o.band[1].map((v,i)=>`L${X(i).toFixed(1)},${Y(v).toFixed(1)}`).reverse().join('')}Z"/>`:'';
 const xs=(o.x||[]).map(([i,t])=>`<text x="${X(i)}" y="${h-6}" text-anchor="${i===0?'start':i>=n-1?'end':'middle'}">${t}</text>`).join('');
 const leg=ser.filter(s=>s.n).map(s=>`<span><i style="background:${s.c}"></i>${s.n}</span>`).join('')+(o.bn?`<span><i class="bd"></i>${o.bn}</span>`:'');
 return `${leg?`<div class="leg">${leg}</div>`:''}<svg width="${w}" height="${h}" role="img" aria-label="${o.al||'グラフ'}">${b}${g}${ser.map(s=>`<path fill="none" stroke="${s.c}" stroke-width="${s.w||2}" stroke-linejoin="round" ${s.o?`opacity="${s.o}"`:''} d="${d(s.p)}"/>`).join('')}${o.ex?o.ex(X,Y):''}${xs}</svg>`}
// 利益が10年g で伸び、その後は横ばいとし、r で割り引いた時のPER
const fairPER=(g,r)=>{let s=0;const q=(1+g)/(1+r);for(let t=1;t<=10;t++)s+=q**t;return s+q**10/r};
const impliedG=(per,r)=>{let a=-.5,b=1;for(let i=0;i<60;i++){const m=(a+b)/2;fairPER(m,r)<per?a=m:b=m}return(a+b)/2};
const sizing=(cap,pct,buy,stop)=>{const d=buy-stop,mx=cap*pct/100;if(d<=0)return{d,mx,q:0,raw:0};const raw=mx/d,q=Math.floor(Math.min(raw,cap/buy)/100)*100;return{d,mx,raw,q,one:Math.floor(Math.min(raw,cap/buy))}};
// でたらめな値動き
const walk=(seed,n,v=.014)=>{const r=rng(seed*7919+13),k=[];let p=1000;for(let i=0;i<n;i++){const o=p;let h=p,l=p;for(let j=0;j<6;j++){p*=1+norm(r)*v/2.45;h=Math.max(h,p);l=Math.min(l,p)}k.push({o,c:p,h,l})}return k};
const ma=(k,n)=>k.map((_,i)=>i<n-1?null:k.slice(i-n+1,i+1).reduce((a,x)=>a+x.c,0)/n);
let crossMemo={};
const crossStat=(a,b)=>{const key=a+'-'+b;if(crossMemo[key])return crossMemo[key];let up=0,n=0;for(let s=1;s<=400;s++){const k=walk(s+500,160),A=ma(k,a),B=ma(k,b);for(let i=b;i<140;i++)if(A[i-1]!=null&&B[i-1]!=null&&A[i-1]<=B[i-1]&&A[i]>B[i]){n++;if(k[i+20].c>k[i].c)up++}}return crossMemo[key]={n,p:n?up/n*100:50}};
let fanMemo={};
const fan=(m,y,r,s,c)=>{const key=[m,y,r,s,c].join();if(fanMemo.k===key)return fanMemo.v;const R=rng(77),N=400,mu=Math.log(1+(r-c)/100)/12,sd=s/100/Math.sqrt(12),rows=Array.from({length:y+1},()=>[]);
 for(let i=0;i<N;i++){let a=0;rows[0].push(0);for(let t=1;t<=y*12;t++){a=(a+m)*Math.exp(mu-sd*sd/2+sd*norm(R));if(t%12===0)rows[t/12].push(a)}}
 rows.forEach(x=>x.sort((a,b)=>a-b));const v={lo:rows.map(x=>x[40]),md:rows.map(x=>(x[199]+x[200])/2),hi:rows.map(x=>x[359]),loss:rows[y].filter(x=>x<m*12*y).length/N*100};fanMemo={k:key,v};return v};
const fv=(m,y,r)=>{const q=(1+r/100)**(1/12);let a=0;for(let i=0;i<y*12;i++)a=(a+m)*q;return a};
const TAX=.20315;

const C1='var(--a)',C2='var(--b)',C3='var(--c)';
// SVG の部品
const tx=(x,y,s,o={})=>`<text x="${x}" y="${y}"${o.a?` text-anchor="${o.a}"`:''}${o.c?` class="${o.c}"`:''}${o.r?` transform="rotate(${o.r} ${x} ${y})"`:''}>${s}</text>`;
const rc=(x,y,w,h,f,o='')=>`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(0,w).toFixed(1)}" height="${Math.max(0,h).toFixed(1)}" fill="${f}" ${o}/>`;
const svg=(w,h,al,s)=>`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${al}">${s}</svg>`;
// 言葉のカードに付ける小さな絵（200×76）
const ic=s=>`<svg viewBox="0 0 200 76" aria-hidden="true">${s}</svg>`;
const icB=(a,hi=[],c=C1)=>{const m=Math.max(...a.map(Math.abs)),w=180/a.length,neg=a.some(x=>x<0),b=neg?42:72,k=(neg?36:66)/m;return ic(a.map((v,i)=>rc(10+i*w+3,v>=0?b-v*k:b,w-6,Math.abs(v)*k,[].concat(hi).includes(i)?c:'var(--ln)','rx="3"')).join('')+`<path d="M8 ${b}H192" stroke="var(--mu)" stroke-width="1.5"/>`)};
const icL=(a,b)=>{const f=(p,c,w)=>{const A=a.concat(b||[]),m=Math.max(...A),n=Math.min(...A);return `<path fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" d="${p.map((v,i)=>`${i?'L':'M'}${(10+180*i/(p.length-1)).toFixed(1)} ${(68-60*(v-n)/(m-n||1)).toFixed(1)}`).join('')}"/>`};return ic((b?f(b,C2,3):'')+f(a,C1,4))};
const icS=a=>{const t=a.reduce((s,x)=>s+x[0],0);let x=8;return ic(a.map(([v,c,n])=>{const w=184*v/t,r=rc(x,18,w-3,40,c||'var(--ln)','rx="4"')+(n&&w>n.length*13+4?tx(x+w/2-1,43,n,{a:'middle',c:c&&c!=='var(--ln)'?'wh':'dk'}):'');x+=w;return r}).join(''))};
// 文章の部品
const h=t=>`<h3>${t}</h3>`,p=t=>`<p>${t}</p>`,cap=t=>`<p class="cap">${t}</p>`;
const terms=a=>`<div class="cards">${a.map(([n,i,d,f])=>`<div>${i}<b>${n}</b><p>${d}</p>${f?`<em>${f}</em>`:''}</div>`).join('')}</div>`;
const tb=(hd,rows,c='')=>`<table class="stack ${c}"><thead><tr>${hd.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((x,i)=>`<td>${i?x:`<b>${x}</b>`}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const flow=a=>`<ol class="fl">${a.map(([t,d])=>`<li><b>${t}</b><span>${d}</span></li>`).join('')}</ol>`;
const mat=(ch,rh,cs)=>`<div class="mat"><div></div>${ch.map(x=>`<div class="h">${x}</div>`).join('')}${rh.map((r,i)=>`<div class="h">${r}</div>${[0,1].map(j=>{const[t,n,d,k]=cs[i*2+j];return `<div class="c ${k||'cm'}"><b>${t}</b>${n?`<strong>${n}</strong>`:''}<span>${d}</span></div>`}).join('')}`).join('')}</div>`;
const tree=(q,e)=>`<div class="tree">${q.map(([a,b])=>`<div class="tr"><div class="q">${a}</div><div class="y">はい</div><div class="r">${b}</div></div><div class="n">いいえ</div>`).join('')}<div class="r e">${e}</div></div>`;
const mis=a=>`<div class="mis">${a.map(([x,y])=>`<div><p class="x">${x}</p><p class="o">${y}</p></div>`).join('')}</div>`;
const no=i=>`<span class="no">${i}</span>`;
const phone=(nm,rows,pts)=>{let k=0;return `<div class="two"><div class="app"><small>${nm}（架空）</small><dl>${rows.map(([a,b,m,c])=>`<div><dt>${m?no(++k):''}${a}</dt><dd class="${c||''}">${b}</dd></div>`).join('')}</dl></div><ul class="pts">${pts.map(([a,b],i)=>`<li>${no(i+1)}<div><b>${a}</b>${b}</div></li>`).join('')}</ul></div>`};
const work=(q,rows,c)=>`<div class="work"><p class="q"><b>例題</b>${q}</p><ol>${rows.map(([a,b,r])=>`<li><span>${a}</span><i>${b}</i><b>${r}</b></li>`).join('')}</ol><p class="c">${c}</p></div>`;
const scale=(a,c)=>`<div class="sc">${a.map(([n,t,k])=>`<div class="${k}"><b>${n}</b><span>${t}</span></div>`).join('')}</div>${c?cap(c):''}`;
const note=(t,s,k='')=>`<aside class="nt ${k}"><b>${t}</b><p>${s}</p></aside>`;
// 折れ線を、置いた場所の幅で描く
const chart=(f,c)=>w=>{const g=f(w);return(typeof g==='function'?g(w):g)+(c?cap(c):'')};
const story=(pts,marks,al,hh=230)=>w=>{const n=pts.length,lo=Math.min(...pts),hi=Math.max(...pts),X=i=>12+(w-24)*i/(n-1),Y=v=>hh-34-(hh-92)*(v-lo)/(hi-lo);return svg(w,hh,al,marks.filter(m=>m.to!=null).map(m=>rc(X(m.at),40,X(m.to)-X(m.at),hh-66,m.f||'var(--s1l)')).join('')+`<path fill="none" stroke="${C1}" stroke-width="3.5" stroke-linejoin="round" d="${pts.map((v,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(v).toFixed(1)).join('')}"/>`+marks.map((m,i)=>m.to!=null?tx((X(m.at)+X(m.to))/2,hh-8,m.t,{a:'middle',c:'dk'}):`<circle cx="${X(m.at)}" cy="${Y(pts[m.at])}" r="6" fill="var(--bg)" stroke="${m.c||'var(--ink)'}" stroke-width="3"/>`+tx(Math.min(w-8,Math.max(8,X(m.at))),m.dy?Y(pts[m.at])+m.dy:Y(pts[m.at])-14,m.t,{a:X(m.at)<w*.2?'start':X(m.at)>w*.8?'end':'middle',c:'dk'})).join(''))};
const GROUPS=['株のしくみ','会社を読む','市場を読む','お金を守って増やす'];
const CH=[],chapter=c=>{c.n=CH.push(c)};
