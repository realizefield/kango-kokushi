/* もっとくわしく：開く・閉じる、息をはく図、自分の言葉で答える */
(function(){
const $=(s,r)=>[...(r||document).querySelectorAll(s)];
// 中身は template に入れておき、gamba.js（赤シート、めたんの解説）が動いたあとに出す
$('.more>template').forEach(t=>t.replaceWith(t.content));
// めたんの声。声の台帳は voice/more.js
let say=null;const hush=()=>{if(window.VO)VO.stop();if(window.speechSynthesis)speechSynthesis.cancel();if(say){say.classList.remove('on');say=null}};
function talk(t,box){hush();say=box;if(box)box.classList.add('on');const end=()=>{if(box)box.classList.remove('on')},y=window.yomi?yomi(t):t;
  const tts=()=>{if(!window.speechSynthesis)return end();const u=new SpeechSynthesisUtterance(y);u.lang='ja-JP';u.pitch=1.15;u.onend=u.onerror=end;speechSynthesis.speak(u)};
  window.VO?VO.play(y,end,tts):tts()}
$('.mtn-v').forEach(b=>b.onclick=()=>{const x=b.closest('.mtn');x.classList.contains('on')?hush():talk(x.querySelector('p').textContent,x)});
$('.more-btn').forEach(b=>{const s=document.getElementById(b.getAttribute('aria-controls'));
  const set=o=>{if(!o)hush();s.hidden=!o;b.setAttribute('aria-expanded',o);b.querySelector('.more-s').textContent=o?'閉じる':'開く'};
  b.onclick=()=>set(s.hidden);
  $('.more-close',s).forEach(c=>c.onclick=()=>{set(false);b.scrollIntoView({block:'center'});b.focus({preventScroll:true})});
  if(window.GP)$('section',s).forEach(x=>GP.wrap(x))});
$('.more-q button').forEach(b=>b.onclick=()=>{const a=b.nextElementSibling;a.hidden=!a.hidden;b.textContent=a.hidden?'答えの例を見る':'答えの例をかくす'});
const SAY=window.KW_SAY={ok:['健康な肺です。肺胞の壁が、空気の道をまわりから引っぱっています。はくときも道が開いているので、空気がすっと出ます。',18],
  copd:['COPDの肺です。支えが弱いので、はくときに道がつぶれます。空気が出にくく、肺にたくさん残ります。',70],
  lip:['口をすぼめて、ゆっくりはきました。道の中に圧力がかかって、つぶれにくくなります。さっきより空気が出ています。',42]};
$('.br:not(.kt)').forEach(d=>{const v=d.querySelector('svg'),m=d.querySelector('.br-m'),f=d.querySelector('.br-f'),calm=matchMedia('(prefers-reduced-motion: reduce)').matches;let t=0;
  $('.bs button',d).forEach(b=>b.onclick=()=>{clearTimeout(t);$('.bs button',d).forEach(x=>x.setAttribute('aria-pressed',x===b));
    const k=b.dataset.k;v.setAttribute('class','in '+k);f.style.width='100%';m.textContent='息を吸いました。これから、はきます。';
    t=setTimeout(()=>{v.setAttribute('class','out '+k);f.style.width=SAY[k][1]+'%';m.textContent=SAY[k][0];const w=d.querySelector('.br-v');w.hidden=false;w.onclick=()=>talk(SAY[k][0],d);talk(SAY[k][0],d)},calm?0:1100)})});
/* さわる図。絵は mov-kit.js の部品 */
$('.kt').forEach(d=>{const F=d.querySelector('.kt-f'),B=$('.bs button',d),m=d.querySelector('.br-m'),w=d.querySelector('.br-v'),calm=matchMedia('(prefers-reduced-motion: reduce)').matches;let run=0;
  const draw=(b,t,s)=>{const o=JSON.parse(b.dataset.o);F.innerHTML='<svg viewBox="0 0 480 340" role="img" aria-label="'+(o.cap||'')+'">'+MOV_DRAW[b.dataset.sc](t,s,o)+'</svg>'};
  draw(B[0],0,1);
  B.forEach(b=>b.onclick=()=>{const me=++run,t0=performance.now();let last=0;B.forEach(x=>x.setAttribute('aria-pressed',x===b));const y=b.dataset.say;m.textContent=y;w.hidden=false;w.onclick=()=>talk(y,d);talk(y,d);
    if(calm)return draw(b,9,1);
    const f=n=>{if(me!==run||!d.isConnected)return;const t=(n-t0)/1000;if(n-last>30){last=n;draw(b,Math.max(0,t),Math.max(0,Math.min(1,(t-.3)/1.6)))}if(t<20&&F.offsetParent)requestAnimationFrame(f)};requestAnimationFrame(f)})});
})();
