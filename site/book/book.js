// 「本で読む」の全ページで使う。節の番号・目次・前後の章・図の描き直し
// 13章の外のページ。番号 -> [呼び名,題,ファイル,節の番号の頭]。並びは、13章・実践編・付録
const EXTRA={14:['付録','計算式と確認表','appendix.html','付'],15:['実践編1','本物の決算書を、1社分読み切る','practice-01.html','実1'],16:['実践編2','業種が変わると、見る数字が変わる','practice-02.html','実2'],17:['実践編3','自分の計算で、会社に値段を付ける','practice-03.html','実3'],18:['実践編4','金利と物価の発表から、値段を付け直す','practice-04.html','実4'],19:['実践編5','値段を示された時に、どう答えるか','practice-05.html','実5']};
const NAME=n=>EXTRA[n]?.[0]??`第${n}章`,TITLE=n=>EXTRA[n]?.[1]??BOOK[n-1][0],FILE=n=>EXTRA[n]?.[2]??RD.href(n),MARK=n=>EXTRA[n]?.[3]??n,ORDER=[...BOOK.map((_,i)=>i+1),15,16,17,18,19,14];
// 先に読むとよい章
const PRE={2:[1],3:[1],4:[3],5:[2],6:[5],7:[2,5],8:[6,7],9:[5,7],10:[9],11:[10],12:[3,10],13:[8,11],15:[5,6,7],16:[5,6,9],17:[6,7],18:[7,9],19:[1,7]};
// 余白に意味を出す用語。words.js にある名前だけを使う
const TERMS={1:'時価総額 増資 純利益 配当 EPS PER 決算短信',2:'EPS PER 決算',3:'成行注文 約定 出来高 信用取引 受渡日',4:'ろうそく足 移動平均線 出来高 損切り',5:'損益計算書 営業利益 固定費 変動費 営業利益率 純利益 決算短信',6:'貸借対照表 キャッシュフロー フリーキャッシュフロー 自己資本比率 減損 有価証券報告書 PER',7:'PER EPS BPS PBR ROE 自社株買い',8:'配当性向 配当利回り 減配 自社株買い 権利確定日 フリーキャッシュフロー ROE',9:'為替 営業利益 PER 有価証券報告書',10:'相関 投資信託 リバランス',11:'複利 投資信託 インデックス 信託報酬 日経平均 TOPIX',12:'期待値 信用取引',13:'NISA 特定口座 投資信託 元本',15:'決算短信 有価証券報告書 時価総額 PER PBR ROE 減損',16:'PER キャッシュフロー 自己資本比率 純利益 決算短信 営業利益 有価証券報告書 減損',17:'PER ROE 決算短信 有価証券報告書 営業利益 時価総額 フリーキャッシュフロー',18:'金利 有価証券報告書 決算',19:'TOB IPO PBR PER 特定口座'};
const $=i=>document.getElementById(i),W=e=>Math.max(260,Math.floor(e.clientWidth));
// 縦の棒。a=[[名前,値,色,値の文字]]
const col=(w,h0,a,o={})=>{const m=o.max||Math.max(...a.map(x=>x[1])),b=(w-8)/a.length;return svg(w,h0,o.al,a.map(([n,v,c,t],i)=>{const hh=(h0-62)*v/m,x=4+i*b;return rc(x+b*.12,h0-34-hh,b*.76,hh,c,'rx="4"')+tx(x+b/2,h0-41-hh,t,{a:'middle',c:'dk'})+tx(x+b/2,h0-12,n,{a:'middle'})}).join('')+`<path d="M4 ${h0-34}H${w-4}" stroke="var(--ink)" stroke-width="1.5"/>`)};
const DRAW=[],draw=(id,f)=>DRAW.push([id,f]);
// つまみの付いた図。sl=[[名前,説明,最小,最大,刻み,初めの値,表し方]]。図の置き場の id は、つまみの id（id-名前）と重ならない名前にする
const play=(id,sl,f)=>{const e=$(id);e.innerHTML=`<div class="ctl">${sl.map(s=>`<label class="r" for="${id}-${s[0]}"><span>${s[1]}<output id="${id}-${s[0]}-o"></output></span><input type="range" id="${id}-${s[0]}" min="${s[2]}" max="${s[3]}" step="${s[4]}" value="${s[5]}"></label>`).join('')}</div><div id="${id}-view"></div>`;
 const go=()=>{const v={};for(const s of sl){v[s[0]]=+$(`${id}-${s[0]}`).value;$(`${id}-${s[0]}-o`).textContent=s[6](v[s[0]])}$(id+'-view').innerHTML=f(v,W($(id+'-view')))};sl.forEach(s=>$(`${id}-${s[0]}`).oninput=go);DRAW.push([null,go])};
// 節の目次。広い画面は横に、狭い画面は上の帯に出す。最後まで読んだ節には印を付ける
const LINK=H=>H.map((x,i)=>`<a href="#s${i+1}">${x.innerHTML.replace(/<i>(.*?)<\/i>/,'$1　')}</a>`).join('');
const plain=(n,art,H)=>{document.querySelector('.toc').innerHTML=LINK(H);return()=>{}};
const guide=(n,art,H,ch)=>{const name=NAME(n),toc=document.querySelector('.toc'),bar=document.createElement('details');let cur=0;
 toc.innerHTML=`<p class="hd">${name}の目次</p>${ch?'<div class="pg"><i></i></div><p class="sm"></p>':''}${LINK(H)}`;
 bar.className='mb';bar.innerHTML=`<summary><span></span><em></em></summary><div>${LINK(H)}</div>`;document.querySelector('.top').after(bar);bar.onclick=e=>{if(e.target.closest('a'))bar.open=false};
 const paint=()=>{const d=ch?RD.get().r[n]?.d||[]:[];
  for(const box of[toc,bar])box.querySelectorAll('a').forEach((a,i)=>{a.classList.toggle('on',i===cur);a.classList.toggle('rd',d.includes(i+1));i===cur?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')});
  bar.querySelector('span').textContent=toc.querySelectorAll('a')[cur].textContent;bar.querySelector('em').textContent=`${cur+1} / ${H.length}`;
  if(ch){const p=d.length/H.length*100+'%';toc.querySelector('.pg i').style.width=p;bar.style.setProperty('--p',p);toc.querySelector('.sm').textContent=`${H.length}節のうち ${d.length}節を読了`;const s=$('state');if(s){s.hidden=!d.length;s.textContent=d.length>=H.length?'読了':'読んでいる途中'}}};
 const see=new IntersectionObserver(a=>{for(const e of a)if(e.isIntersecting){cur=+e.target.id.slice(1)-1;if(ch)RD.at(n,cur+1)}paint()},{rootMargin:'-20% 0px -70%'});
 // 節の終わりが1秒見えたら、読んだとみなす。目次で飛ばした節には付けない
 const wait={},end=new IntersectionObserver(a=>{for(const e of a){const i=+e.target.dataset.i;clearTimeout(wait[i]);if(e.isIntersecting)wait[i]=setTimeout(()=>{RD.read(n,i,H.length);paint()},1000)}},{rootMargin:'-100px 0px 0px'});
 H.forEach((x,i)=>{see.observe(x.parentNode);if(ch){const e=document.createElement('div');e.className='end';e.dataset.i=i+1;x.parentNode.append(e);end.observe(e)}});
 return paint};
// 扉に、読む目安（1分に550字）と、先に読む章を出す
const meta=(n,art)=>{const c=art.cloneNode(true);c.querySelectorAll('figure,aside,.ref').forEach(e=>e.remove());const m=Math.max(1,Math.round(c.textContent.replace(/\s/g,'').length/550));
 document.querySelector('.door .l').insertAdjacentHTML('afterend',`<div class="meta"><span class="d" id="state" hidden></span><span>読む目安 約${m}分</span>${PRE[n]?`<span>先に読む章：${PRE[n].map(k=>`<a href="${RD.href(k)}">第${k}章</a>`).join('・')}</span>`:''}</div>`)};
// 用語が初めて出る所に印を付け、意味を余白に出す。狭い画面では、押した時に段落の下へ出す
const notes=(n,art)=>{const I=Object.fromEntries(WORDS.map(w=>[w.n,w]));
 for(const t of TERMS[n].split(' ')){const w=I[t],longer=WORDS.map(x=>x.n).filter(x=>x!==t&&x.includes(t));
  const tw=document.createTreeWalker(art,NodeFilter.SHOW_TEXT,{acceptNode:x=>x.parentElement.closest('h2,h3,figure,aside,a,sup,button,details,.f,.ref')||!x.parentElement.closest('section')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
  for(let x;x=tw.nextNode();){const s=x.data;let k=-1;do k=s.indexOf(t,k+1);while(k>=0&&longer.some(l=>{const o=l.indexOf(t);return s.startsWith(l,k-o)}));if(k<0)continue;
   let blk=x.parentElement;while(blk.parentElement.tagName!=='SECTION')blk=blk.parentElement;
   const b=document.createElement('button'),r=x.splitText(k);r.splitText(t.length);b.className='w';b.type='button';b.setAttribute('aria-expanded','false');r.replaceWith(b);b.append(r);
   const e=document.createElement('aside'),f=FIG[t],c=WCH[t];e.className='m tm';e.innerHTML=`<b>${t}</b>${w.d}${f?bars(f[0].map(([k,v,u])=>[k,v,yen(v)+u]))+`<span>${f[1]}</span>`:`<span>例：${w.e}</span>`}${c&&c!==n?`<a href="${RD.href(c)}">第${c}章でも説明</a>`:''}`;blk.before(e);
   b.onclick=()=>{const on=e.classList.toggle('op');b.setAttribute('aria-expanded',on);if(on&&getComputedStyle(e).float==='none')blk.after(e)};break}}};
document.addEventListener('DOMContentLoaded',()=>{
 const n=+document.body.dataset.n,art=document.querySelector('article'),H=[...art.querySelectorAll('section>h2')];
 const top=document.createElement('div');top.className='top';top.innerHTML=`<a href="../index.html">動かしてわかる株式投資</a><a href="index.html">本の目次</a><a href="index.html#find">本の中を探す</a>${n&&n<14?`<a href="../index.html#ch-${n}">第${n}章を動かして学ぶ</a>`:''}`;document.body.prepend(top);
 H.forEach((x,i)=>{x.parentNode.id='s'+(i+1);if(n)x.insertAdjacentHTML('afterbegin',`<i>${MARK(n)}-${i+1}</i>`)});
 const ch=n>=1&&n<=13,nav=(n?guide:plain)(n,art,H,ch);
 if(TERMS[n]){meta(n,art);notes(n,art)}
 const paint=()=>{nav();const c=$('cont');if(c)c.innerHTML=RD.strip();document.querySelectorAll('.toclist li').forEach((l,i)=>l.classList.toggle('rd',RD.done(i+1)))};
 if(!n)document.querySelector('.door').insertAdjacentHTML('beforebegin','<div id="cont"></div>');
 paint();addEventListener('pageshow',e=>e.persisted&&paint());
 document.querySelectorAll('.stack td').forEach(d=>d.dataset.l=d.closest('table').rows[0].cells[d.cellIndex].textContent||'項目');
 if(n){const k=ORDER.indexOf(n),p=document.createElement('nav');p.className='pager';p.setAttribute('aria-label','前後の章');p.innerHTML=[[ORDER[k-1],'前'],[ORDER[k+1],'次']].filter(x=>x[0]).map(([i,t])=>`<a href="${FILE(i)}"><small>${t}：${NAME(i)}</small>${TITLE(i)}</a>`).join('');document.querySelector('.bk').after(p)}
 const f=document.createElement('footer');f.innerHTML='<p>学ぶための教材です。特定の株をすすめるものではありません。例に出す会社は、断りが無い限り架空です。</p>';document.body.append(f);
 const all=()=>DRAW.forEach(([id,f])=>id?$(id).innerHTML=f(W($(id))):f());all();let lw=art.clientWidth;const ro=new ResizeObserver(()=>{if(art.clientWidth!==lw){lw=art.clientWidth;all()}});ro.observe(art);document.fonts?.ready.then(all)});
