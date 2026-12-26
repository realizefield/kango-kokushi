/* 言葉を押すと説明が出るポップ。ことばのデータは glos.js（window.GLOS）
   [種類(D病気/T重要語/A英語の略), 見出し, よみ・英語, 別名・カタカナ, 説明・日本語, 症状・意味, 治療や注意] */
(function(){
const G=window.GLOS||[],$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),KIND={D:'🏥 病気・状態',T:'🔑 重要語',A:'🔤 英語の略'};
const MAP=new Map();G.forEach((g,i)=>{[g[1],...(g[0]==='A'?[]:g[3]?g[3].split(','):[])].forEach(k=>{if(k&&!MAP.has(k))MAP.set(k,i)})});
const KEYS=[...MAP.keys()].sort((a,b)=>b.length-a.length);
const RE=new RegExp(KEYS.map(k=>/^[A-Za-z]/.test(k)?'(?<![A-Za-z0-9])'+esc(k)+'(?![A-Za-z])':/^[一-龥]{1,2}$/.test(k)?'(?<![一-龥])'+esc(k)+'(?![一-龥])':esc(k)).join('|'),'g');
window.GLOS_M=k=>{const i=MAP.get(k.replace(/[（(].*?[）)]/g,''));if(i==null)return '';const g=G[i];return g[0]==='A'?g[4]+'のことです。'+g[5]+'。':g[4]+'。'+(g[0]==='D'?g[5]+'。':'')};
function wrap(root,skip,all){
  const seen=new Set(),W=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),L=[];
  while(W.nextNode()){const n=W.currentNode;if(n.nodeValue.trim()&&!n.parentElement.closest('.gl,a,button,svg,script,style,h1,h2,.mt,.lab,.kq-badge'))L.push(n)}
  L.forEach(n=>{const t=n.nodeValue;let m,p=0,f=null;RE.lastIndex=0;
    while((m=RE.exec(t))){const i=MAP.get(m[0]);if(i===skip||(!all&&seen.has(i)))continue;seen.add(i);f=f||document.createDocumentFragment();
      f.append(t.slice(p,m.index));const s=document.createElement('span');s.className='gl';s.dataset.g=i;s.setAttribute('role','button');s.tabIndex=0;s.textContent=m[0];f.append(s);p=m.index+m[0].length}
    if(f){f.append(t.slice(p));n.replaceWith(f)}})}
// 画面
const ov=document.createElement('div');ov.className='gp';ov.innerHTML='<div class="gp-in" role="dialog" aria-modal="true" aria-label="ことばの説明"></div>';document.body.appendChild(ov);
const box=ov.firstChild;let hist=[],from=null;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const btn=(x,c,f)=>{const b=el('button',c,x);b.type='button';b.onclick=f;return b};
function hush(){if(window.VO)VO.stop();if(window.speechSynthesis)speechSynthesis.cancel()}
function talk(t,lang){hush();const y=lang?t:(window.yomi?yomi(t):t);!lang&&window.VO?VO.play(y,null,()=>tts(y)):tts(y,lang)}
function tts(t,lang){if(!window.speechSynthesis)return;const u=new SpeechSynthesisUtterance(t);u.lang=lang||'ja-JP';u.rate=lang?.85:.95;if(!lang)u.pitch=1.15;speechSynthesis.speak(u)}
function show(i){
  const g=G[i],[k,name,a,b,c,d,e]=g;box.innerHTML='';box.scrollTop=0;
  const top=el('div','gp-top');top.append(el('span','gp-kind '+k,KIND[k]));if(hist.length)top.append(btn('◀ もどる','gp-b',()=>{show(hist.pop())}));top.append(btn('✕ とじる','gp-b gp-x',close));box.append(top);
  if(k!=='A')box.append(el('div','gp-yomi',a));box.append(el('h3','',name));
  const row=(h,t)=>{if(!t)return;const r=el('div','gp-row');r.append(el('b','',h));const p=el('p','',t+(/[。）]$/.test(t)?'':'。'));r.append(p);box.append(r);wrap(r,i)};
  if(k==='A'){const r=el('div','gp-en');r.append(el('b','',a),el('span','',b));r.append(btn('🔊 英語を聞く','gp-b',()=>talk(a,'en-US')));box.append(r,el('div','gp-ja',c));row('どんなもの',d);}
  else if(k==='D'){if(b)box.append(el('div','gp-alt','ほかの呼び名：'+b.replace(/,/g,'、')));row('どんな病気',c);row('症状・サイン',d);row('大切なこと',e)}
  else{if(b)box.append(el('div','gp-alt','ほかの呼び名：'+b.replace(/,/g,'、')));row('意味',c)}
  const say=k==='A'?`${c}。${d}。`:k==='D'?`${a}。${c}。症状は、${d}。${e?e+'。':''}`:`${a}。${c}。`;
  box.append(btn('🎀 めたんの声で聞く','gp-b gp-say',()=>talk(say)));box.dataset.i=i}
function open(i,src){from=src;hist=[];show(i);ov.classList.add('on');box.querySelector('.gp-x').focus({preventScroll:true})}
function close(){ov.classList.remove('on');hush();if(from)from.focus({preventScroll:true});from=null}
ov.addEventListener('click',e=>{if(e.target===ov)close()});
function hit(e){const s=e.target.closest&&e.target.closest('.gl');if(!s)return;
  if(ov.contains(s)){e.stopPropagation();hist.push(+box.dataset.i);show(+s.dataset.g);return}
  const r=s.closest('.gm-rs'),sheet=document.body.classList.contains('gm-sheet');
  if(r&&(r.closest('.kp-box')||sheet)&&!r.classList.contains('open')&&getComputedStyle(r).color==='rgba(0, 0, 0, 0)')return; // 赤シートでかくれている間は、先に答えを見せる
  e.stopPropagation();e.preventDefault();open(+s.dataset.g,s)}
document.addEventListener('click',hit,true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&ov.classList.contains('on')){close();return}if((e.key==='Enter'||e.key===' ')&&e.target.classList&&e.target.classList.contains('gl'))hit(e)},true);
// 本文に印をつける（同じまとまりの中では、はじめの1回だけ）
$('.exp-text,.kp-box ul,.unit-body>.flow,.msample').forEach(x=>wrap(x));
window.GP={open,wrap,G,KIND};
})();
