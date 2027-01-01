(function(){
const G=window.GMB||{}, $=(s,r=document)=>[...r.querySelectorAll(s)];
const QUIZ='.mini-section,.q4,.minitest,.minitest-block,.q-block,.mchips,.word-bank-inline,.gm-head,.gm-bar';
const AREA='.read-box,.point-box,.exp-text,.pt-box,.eq-box,.amber-box,.info-box,.memo-box,.warn-box,.unit-body table,.unit table.tbl';
const el=(t,a={},h='')=>{const e=document.createElement(t);for(const k in a)e.setAttribute(k,a[k]);e.innerHTML=h;return e};
const inQuiz=e=>!!e.closest(QUIZ);
function mark(e){e.classList.add('gm-rs');e.setAttribute('tabindex','0')}
/* 1 穴うめ用の語句 → 赤シート */
$('.kw-blank,.blank-q').forEach(k=>{if(inQuiz(k))return;const a=k.getAttribute('data-a')||'';
  if(!k.textContent.replace(/[\s　_＿（）()①-⑳]/g,''))k.textContent=a;
  k.classList.remove('kw-blank','blank-q');mark(k)});
const areas=$(AREA).filter(a=>!inQuiz(a));
/* 2 太字の大事な語句 → 赤シート */
const SKIP=/^(【.*】|.{0,2}(ポイント|重要|注意|参考|覚え).{0,3}|(例題|例|練習|問)\s*[0-9０-９]*)[：:!！]?$/;
areas.forEach(a=>$('b,strong,.kw',a).forEach(b=>{const t=b.textContent.trim();
  if(!t||t.length>45||SKIP.test(t)||/^【/.test(t)||b.closest('h1,h2,h3,h4,.gm-rs,th')||b.querySelector('img,table,.gm-rs'))return;mark(b)}));
/* 3 本文・まとめ・表の中の同じ語句も赤シート */
const inKp=e=>!!e.closest('.kp-box');
const terms=[...new Set($('.gm-rs').filter(e=>!inKp(e)&&e.textContent.trim()!=='あり').map(e=>e.textContent.replace(/[（(][ぁ-んー・\s]+[）)]/g,'').trim()))]
  .filter(t=>t.length>=2&&t.length<=14&&!/^[0-9０-９.,％%]+$/.test(t)&&!/^[0-9０-９]{1,2}[^0-9０-９]?$/.test(t));
function wrapNode(n,parts){const f=document.createDocumentFragment();parts.forEach(([s,hit])=>{if(!s)return;
  if(hit){const x=document.createElement('span');x.textContent=s;mark(x);f.appendChild(x)}else f.appendChild(document.createTextNode(s))});n.replaceWith(f)}
function textNodes(a){const w=document.createTreeWalker(a,NodeFilter.SHOW_TEXT),out=[];let n;while(n=w.nextNode()){
  if(n.nodeValue.trim()&&!n.parentElement.closest('.gm-rs,h1,h2,h3,h4,th,.label,button,svg,script,style,caption,.caption'))out.push(n)}return out}
/* 「語句……説明」の形のまとめは、語句の側を隠す */
$('.point-box li').forEach(li=>textNodes(li).forEach(n=>{const m=n.nodeValue.match(/^(\s*)([^…：:。、（(]{2,14})(……|…|：)/);
  if(m&&n===textNodes(li)[0])wrapNode(n,[[m[1]],[m[2],1],[n.nodeValue.slice(m[1].length+m[2].length)]])}));
if(terms.length){const re=new RegExp('('+terms.sort((a,b)=>b.length-a.length).map(t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')');
  areas.forEach(a=>textNodes(a).forEach(n=>{const p=n.nodeValue.split(re);if(p.length>1)wrapNode(n,p.map((s,i)=>[s,i%2]))}))}
/* 見出し・ボタン類 */
const head=el('header',{class:'gm-head'},'<div class="in"><h1></h1><p></p></div>');
head.querySelector('h1').textContent=G.title||document.title;head.querySelector('p').textContent=G.sub||'';
/* 目次：分野ごとの折りたたみ [絵文字, 分野名, はじめの番号, おわりの番号] */
const PARTS=[['🧍','人体のしくみ',1,8],['🤝','看護の基本',9,13],['👪','領域別の看護',14,19],['📊','統計・法律',20,21]];
const toc=el('nav',{class:'gm-units','aria-label':'単元の目次'}), NO=n=>n<21?String.fromCharCode(0x245f+n):'㉑';
PARTS.forEach(([ic,name,from,to])=>{const us=(G.units||[]).slice(from-1,to);if(!us.length)return;
  const now=us.find(u=>u[2]),d=el('details',now?{class:'now'}:{},`<summary><span class="ic">${ic}</span><span class="nm">${name}</span><span class="rg">${NO(from)}${to-from>1?'〜':''}${NO(to)}</span><span class="here"></span></summary><div class="gm-list"></div>`);
  if(now)d.querySelector('.here').textContent='いまここ：'+now[0];
  us.forEach(u=>{const a=el('a',{href:u[1]});a.textContent=u[0];if(u[2])a.setAttribute('aria-current','page');d.lastChild.appendChild(a)});
  toc.appendChild(d)});
document.body.prepend(head);head.after(toc);
const count=$('.gm-rs').length;
const bar=el('div',{class:'gm-bar'},'<div class="in"></div>'),box=bar.firstChild;
const list=el('div',{class:'gm-terms'});
if(count){
  document.body.classList.add('gm-sheet');
  const s=el('button',{type:'button','aria-pressed':'true'},'🟥 赤シート');box.appendChild(s);
  s.onclick=()=>{const on=document.body.classList.toggle('gm-sheet');s.setAttribute('aria-pressed',on);$('.gm-rs.open').forEach(e=>e.classList.remove('open'))};
  const t=el('button',{type:'button','aria-pressed':'false'},'📒 用語');box.appendChild(t);
  const seen=new Set();$('.gm-rs').filter(e=>!inKp(e)).forEach(e=>{const k=e.textContent.trim();if(seen.has(k)||k.length>14)return;seen.add(k);
    const b=el('button',{type:'button'});b.textContent=k;b.onclick=()=>{e.classList.add('open');e.scrollIntoView({behavior:'smooth',block:'center'})};list.appendChild(b)});
  t.onclick=()=>{t.setAttribute('aria-pressed',list.classList.toggle('on'));if(list.classList.contains('on'))list.scrollIntoView({block:'nearest'})};
}
(G.links||[]).forEach(l=>{const a=el('a',{href:l[1],class:'ext'});a.textContent=l[0];box.appendChild(a)});
toc.after(bar);bar.after(list);
document.addEventListener('click',e=>{const r=e.target.closest('.gm-rs');if(r)r.classList.toggle('open')});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.classList.contains('gm-rs'))e.target.classList.toggle('open')});
/* ===== 四国めたんの解説（ポップ解説） ===== */
const UNITEL=$('.unit,.unit-card'), CIRC=/[①-⑳]/;
const clean=t=>t.replace(/\s+/g,' ').trim();
const hash=t=>{let h=2166136261;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}return ('0000000'+(h>>>0).toString(16)).slice(-8)};
const units=t=>t.replace(/cm[²2]/g,'平方センチメートル').replace(/m[²2](?![0-9])/g,'平方メートル').replace(/cm[³3]/g,'立方センチメートル').replace(/(\d)\s*hPa/g,'$1ヘクトパスカル').replace(/(\d)\s*Pa/g,'$1パスカル').replace(/(\d)\s*N/g,'$1ニュートン').replace(/(\d)\s*kg/g,'$1キログラム').replace(/(\d)\s*cm/g,'$1センチメートル').replace(/(\d)\s*g/g,'$1グラム').replace(/℃/g,'度');
const say=t=>units(window.yomi?yomi(t):t).replace(/[▶★☆■◆●🔬📌⚠💡✅]|【|】/g,'').replace(/[（(][ぁ-んー・]+[）)]/g,'').replace(/……|…/g,'、').replace(/→/g,'、つぎに、').replace(/＝|=/g,' イコール ').replace(/÷/g,' わる ').replace(/×/g,' かける ').replace(/[「」『』]/g,' ').replace(/／|\//g,'、').trim();
function blocks(u){ // 解説する文のある場所（問題・表・図の説明は除く）
  return $('.read-box p,.read-box li,.exp-text p,.exp-text li,.exp-text h3,.read-box h4,.pt-box,.point-box li,.amber-box,.info-box,.memo-box,.warn-box,.eq-box',u)
    .filter(e=>!inQuiz(e)&&!e.closest('table')&&!(e.matches('p,li')&&e.closest('.pt-box,.eq-box,.amber-box,.info-box,.memo-box,.warn-box')))}
function lines(e){const c=e.cloneNode(true);$('br',c).forEach(b=>b.replaceWith('\n'));$('table,button,svg,script,style,.label',c).forEach(x=>x.remove());$('p,li,div,h3,h4',c).forEach(x=>x.append('\n'));
  return c.textContent.split('\n').flatMap(l=>l.split(/(?<=。)/)).map(clean).map(l=>l.replace(/^[・•\-]\s*/,'')).filter(l=>l.length>3&&!/^【[^】]*】$/.test(l)&&!CIRC.test(l))}
const allTerms=[...new Set($('.gm-rs').filter(e=>!inKp(e)).map(e=>clean(e.textContent)))].filter(t=>t.length>=2&&t.length<=14&&!/^[0-9０-９.,％%～〜]+$/.test(t));
const termsIn=t=>allTerms.filter(k=>!['全部','学校','病院','もとになる法律','3年','市町村の人','1割','市町村の人々','あり','わかる','出す','小さい','ふえ','動き','言葉','むずかしい','低く|黒く','白く','吸う','速く','低い','毎日','折れ','つまり','ぬけ','呼吸','管理者','自分','本人'].includes(k)&&t.includes(k)).filter((k,i,a)=>!a.some(o=>o!==k&&o.includes(k)));
const ALL=UNITEL.flatMap(u=>blocks(u).flatMap(lines));
const meaning=k=>{const gm=window.GLOS_M&&GLOS_M(k);if(gm)return gm;const d=ALL.find(l=>l.includes(k)&&/といい|といいます|という|とは|のこと|……/.test(l))||ALL.find(l=>l.includes(k))||'';return d.length>70?d.slice(0,68)+'…':d};
const uname=u=>clean((u.querySelector('.unit-header h2,.unit-title')||{textContent:''}).textContent.replace(/^\s*\d+/,''));
const jn=a=>a.map(k=>k.replace(/[（(].*?[）)]/g,'')).join('、');
function script(u){
  const name=uname(u),body=[],seen=new Set();
  if(/入試|チャレンジ|テスト|練習問題|確認問題|ドリル/.test(name))return null;
  blocks(u).forEach(e=>{const pt=e.matches('.pt-box,.point-box li,.eq-box');lines(e).forEach(t=>{if(seen.has(t))return;seen.add(t);body.push({t:e.matches('h3,h4')?`次は、「${t}」のお話です。`:t,label:pt?'ここが大事！':e.matches('h3,h4')?'次のお話':''})})});
  if(!body.length)return null;
  const keys=[...new Set(body.flatMap(x=>termsIn(x.t)))].slice(0,8);
  const open=[{t:`四国めたんです。今回のテーマは、「${name}」です。`,label:'はじまり',title:name}];
  if(keys.length)open.push({t:`まずは全体をながめましょう。大事な言葉は、${jn(keys.slice(0,6))}、です。`,label:'全体の地図',keys:keys.slice(0,6)});
  const end=[];
  if(keys.length)end.push({t:`まとめです。大事な言葉は、${jn(keys.slice(0,6))}、です。自分の言葉で説明できるか、赤シートで確かめてください。`,label:'まとめ',keys:keys.slice(0,6)});
  end.push({t:'よくがんばりました。次は、ミニテストに挑戦しましょう！',label:'おしまい',done:1});
  return {name,list:open.concat(body,end)}}
function pageScript(){
  const us=UNITEL.map(script).filter(Boolean);if(us.length<2)return null;
  const h=clean(document.querySelector('.gm-head h1').textContent.replace(/^[^第]*(?=第)/,''));
  const list=[{t:`四国めたんです。これから、「${h}」の全体を、ざっとご案内します。`,label:'はじまり',title:h},{t:`お話は、ぜんぶで${us.length}${us.length<10?'つ':'こ'}あります。`,label:'全体の地図',keys:us.map(x=>x.name)}];
  us.forEach((x,i)=>{const k=[...new Set(x.list.slice(1,-2).flatMap(y=>termsIn(y.t)))].slice(0,4);
    list.push({t:`${i+1}${i<9?"つめ":"番目"}は、「${x.name}」です。${k.length?`${jn(k)}、に注目しましょう。`:''}`,label:`その${i+1}`,title:x.name,keys:k,el:UNITEL.filter(script)[i]})});
  list.push({t:'全体がつかめたら、くわしいお話を聞いてみてください。',label:'おしまい',done:1});
  return {name:h+'　全体',list}}
const ov=el('div',{class:'mt',role:'dialog','aria-label':'四国めたんの解説'});document.body.appendChild(ov);
let cur=null,audio=null,timer=null;
const q=s=>ov.querySelector(s);
function stop(){clearTimeout(timer);if(audio){audio.onended=audio.onerror=null;audio.pause();audio=null}if(window.VO)VO.stop();if(window.speechSynthesis)speechSynthesis.cancel()}
function open(sc,unit){
  cur={sc,unit,i:0,play:true,shown:new Set()};
  ov.innerHTML=`<div class="mt-in"><div class="mt-top"><span class="mt-name">🎀 四国めたんの解説</span><button type="button" class="mt-x">✕ とじる</button></div><h4></h4><div class="mt-bar"><i></i></div><div class="mt-fig"></div><div class="mt-sub"></div><div class="mt-ctl"><button type="button" class="mt-p">⏮ もどる</button><button type="button" class="mt-play">⏸ 一時停止</button><button type="button" class="mt-n">つぎへ ⏭</button></div><div class="mt-pops"></div><p class="mt-credit">音声：VOICEVOX:四国めたん</p></div>`;
  q('h4').textContent=sc.name;figs(unit);
  q('.mt-x').onclick=()=>{stop();ov.classList.remove('on');cur=null};
  q('.mt-p').onclick=()=>go(cur.i-1);q('.mt-n').onclick=()=>go(cur.i+1);
  q('.mt-play').onclick=()=>{cur.play=!cur.play;q('.mt-play').textContent=cur.play?'⏸ 一時停止':'▶ 再生';if(cur.play)go(cur.i>=cur.sc.list.length-1?0:cur.i);else stop()};
  ov.classList.add('on');ov.scrollTop=0;go(0)}
function figs(u){const f=q('.mt-fig');f.innerHTML='';cur.scene=null;if(!u)return;if(window.GMB_SCENE)cur.scene=GMB_SCENE(f,uname(u));if(cur.scene)return;$('img,figure svg,.figure svg,.exp-img svg',u).filter(x=>!inQuiz(x)&&!x.closest('button,table')&&x.getClientRects().length&&(x.tagName!=='IMG'||x.naturalWidth)).forEach(x=>{const c=x.cloneNode(true);c.removeAttribute('style');f.appendChild(c)});f.scrollLeft=0}
function hl(node,t){const ks=termsIn(t);if(!ks.length){node.textContent=t;return}
  const re=new RegExp('('+ks.map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')');
  t.split(re).forEach((p,i)=>{if(i%2){const m=el('mark');m.textContent=p;node.appendChild(m)}else node.appendChild(document.createTextNode(p))})}
function pop(k,big){const d=el('div',{class:'mt-pop'});const b=el('b');b.textContent=k;d.appendChild(b);const m=big?'':meaning(k);if(m){const p=el('p');p.textContent=m;d.appendChild(p)}return d}
function burst(){['✨','🎉','⭐','💡','🌸'].forEach((c,i)=>{const s=el('span',{class:'mt-burst'},c);s.style.left=(15+i*17)+'%';s.style.animationDelay=(i*.06)+'s';ov.appendChild(s);setTimeout(()=>s.remove(),1400)})}
function go(i){
  stop();const L=cur.sc.list;i=Math.max(0,Math.min(i,L.length-1));cur.i=i;const s=L[i];
  q('.mt-bar i').style.width=((i+1)/L.length*100)+'%';
  if(s.el)figs(s.el);if(cur.scene)cur.scene.step(s.t);
  const sub=q('.mt-sub');sub.innerHTML='';
  if(s.label){const c=el('span',{class:'mt-chip'});c.textContent=s.label;sub.appendChild(c)}
  if(s.title){const t=el('div',{class:'mt-title'});t.textContent=s.title;sub.appendChild(t)}
  const p=el('div',{class:'mt-text'});hl(p,s.t);sub.appendChild(p);
  if(s.keys){const w=el('div',{class:'mt-keys'});s.keys.forEach((k,n)=>{const x=el('span');x.textContent=k;x.style.animationDelay=(n*.25)+'s';w.appendChild(x)});sub.appendChild(w)}
  else{const g=new Map();termsIn(s.t).forEach(k=>{if(cur.shown.has(k))return;cur.shown.add(k);const M=((window.GMB_SCENES||{})[cur.sc.name]||{}).mean||{},m=M[k]?M[k][1]:meaning(k);if(!g.has(m))g.set(m,[]);g.get(m).push([k,M[k]&&M[k][0]])});
    g.forEach((v,m)=>{const old=[...ov.querySelectorAll('.mt-pop')].find(d=>d.dataset.m===m),ks=v.map(x=>x[0]);if(old&&m){old.querySelector('b').textContent+='・'+ks.join('・');return}
      const d=pop(ks.join('・'),1);d.dataset.m=m;if(v[0][1]){const i=el('span',{class:'mt-ic'});i.textContent=v[0][1];d.prepend(i)}if(m){const p=el('p');p.textContent=m;d.appendChild(p)}q('.mt-pops').prepend(d)})}
  if(s.title||s.done)burst();
  if(cur.play)speak(s)}
function speak(s){
  const t=say(s.t),me=cur,i=me.i,next=()=>{if(cur===me&&me.play&&me.i===i){if(i<me.sc.list.length-1)go(i+1);else{me.play=false;q('.mt-play').textContent='▶ もう一度'}}};
  const wait=()=>{timer=setTimeout(next,Math.max(2500,t.length*190))};
  const tts=()=>{if(!window.speechSynthesis)return wait();const u=new SpeechSynthesisUtterance(t);u.lang='ja-JP';u.rate=.95;u.pitch=1.15;u.onend=()=>{timer=setTimeout(next,350)};u.onerror=wait;speechSynthesis.speak(u)};
  window.VO?VO.play(t,()=>{timer=setTimeout(next,250)},()=>{if(cur===me&&me.i===i&&me.play)tts()}):tts()}
function btn(label,cls,fn){const b=el('button',{type:'button',class:cls});b.textContent=label;b.onclick=fn;return b}
UNITEL.forEach(u=>{const sc=script(u);if(!sc)return;const head=u.querySelector('.unit-header,.unit-title');const b=btn('🎀 めたんの解説を聞く'+((window.GMB_SCENES||{})[sc.name]?'（動く図つき）':''),'mt-btn',()=>open(script(u),u));head?head.after(b):u.prepend(b)});
if(pageScript()){const b=btn('🎀 めたんと全体をつかむ','mt-btn mt-all',()=>open(pageScript(),UNITEL[0]));list.after(b)}
window.GMB_SAY=say;window.GMB_RAW=()=>[...UNITEL.map(script),pageScript()].flatMap((x,i)=>x?x.list.map(s=>[i<UNITEL.length?i+1:0,s.t]):[]);window.GMB_SCRIPT=()=>{const out={};[...UNITEL.map(script),pageScript()].filter(Boolean).forEach(x=>x.list.forEach(s=>{const t=say(s.t);out['m_'+hash(t)+'.mp3']=t}));return out};
})();
