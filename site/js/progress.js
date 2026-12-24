// 本の章の名前と、読んだ節の記録。教材のトップと、本の全ページで使う
const BOOK=[['株は、会社の一部を持つこと','持ち分・時価総額・分割と増資'],['株価は、利益 × 期待で動く','EPS・PER・織り込みと驚き'],['注文は、板の上でぶつかって成立する','板・成行と指値・見えない費用'],['チャートは、結果の記録として読む','ろうそく足・移動平均・偶然'],['利益は、売上より大きく揺れる','損益計算書・固定費・分岐点'],['利益と現金は、別のもの','貸借対照表・現金の流れ・黒字倒産'],['割高かどうかは、逆算で考える','PER・PBR・ROE・成長の続きにくさ'],['儲けの返し方は、3つある','配当・自社株買い・優待'],['金利・円・景気が、業種ごとに違う風になる','金利・為替・景気の循環'],['分散は、「違う動き」を集めること','相関・銘柄の数・資産の割合'],['時間は、増やす力と手数料の両方を大きくする','複利・積立・費用'],['買う株数は、「失ってよい額」から決める','株数・期待値・心の癖'],['手元に残る額は、口座で変わる','税金・NISA・損益通算']];
const RD=(()=>{
 // r={章:{d:[読んだ節],t:節の数}}、at=[章,節]（最後に開いていた所）
 const KEY='kabu-book',get=()=>{let o;try{o=JSON.parse(localStorage.getItem(KEY))}catch{}const r={};for(const[k,x]of Object.entries(o?.r||{}))if(BOOK[k-1]&&Array.isArray(x?.d)&&x.t>0)r[k]=x;const a=o?.at;return{r,at:Array.isArray(a)&&BOOK[a[0]-1]&&a[1]>0?[+a[0],+a[1]]:null}};
 const put=o=>{try{localStorage.setItem(KEY,JSON.stringify(o))}catch{}};
 const done=(n,o=get())=>!!o.r[n]&&o.r[n].d.length>=o.r[n].t;
 const read=(n,i,t)=>{const o=get(),d=(o.r[n]?.d||[]).filter(x=>x<=t);if(!d.includes(i))d.push(i);o.r[n]={d,t};put(o)};
 const at=(n,i)=>{const o=get();o.at=[n,i];put(o)};
 const href=n=>String(n).padStart(2,'0')+'.html';
 // 「続きから読む」の帯。まだ何も読んでいなければ空
 const strip=(base='')=>{const o=get(),N=BOOK.map((_,i)=>i+1),c=N.filter(n=>done(n,o)).length;if(!o.at&&!Object.keys(o.r).length)return'';
  let[n,i]=o.at||[1,1];if(done(n,o)){n=N.find(x=>x>n&&!done(x,o))||N.find(x=>!done(x,o));i=1}
  const go=n?`<a href="${base}${href(n)}${i>1?'#s'+i:''}">第${n}章「${BOOK[n-1][0]}」${i>1?`の <span class="nw">${n}-${i} から</span>`:''}</a>`:`全部の章を読み終えました。<a href="${base}appendix.html">付録の計算式と確認表へ</a>`;
  return`<div class="cont"><b>${n?'続きから読む':'本で読む'}</b><p>${go}</p><div class="c13"><span aria-hidden="true">${N.map(k=>`<i class="${done(k,o)?'y':o.r[k]?'h':''}">${done(k,o)?'✓':k}</i>`).join('')}</span><em>${c} / ${N.length}章を読了</em></div></div>`};
 return{get,done,read,at,href,strip}})();
