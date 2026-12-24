// 「本で読む」の全ページで使う。節の番号・目次・前後の章・図の描き直し
const BOOK=[['株は、会社の一部を持つこと','持ち分・時価総額・分割と増資'],['株価は、利益 × 期待で動く','EPS・PER・織り込みと驚き'],['注文は、板の上でぶつかって成立する','板・成行と指値・見えない費用'],['チャートは、結果の記録として読む','ろうそく足・移動平均・偶然'],['利益は、売上より大きく揺れる','損益計算書・固定費・分岐点'],['利益と現金は、別のもの','貸借対照表・現金の流れ・黒字倒産'],['割高かどうかは、逆算で考える','PER・PBR・ROE・成長の続きにくさ'],['儲けの返し方は、3つある','配当・自社株買い・優待'],['金利・円・景気が、業種ごとに違う風になる','金利・為替・景気の循環'],['分散は、「違う動き」を集めること','相関・銘柄の数・資産の割合'],['時間は、増やす力と手数料の両方を大きくする','複利・積立・費用'],['買う株数は、「失ってよい額」から決める','株数・期待値・心の癖'],['手元に残る額は、口座で変わる','税金・NISA・損益通算']];
const $=i=>document.getElementById(i),W=e=>Math.max(260,Math.floor(e.clientWidth));
// 縦の棒。a=[[名前,値,色,値の文字]]
const col=(w,h0,a,o={})=>{const m=o.max||Math.max(...a.map(x=>x[1])),b=(w-8)/a.length;return svg(w,h0,o.al,a.map(([n,v,c,t],i)=>{const hh=(h0-62)*v/m,x=4+i*b;return rc(x+b*.12,h0-34-hh,b*.76,hh,c,'rx="4"')+tx(x+b/2,h0-41-hh,t,{a:'middle',c:'dk'})+tx(x+b/2,h0-12,n,{a:'middle'})}).join('')+`<path d="M4 ${h0-34}H${w-4}" stroke="var(--ink)" stroke-width="1.5"/>`)};
const DRAW=[],draw=(id,f)=>DRAW.push([id,f]);
// つまみの付いた図。sl=[[名前,説明,最小,最大,刻み,初めの値,表し方]]
const play=(id,sl,f)=>{const e=$(id);e.innerHTML=`<div class="ctl">${sl.map(s=>`<label class="r" for="${id}-${s[0]}"><span>${s[1]}<output id="${id}-${s[0]}-o"></output></span><input type="range" id="${id}-${s[0]}" min="${s[2]}" max="${s[3]}" step="${s[4]}" value="${s[5]}"></label>`).join('')}</div><div id="${id}-d"></div>`;
 const go=()=>{const v={};for(const s of sl){v[s[0]]=+$(`${id}-${s[0]}`).value;$(`${id}-${s[0]}-o`).textContent=s[6](v[s[0]])}$(id+'-d').innerHTML=f(v,W($(id+'-d')))};sl.forEach(s=>$(`${id}-${s[0]}`).oninput=go);DRAW.push([null,go])};
document.addEventListener('DOMContentLoaded',()=>{
 const n=+document.body.dataset.n,art=document.querySelector('article'),H=[...art.querySelectorAll('section>h2')];
 const top=document.createElement('div');top.className='top';top.innerHTML=`<a href="../index.html">動かしてわかる株式投資</a><a href="index.html">本の目次</a>${n&&n<14?`<a href="../index.html#ch-${n}">第${n}章を動かして学ぶ</a>`:''}`;document.body.prepend(top);
 H.forEach((x,i)=>{x.parentNode.id='s'+(i+1);if(n)x.insertAdjacentHTML('afterbegin',`<i>${n===14?'付-':n+'-'}${i+1}</i>`)});
 const toc=document.querySelector('.toc');if(toc){toc.innerHTML=H.map((x,i)=>`<a href="#s${i+1}">${x.innerHTML.replace(/<i>(.*?)<\/i>/,'$1　')}</a>`).join('');
  const see=new IntersectionObserver(a=>a.forEach(e=>{if(e.isIntersecting)toc.querySelectorAll('a').forEach(l=>l.classList.toggle('on',l.hash==='#'+e.target.id))}),{rootMargin:'-20% 0px -70%'});H.forEach(x=>see.observe(x.parentNode))}
 document.querySelectorAll('.stack td').forEach(d=>d.dataset.l=d.closest('table').rows[0].cells[d.cellIndex].textContent||'項目');
 if(n){const nm=i=>i===14?'付録':'第'+i+'章',ti=i=>i===14?'計算式と確認表':BOOK[i-1][0],hr=i=>i===14?'appendix.html':String(i).padStart(2,'0')+'.html',p=document.createElement('nav');p.className='pager';p.setAttribute('aria-label','前後の章');p.innerHTML=[n>1?[n-1,'前']:0,n<14?[n+1,'次']:0].filter(Boolean).map(([i,k])=>`<a href="${hr(i)}"><small>${k}：${nm(i)}</small>${ti(i)}</a>`).join('');document.querySelector('.bk').after(p)}
 const f=document.createElement('footer');f.innerHTML='<p>学ぶための教材です。特定の株をすすめるものではありません。例に出す会社は、断りが無い限り架空です。</p>';document.body.append(f);
 const all=()=>DRAW.forEach(([id,f])=>id?$(id).innerHTML=f(W($(id))):f());all();let lw=art.clientWidth;const ro=new ResizeObserver(()=>{if(art.clientWidth!==lw){lw=art.clientWidth;all()}});ro.observe(art);document.fonts?.ready.then(all)});
