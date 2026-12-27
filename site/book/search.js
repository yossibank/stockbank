// 本の中の検索。目次のページだけで使う。最初に探す時に本の全ページを読み、節ごとに分けて探す
const FD=(()=>{
 const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
 // 全角と半角、大文字と小文字をそろえる。元の文に印を付けるので、文字の数は変えない
 const fold=s=>[...s].map(c=>{const x=c.normalize('NFKC').toLowerCase();return x.length===c.length?x:c}).join('');
 // 1つの章を節に分ける。出典と、演習の解答は探さない
 const cut=(n,h)=>{const D=new DOMParser().parseFromString(h,'text/html');D.querySelectorAll('.ref,sup,.ex details,script').forEach(e=>e.remove());
  D.querySelectorAll('p,li,h2,h3,td,th,figcaption,small').forEach(e=>{e.prepend('\n');e.append('\n')});D.querySelectorAll(':is(li,td,div)>b:first-child').forEach(e=>e.append(' '));
  return[...D.querySelectorAll('article section>h2')].map((x,i)=>{const t=x.textContent.trim();const s=x.parentNode;x.remove();const l=s.textContent.split('\n').map(y=>y.replace(/\s+/g,' ').trim()).filter(Boolean);return{n,i:i+1,t,ft:fold(t),l,fl:l.map(fold)}}).filter(s=>s.l.length)};
 let book=null;
 const load=()=>book??=Promise.all(ORDER.map(async n=>{const r=await fetch(FILE(n));if(!r.ok)throw Error(FILE(n));return cut(n,await r.text())})).then(a=>a.flat()).catch(e=>{book=null;throw e});
 const words=q=>[...new Set(fold(q).split(/\s+/).filter(Boolean))];
 // 全部の言葉がある節だけを残す。題に全部ある節を先に、残りは本の順に並べる
 const hit=(b,w)=>{const r=b.filter(s=>w.every(x=>s.ft.includes(x)||s.fl.some(l=>l.includes(x)))),top=s=>w.every(x=>s.ft.includes(x));return[...r.filter(top),...r.filter(s=>!top(s))]};
 const mark=(s,w)=>{const re=new RegExp(w.map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).sort((a,b)=>b.length-a.length).join('|'),'g'),f=fold(s);let o='',k=0;for(const m of f.matchAll(re)){o+=esc(s.slice(k,m.index))+`<mark>${esc(s.slice(m.index,m.index+m[0].length))}</mark>`;k=m.index+m[0].length}return o+esc(s.slice(k))};
 // 言葉が一番多く入っている段落から、前後を切り出す
 const part=(s,w)=>{const c=s.fl.map(l=>w.filter(x=>l.includes(x)).length),k=c.indexOf(Math.max(...c)),l=s.l[k]||'',p=Math.min(...w.map(x=>s.fl[k]?.indexOf(x)??-1).filter(x=>x>=0)),a=Number.isFinite(p)?Math.max(0,p-24):0;return(a?'…':'')+mark(l.slice(a,a+90),w)+(l.length>a+90?'…':'')};
 const row=(s,w)=>`<li><a href="${FILE(s.n)}#s${s.i}"><small>${NAME(s.n)}　${TITLE(s.n)}</small><b><i>${MARK(s.n)}-${s.i}</i>${mark(s.t,w)}</b><span>${part(s,w)}</span></a></li>`;
 const MAX=20;
 const go=async all=>{const e=$('fq'),q=e.value,w=words(q),say=$('fn'),out=$('fl');try{history.replaceState(null,'',w.length?'?q='+encodeURIComponent(q.trim()):location.pathname)}catch{}
  if(!w.length){say.textContent='';out.innerHTML='';return}
  let b;if(!book)say.textContent='本を読み込んでいます。';
  try{b=await load()}catch{if(e.value===q){say.textContent='本を読み込めませんでした。通信を確かめて、もう一度入力してください。';out.innerHTML=''}return}
  if(e.value!==q)return;
  const r=hit(b,w),v=all===true?r:r.slice(0,MAX);
  if(!r.length){say.innerHTML='見つかりませんでした。短い言葉で試すか、<a href="../index.html#words">用語集</a>をひらがなで探してください。';out.innerHTML='';return}
  say.textContent=`${r.length}の節で見つかりました。`;out.innerHTML=`<ol>${v.map(s=>row(s,w)).join('')}</ol>${r.length>v.length?`<button type="button" id="fm">残りの${r.length-v.length}節も出す</button>`:''}`;
  const m=$('fm');if(m)m.onclick=async()=>{await go(true);out.querySelectorAll('a')[MAX]?.focus()}};
 let t;document.addEventListener('DOMContentLoaded',()=>{const e=$('fq');e.oninput=()=>{clearTimeout(t);t=setTimeout(go,150)};e.form.onsubmit=x=>{x.preventDefault();clearTimeout(t);go()};
  const q=new URLSearchParams(location.search).get('q');if(q)e.value=q;if(e.value)go();if(location.hash==='#find')e.focus()});
 return{load,go}})();
