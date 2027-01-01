/* 四国めたんの声（VOICEVOX:四国めたん）。voice/ の音声を、必要な分だけ読みこんで鳴らす。
   音声がない文は、fallback（端末の読み上げ）に回す */
(function(){
const IDX=window.VOX||{},B={},wait={};let A=null,url=null,n=0;
const hash=t=>{let h=2166136261;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}return ('0000000'+(h>>>0).toString(16)).slice(-8)};
const clean=t=>t.replace(/。+/g,'。');
window.VOXB=(name,o)=>{B[name]=o};
// ホームページでは voice/名前.mp3 を1つ読み、文ごとに切り分ける（base64より小さい）。パソコンに置いたファイルでは voice/名前.js を使う
const raw=name=>fetch('voice/'+name+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>{const o={};let p=0;Object.keys(IDX).filter(h=>IDX[h]===name).forEach(h=>{const n=VOXN[h];o[h]=new Uint8Array(b,p,n);p+=n});if(p!==b.byteLength)throw 0;B[name]=o});
const load=name=>wait[name]||(wait[name]=(window.VOXN&&location.protocol!=='file:'?raw(name).catch(()=>byjs(name)):byjs(name)).catch(e=>{delete wait[name];throw e}));
const byjs=name=>(new Promise((ok,ng)=>{const s=document.createElement('script');s.src='voice/'+name+'.js';s.onload=()=>B[name]?ok():ng();s.onerror=()=>ng();document.head.appendChild(s)}));
const el=()=>A||(A=new Audio());
// スマホでは、最初に押したときに音を出す準備をしておく
const SIL='UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQIAAACAgA==';
const blob=(b,type)=>{if(typeof b!=='string')return URL.createObjectURL(new Blob([b],{type}));const x=atob(b),u=new Uint8Array(x.length);for(let i=0;i<x.length;i++)u[i]=x.charCodeAt(i);return URL.createObjectURL(new Blob([u],{type}))};
let ready=false;const unlock=()=>{if(ready)return;ready=true;const a=el();if(!a.src){a.src=blob(SIL,'audio/wav');const p=a.play();if(p&&p.catch)p.catch(()=>{ready=false})}};
document.addEventListener('click',unlock,true);
function stop(){n++;if(A){A.onended=A.onerror=null;A.pause()}}
function play(t,end,fallback){stop();const me=n,h=hash(clean(t)),name=IDX[h],fb=()=>{if(me===n&&fallback)fallback()};
  if(!name)return fb();
  load(name).then(()=>{if(me!==n)return;const a=el(),old=url;url=blob(B[name][h],'audio/mpeg');a.src=url;if(old)URL.revokeObjectURL(old);
    let done=false;const bad=()=>{if(!done&&me===n){done=true;a.onerror=null;fb()}};a.onended=()=>{if(me===n&&!done){done=true;if(end)end()}};a.onerror=bad;const p=a.play();if(p&&p.catch)p.catch(bad)},fb)}
window.VO={play,stop,has:t=>!!IDX[hash(clean(t))],load,hash,clean,src:h=>IDX[h]?load(IDX[h]).then(()=>blob(B[IDX[h]][h],'audio/mpeg')):Promise.reject()};
})();
