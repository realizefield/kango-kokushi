/* 動く解説：ボタンを押すと、四国めたんの声と絵が最後まで自動で進む。
   絵と台本は mov-名前.js（window.MOV）、声は mov/名前.js（window.MOVA）。原稿では「@mov 名前|題|ひとこと」と書く */
(function(){
const btns=document.querySelectorAll('.mov-btn');if(!btns.length)return;
const load=f=>new Promise((ok,ng)=>{const s=document.createElement('script');s.src=f;s.onload=ok;s.onerror=()=>{s.remove();ng()};document.head.appendChild(s)});
const SIL='data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQIAAACAgA==';
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,A=new Audio();
const ov=document.createElement('div');ov.className='mov';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','動く解説');
ov.innerHTML='<div class="mov-in"><div class="mov-top"><b></b><button type="button" data-v="close">✕ とじる</button></div><div class="mov-bar"><i></i></div><div class="mov-fig"></div><p class="mov-sub"></p><div class="mov-sum"></div><div class="mov-ctl"><button type="button" data-v="prev">⏮ 前</button><button type="button" data-v="play" class="main"></button><button type="button" data-v="next">次 ⏭</button><button type="button" data-v="rate"></button></div><p class="mov-cr">音声：VOICEVOX:四国めたん</p></div>';
document.body.appendChild(ov);
const q=s=>ov.querySelector(s);
let M=null,voice=null,i=0,at=0,on=false,rate=1,timer=0,run=0,from=null,waiting=false,quiet=false;
const plain=t=>t.replace(/\[\[(.+?)\]\]/g,'$1'),end=()=>i>=M.lines.length;
function paint(){const x=M.lines[i],t=calm?99:at;q('.mov-fig').innerHTML='<svg viewBox="0 0 480 340" role="img" aria-label="'+(x.o.cap||'')+'">'+MOV_DRAW[x.sc](t,MOV_AN.prog(x.k,t),x.o)+'</svg>'}
function render(){
  const e=end();ov.classList.toggle('end',e);q('.mov-bar i').style.width=i/M.lines.length*100+'%';
  q('[data-v=play]').textContent=e?'▶ もう一度見る':on?'⏸ 止める':'▶ 再生';
  q('[data-v=rate]').textContent='速さ：'+(rate===1?'ふつう':rate<1?'ゆっくり':'はやい');
  if(e)return;
  q('.mov-sub').innerHTML=M.lines[i].t.replace(/\[\[(.+?)\]\]/g,'<b>$1</b>');paint()}
function stop(){run++;on=false;waiting=false;clearTimeout(timer);A.onended=A.onerror=A.onplaying=null;A.pause()}
function line(){
  const me=++run;clearTimeout(timer);if(end()){on=false;render();return}
  at=0;render();const x=M.lines[i],next=()=>{if(me===run)timer=setTimeout(()=>{if(me===run){i++;line()}},x.hold||350)};
  // 音が出ないときは、字と絵だけで進む
  let bad=false;const mute=()=>{if(bad||me!==run)return;bad=true;waiting=false;quiet=true;timer=setTimeout(next,Math.max(1500,plain(x.t).length*150/rate))};
  quiet=false;if(!voice)return mute();
  waiting=true;A.onplaying=()=>{if(me===run)waiting=false};A.onended=next;A.onerror=mute;
  A.src=/^blob:/.test(voice[i])?voice[i]:'data:audio/mpeg;base64,'+voice[i];A.defaultPlaybackRate=A.playbackRate=rate;const p=A.play();if(p&&p.catch)p.catch(mute)}
function play(){if(end())i=0;on=true;line()}
function go(d){const was=on;stop();i=Math.max(0,Math.min(M.lines.length-1,i+d));at=0;if(was)play();else render()}
let last=0;function tick(now){if(!ov.classList.contains('on'))return;requestAnimationFrame(tick);const dt=(now-last)/1000;if(dt<.03)return;last=now;
  if(!M||!on||end()||calm||waiting)return;at=!quiet&&!A.paused&&!A.ended?Math.max(at,A.currentTime):at+Math.min(dt,.2)*rate;paint()}
function close(){stop();if(M&&M.vk&&voice)voice.forEach(u=>URL.revokeObjectURL(u));M=null;ov.classList.remove('on');document.body.style.overflow='';if(from)from.focus()}
async function open(b){
  from=b;const name=b.dataset.mov;if(window.VO)VO.stop();if(window.speechSynthesis)speechSynthesis.cancel();
  A.src=SIL;const p=A.play();if(p&&p.catch)p.catch(()=>{}); // スマホでは、押したときに音の準備をする
  b.disabled=true;
  try{if(!window.MOV||!MOV[name])await load('mov-'+name+'.js')}catch(e){b.disabled=false;b.querySelector('small').textContent='読みこめませんでした。もう一度押してください';return}
  // vk のある解説は、声を voice/ から取る（もっとくわしく）
  const vk=MOV[name].vk;voice=null;
  if(vk)try{voice=await Promise.all(vk.map(VO.src))}catch(e){}
  else{try{if(!window.MOVA||!MOVA[name])await load('mov/'+name+'.js')}catch(e){}voice=window.MOVA&&MOVA[name]}
  b.disabled=false;M=MOV[name];i=0;q('.mov-top b').textContent=M.title;
  q('.mov-sum').innerHTML='<h3>📋 まとめ</h3><table>'+M.sum.map(r=>'<tr><th>'+r[0]+'</th><td>'+r[1]+'</td></tr>').join('')+'</table>';
  ov.classList.add('on');document.body.style.overflow='hidden';ov.scrollTop=0;play();q('[data-v=play]').focus();last=performance.now();requestAnimationFrame(tick)}
btns.forEach(b=>b.addEventListener('click',()=>open(b)));
ov.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(!b)return;const v=b.dataset.v;
  if(v==='close')close();else if(v==='prev')go(-1);else if(v==='next')go(1);
  else if(v==='play'){if(on){stop();render()}else play()}
  else{rate=rate===1?1.25:rate>1?.8:1;A.defaultPlaybackRate=A.playbackRate=rate;render()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&M)close()});
})();
