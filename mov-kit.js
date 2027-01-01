/* もっとくわしくの絵の部品。動く解説と、さわる図（.kt）の両方で使う。s=進み具合 t=秒 o=原稿のJSON */
window.MOV=window.MOV||{};window.MOV_DRAW=window.MOV_DRAW||{};
window.MOV_AN=(()=>{
  const INK="#24232b", RED="#c92b3b", BLUE="#2563a8", GREEN="#23794a", PURPLE="#6f4fb3", PINK="#b8326a", GRAY="#6b6875";
  const clamp=x=>Math.max(0,Math.min(1,x)), ease=x=>{x=clamp(x);return x*x*(3-2*x)}, mix=(a,b,k)=>a+(b-a)*k, n=x=>x.toFixed(1);
  const seg=(s,i)=>ease(s-i); /* 進み具合 s が i→i+1 のあいだに 0→1 */
  const prog=(k,t)=>{if(!k||!k.length)return 0;if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<k[i][0])return mix(k[i-1][1],k[i][1],(t-k[i-1][0])/(k[i][0]-k[i-1][0]));return k[k.length-1][1]};
  const bg=c=>`<rect width="480" height="340" fill="${c||"#fffaf2"}"/>`;
  const g=(o,x)=>o<=0?"":`<g opacity="${o.toFixed(2)}">${x}</g>`;
  const text=(x,y,s,o={})=>`<text x="${n(x)}" y="${n(y)}" text-anchor="${o.a||"middle"}" font-size="${o.s||20}" font-weight="900" fill="${o.c||INK}">${s}</text>`;
  const tw=(s,z)=>[...s].reduce((a,c)=>a+(/[ -~]/.test(c)?z*.66:z),0);
  const tag=(x,y,s,c=INK,z=19)=>{if(!s)return"";const w=tw(s,z)+22;return `<rect x="${n(x-w/2)}" y="${n(y-z*.95)}" width="${n(w)}" height="${n(z*1.6)}" rx="${n(z*.8)}" fill="#fff" stroke="${c}" stroke-width="2.5"/>`+text(x,y+z*.22,s,{s:z,c})};
  const head=(s,c=INK)=>tag(240,26,s,c,20);
  const line=(d,c,w=5,x="")=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
  const arrow=(x1,y1,x2,y2,c,w=5)=>{const a=Math.atan2(y2-y1,x2-x1),q=b=>n(x2-13*Math.cos(a+b))+" "+n(y2-13*Math.sin(a+b));return line(`M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}M${q(.6)}L${n(x2)} ${n(y2)}L${q(-.6)}`,c,w)};
  return {INK,RED,BLUE,GREEN,PURPLE,GRAY,clamp,ease,mix,n,seg,prog,bg,g,text,tag,head,line,arrow};
})();
(()=>{
const {INK,RED,BLUE,GREEN,PURPLE,GRAY,mix,clamp,seg,bg,g,tag,head,line,arrow}=MOV_AN;
const n=x=>(+x).toFixed(1),text=(x,y,s,o)=>MOV_AN.text(+x,+y,s,o);
const D=MOV_DRAW,PK="#fbd5da",PKL="#c56a78",WALL="#c23a4b",SKY="#6aa9d8",YEL="#ffd34d",BR="#8a5200",COL=[RED,BLUE,GREEN,PURPLE,BR];
const ORG="#c2570c";
const C=c=>({red:RED,blue:BLUE,green:GREEN,purple:PURPLE,orange:"#c2570c",brown:BR,gray:GRAY}[c]||INK);
const fit=(s,w,z)=>{const l=[...s].reduce((a,c)=>a+(/[ -~]/.test(c)?.62:1),0);return Math.min(z,w/l)};
const T=(x,y,s,w,z,c)=>text(x,y,s,{s:n(fit(s,w,z)),c});
const face=(x,y,r,m)=>[-1,1].map(d=>m===2?line(`M${n(x+d*r*.34-r*.13)} ${n(y-r*.05)}q${n(r*.13)} ${n(r*.12)} ${n(r*.26)} 0`,INK,3):`<circle cx="${n(x+d*r*.34)}" cy="${n(y-r*.05)}" r="${n(r*.09)}" fill="${INK}"/>`).join("")+
  `<circle cx="${n(x-r*.56)}" cy="${n(y+r*.2)}" r="${n(r*.12)}" fill="#f58ca0" opacity=".6"/><circle cx="${n(x+r*.56)}" cy="${n(y+r*.2)}" r="${n(r*.12)}" fill="#f58ca0" opacity=".6"/>`+
  line(`M${n(x-r*.2)} ${n(y+r*(m<0?.4:.26))}Q${n(x)} ${n(y+r*(m>0&&m<2?.5:m<0?.2:.28))} ${n(x+r*.2)} ${n(y+r*(m<0?.4:.26))}`,INK,3);
const dot=(x,y,r,f,s=INK,w=2,o=1)=>g(o,`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`);
const labs=(o,s)=>(o.lab||[]).map(([x,y,a,c,i])=>g(i==null?1:seg(s,i),tag(x,y,a,C(c),18))).join("");
const em=e=>e?e+"\uFE0F":"";
const HB=o=>bg(o.bg||"#fdf6ee")+head(o.cap||"",C(o.c));
/* ことばのカード w:[大きい字,よみ,やさしい意味] */
D.kw_word=(t,s,o)=>{const N=o.w.length,W=Math.min(200,440/N),x0=240-W*(N-1)/2;return HB(o)+o.w.map(([a,k,j],i)=>{const c=COL[i%5],m=seg(s,i),b=m>0&&m<1?1+.12*Math.sin(m*Math.PI):1,y=70+(m<=0?8*Math.abs(Math.sin(t*3+i*.7)):0);
  return `<g transform="translate(${n(x0+i*W)} ${n(y)}) scale(${b.toFixed(3)})"><rect x="${n(-W/2+5)}" width="${n(W-10)}" height="190" rx="18" fill="#fff" stroke="${c}" stroke-width="4"/>${T(0,72,a,W-26,58,c)}${g(m,T(0,108,k,W-24,17,GRAY)+`<rect x="${n(-W/2+14)}" y="128" width="${n(W-28)}" height="44" rx="12" fill="${c}"/>`+T(0,157,j,W-38,20,"#fff"))}${m<=0?text(0,158,"？",{s:36,c:"#c9c4bd"}):""}</g>`}).join("")+(o.all?g(seg(s,N),tag(240,304,o.all,RED,fit(o.all,410,20))):"")};
/* 人 act: cough fever chest none　m:表情　tags */
D.kw_person=(t,s,o)=>{const m=o.m==null?-1:o.m,a=o.act||"",sh=a==="cough"?3*Math.sin(t*16)*(Math.sin(t*2)>0?1:0):0,X=128+sh,Y=158+2*Math.sin(t*(o.fast?8:3)),hot=a==="fever";
  let x=HB(o)+`<path d="M44 340Q44 236 128 232Q212 236 212 340Z" fill="${o.cl||"#7fb7a2"}" stroke="${INK}" stroke-width="4"/>`+`<circle cx="${n(X)}" cy="${n(Y)}" r="60" fill="${hot?"#fbb9a6":o.pale?"#d9dcea":"#fde3cc"}" stroke="${INK}" stroke-width="4"/>`+line(`M${n(X-56)} ${n(Y-22)}Q${n(X)} ${n(Y-92)} ${n(X+56)} ${n(Y-22)}`,o.hair||"#5b4a3f",17)+face(X,Y+4,56,m);
  if(a==="chest")x+=`<path d="M196 330Q206 278 150 274" fill="none" stroke="${INK}" stroke-width="26" stroke-linecap="round"/><path d="M196 330Q206 278 150 274" fill="none" stroke="#fde3cc" stroke-width="19" stroke-linecap="round"/>`+text(106,276,"⚡",{s:n(30+4*Math.sin(t*8))});
  if(a==="cough")for(let i=0;i<4;i++){const u=(t*.9+i/4)%1;x+=dot(X+46+u*56,Y+32+(i%2?1:-1)*u*16,4+u*8,"#e8f1f7",SKY,2,1-u)}
  if(hot)x+=[0,1,2].map(i=>line(`M${36+i*92} ${n(118-4*Math.sin(t*4+i))}q6 -7 0 -14q-6 -7 0 -14`,"#e2694f",i===1?0:5)).join("");
  if(a==="breath")for(let i=0;i<3;i++){const u=(t*1.1+i/3)%1;x+=dot(X+48+u*44,Y+30,5+u*7,"#dcecf7",SKY,2,1-u)}
  const N=(o.tags||[]).length,st=Math.min(60,240/N);
  return x+(o.tags||[]).map((q,i)=>{const e=seg(s,i),y=94+i*st;return g(e,`<g transform="translate(${n(352+20*(1-e))} ${n(y)})"><rect x="-112" y="-22" width="224" height="44" rx="22" fill="#fff" stroke="${COL[i%5]}" stroke-width="3.5"/>${T(0,8,q,200,21,COL[i%5])}</g>`)}).join("")};
/* 空気の道。st: ok asthma mucus wide　back:1 なら、せまい所から広がる */
D.kw_tube=(t,s,o)=>{const st=o.st||"ok",k0=seg(s,0),k=st==="ok"?0:o.back?1-k0:k0,ve=st==="vessel",sw=st==="wide"?-8*k:(st==="mucus"?10:22)*k,mu=st==="wide"||ve?0:k,Y=188,h=38-sw,rr=34-sw*.9,LU=ve?"#fdeef0":"#e9f4fb";
  let x=HB(o)+`<rect x="30" y="${Y-62}" width="280" height="124" rx="14" fill="#e88291" stroke="${WALL}" stroke-width="4"/><rect x="30" y="${n(Y-h-9)}" width="280" height="${n(2*h+18)}" fill="#f9b8c0"/><rect x="26" y="${n(Y-h)}" width="288" height="${n(2*h)}" fill="${LU}"/>`;
  if(st==="asthma"||st==="wide")for(let i=0;i<7;i++)x+=line(`M${52+i*38} ${Y-60}v12M${52+i*38} ${Y+48}v12`,"#8f1f31",n(9+3*k));
  if(mu>0)x+=[60,126,190,252].map((q,i)=>{const w=20+(i%2)*8,d=i%2?1:-1;return g(mu,`<ellipse cx="${n(q+(o.move?((t*22)%60):0))}" cy="${n(Y+d*(h-3))}" rx="${w}" ry="${n(8*mu+3)}" fill="#e8cf6a" stroke="#a8862a" stroke-width="2"/>`)}).join("");
  const N=st==="wide"||k<.3?6:2;for(let i=0;i<N;i++){const u=(t*(k<.3||st==="wide"?.7:.28)+i/N)%1;x+=dot(mix(34,306,u),Y+(k<.3?10:2)*Math.sin(i*2.1+t*2),k<.3||st==="wide"||ve?7:4,ve?"#8d6aa8":"#bfe0f5",ve?"#553a6b":SKY)}
  x+=`<circle cx="396" cy="${Y}" r="62" fill="#e88291" stroke="${WALL}" stroke-width="4"/><circle cx="396" cy="${Y}" r="${n(Math.min(58,rr+10))}" fill="#f9b8c0"/><circle cx="396" cy="${Y}" r="${n(rr)}" fill="${LU}" stroke="${PKL}" stroke-width="3"/>`+(mu>0?g(mu,`<ellipse cx="392" cy="${n(Y+rr-5)}" rx="${n(rr*.7)}" ry="6" fill="#e8cf6a"/>`):"");
  return x+tag(170,96,"道を横から見た形",GRAY,16)+tag(396,96,"切り口",GRAY,16)+tag(240,300,o.say||(st==="ok"?"広くて、空気が通りやすい":st==="mucus"?"痰がたまって、通りにくい":st==="wide"?"筋肉がゆるんで、広がる":"はれ、ちぢみ、痰でせまい"),k>.4&&st!=="wide"?RED:GREEN,20)+labs(o,s)};
/* 左右の肺（向かって左が患者さんの右）。a:右肺 b:左肺 = ok down fluid spot hard wet white　obj: nut tube tubeR drain */
const RL="M206 112Q184 84 156 104Q104 142 88 214Q82 262 108 270Q160 262 200 244Q212 190 206 112Z",LL="M274 112Q296 84 324 104Q376 142 392 214Q398 262 372 270Q332 262 304 246Q290 226 282 206Q272 160 274 112Z";
const lung=(L,st,k,t,i)=>{const p=L?LL:RL,hx=L?272:208,z=st==="down"?mix(1,.42,k):st==="hard"?mix(1,.86,k):st==="fluid"?mix(1,.82,k):1+.012*Math.sin(t*3),id="kl"+i+(L?1:0)+Math.round(k*1e3)+st;let x="";
  if(st==="down"||st==="fluid")x+=`<path d="${p}" fill="${st==="down"?"#eef6fc":"#fff7f4"}" stroke="#b9a59a" stroke-width="3" stroke-dasharray="6 6"/>`;
  if(st==="fluid")x+=`<clipPath id="${id}f"><path d="${p}"/></clipPath>`;
  const deco=st==="spot"?[[-1,40],[0,64],[1,30],[.4,84]].map(([d,y],j)=>g(k,`<circle cx="${n((L?336:144)+d*24)}" cy="${n(156+y)}" r="${n((17+j%2*6)*k)}" fill="#e9b44c" stroke="#b07a16" stroke-width="2" opacity=".9"/>`)).join(""):
    st==="white"?`<rect x="70" y="${n(mix(280,190,k))}" width="340" height="100" fill="#cfc7c2" opacity="${n(.95*k)}"/>`:
    st==="hard"?[0,1,2,3,4,5,6,7,8].map(j=>g(k,`<path transform="translate(${n((L?312:112)+(j%3)*26+(Math.floor(j/3)%2)*12)} ${n(196+Math.floor(j/3)*23)})" d="M0 -12L11 -6V6L0 12L-11 6V-6Z" fill="#fff" stroke="#8a6f66" stroke-width="3"/>`)).join(""):
    st==="wet"?[0,1,2,3,4,5,6,7].map(j=>g(k,`<path transform="translate(${n((L?308:112)+(j%4)*21)} ${n(168+Math.floor(j/4)*42+(j%2)*14+2*Math.sin(t*3+j))})" d="M0 -11Q10 3 0 9Q-10 3 0 -11Z" fill="${SKY}" stroke="${BLUE}" stroke-width="1.5"/>`)).join(""):"";
  x+=`<g transform="translate(${hx} 168) scale(${z.toFixed(3)}) translate(${-hx} -168)"><clipPath id="${id}"><path d="${p}"/></clipPath><path d="${p}" fill="${st==="hard"?"#f0c6bf":PK}" stroke="${PKL}" stroke-width="4"/>${L?line("M280 150Q330 178 384 236",PKL,3):line("M205 158Q150 160 104 178M202 170Q160 200 134 262",PKL,3)}<g clip-path="url(#${id})">${deco}</g></g>`;
  if(st==="fluid"){const y=mix(276,196,k)+2*Math.sin(t*2);x+=`<g clip-path="url(#${id}f)"><rect x="60" y="${n(y)}" width="360" height="100" fill="#8fc1e6" opacity=".88"/>${line(`M60 ${n(y)}H420`,BLUE,3)}</g>`}
  return x};
let uid=0;
D.kw_lungs=(t,s,o)=>{const k=o.back?1-seg(s,0):seg(s,0);uid=(uid+1)%9999;let x=HB(o)+lung(0,o.a||"ok",k,t,uid)+lung(1,o.b||"ok",k,t,uid);
  x+=line("M240 52V112",WALL,20)+line("M240 112L204 160",WALL,18)+line("M240 112L282 142",WALL,13)+line("M240 52V112",o.hi?YEL:"#ffe9ec",12)+line("M240 112L204 160",o.hi?YEL:"#ffe9ec",10)+line("M240 112L282 142",o.hi?YEL:"#ffe9ec",7);
  if(o.obj==="nut"){const p=k<.5?[240,mix(44,110,k*2)]:[mix(240,206,k*2-1),mix(110,157,k*2-1)];x+=`<ellipse cx="${n(p[0])}" cy="${n(p[1])}" rx="8" ry="10" fill="#c98f3d" stroke="${INK}" stroke-width="2.5"/>`}
  if(o.obj==="tube"||o.obj==="tubeR"){const q=o.obj==="tube"?0:k;x+=line(`M240 36V${n(mix(98,112,q))}`+(q>0?`L${n(mix(240,208,q))} ${n(mix(112,154,q))}`:""),"#3f7f9c",7)}
  if(o.obj==="drain")x+=g(1,line("M372 150L446 150Q462 150 462 172V300","#3f7f9c",9)+line("M372 150L446 150Q462 150 462 172V300","#bfe3f2",4));
  if(o.breath)x+=g(.5+.5*Math.sin(t*3),arrow(240,40,240,70,BLUE,5));
  return x+(o.nolr?"":tag(66,316,"右の肺",GRAY,16)+tag(414,316,"左の肺",GRAY,16))+labs(o,s)};
/* 肺胞と毛細血管。st: ok wet thick clot low */
D.kw_alv=(t,s,o)=>{const st=o.st||"ok",k=st==="ok"?0:o.back?1-seg(s,0):seg(s,0),th=st==="thick"?mix(5,30,k):5,R=66,cy=150,vy=mix(262,274,st==="thick"?k:0);
  let x=HB(o)+line("M240 62V80","#f9b8c0",26)+`<circle cx="240" cy="${cy}" r="${n(R+th/2)}" fill="#eef7fd" stroke="${st==="thick"&&k>.3?"#a9746a":PKL}" stroke-width="${n(th)}"/>`+line("M240 58V88","#eef7fd",16);
  if(st==="wet"){const y=mix(cy+R,cy-28,k);x+=`<clipPath id="kaw${Math.round(k*999)}"><circle cx="240" cy="${cy}" r="${R-1}"/></clipPath><rect clip-path="url(#kaw${Math.round(k*999)})" x="150" y="${n(y+2*Math.sin(t*2))}" width="180" height="200" fill="#8fc1e6"/>`}
  x+=`<path d="M20 ${n(vy)}Q240 ${n(vy-34)} 460 ${n(vy)}" fill="none" stroke="${WALL}" stroke-width="44"/><path d="M20 ${n(vy)}Q240 ${n(vy-34)} 460 ${n(vy)}" fill="none" stroke="#fdeef0" stroke-width="34"/>`;
  const good=1-k,vq=u=>vy-34*2*u*(1-u);
  for(let i=0;i<6;i++){let u=(t*.13*(st==="clot"?Math.max(.05,good):1)+i/6)%1;if(st==="clot"&&k>.5){u=.04+i*.058}const X=mix(20,460,u),done=u>.52&&(st==="low"?k<.5:st==="ok"||k<.35);x+=`<ellipse cx="${n(X)}" cy="${n(vq(u))}" rx="17" ry="11" fill="${done?"#e2374a":"#8d6aa8"}" stroke="${done?"#9d1526":"#553a6b"}" stroke-width="2.5"/>`}
  if(st==="clot")x+=g(k,`<ellipse cx="196" cy="${n(vq(.4))}" rx="26" ry="18" fill="#6d1420" stroke="${INK}" stroke-width="3"/>`);
  const nO=k>.5&&st!=="clot"?1:4,o2=(X,y,a)=>g(a,`<circle cx="${n(X)}" cy="${n(y)}" r="12" fill="${SKY}"/>${text(X,y+4,"O₂",{s:12,c:"#fff"})}`),co=(X,y,a)=>g(a,`<circle cx="${n(X)}" cy="${n(y)}" r="13" fill="#7a6a94"/>${text(X,y+4,"CO₂",{s:10.5,c:"#fff"})}`);
  for(let i=0;i<nO;i++){const u=(t*.4+i/nO)%1;if(st==="clot"&&k>.5)x+=o2(200+i*27,130+6*Math.sin(t*2+i),1);else if(st==="wet"&&k>.5)x+=o2(250,mix(90,112,u),1);else if(st==="low"&&k>.5)x+=o2(262,mix(120,250,u),1-u*.5);else x+=o2(250+i%2*20,mix(110,vq(.55),u),1-u*.3)}
  if(st==="low"&&k>.2)for(let i=0;i<7;i++)x+=co(196+(i%4)*29,122+Math.floor(i/4)*36+3*Math.sin(t*2+i),clamp(k*7-i));else for(let i=0;i<2;i++){const u=(t*.35+i/2)%1;x+=co(212-i*14,mix(vq(.45),104,u),(1-u*.3)*(st==="clot"&&k>.5?0:1))}
  return x+tag(118,104,"肺胞",PKL,18)+tag(76,316,"毛細血管",WALL,17)+(o.say?tag(300,316,o.say,k>.5?RED:GREEN,18):"")+labs(o,s)};
/* 2まいのカード a,b:[絵,題,行,行] */
D.kw_pair=(t,s,o)=>HB(o)+[o.a,o.b].map((q,i)=>{const m=seg(s,i),c=C((o.cs||["blue","red"])[i]);return g(m,`<g transform="translate(${128+i*224} ${n(58+12*(1-m))})"><rect x="-104" width="208" height="236" rx="20" fill="#fff" stroke="${c}" stroke-width="4"/>${text(0,n(76+3*Math.sin(t*3+i)),em(q[0]),{s:52})}${T(0,118,q[1],186,25,c)}${T(0,158,q[2]||"",186,20)}${T(0,192,q[3]||"",186,20)}${T(0,222,q[4]||"",186,18,GRAY)}</g>`)}).join("")+text(240,180,o.mid||"",{s:26,c:GRAY});
/* 数字のめもり */
D.kw_meter=(t,s,o)=>{const k=seg(s,0),M=o.max||100,v=mix(o.from==null?0:o.from,o.v,k),bad=o.hi?v>o.lim:v<o.lim,c=bad?RED:GREEN,X=q=>40+400*q/M;
  let x=HB(o)+`<rect x="40" y="206" width="400" height="34" rx="17" fill="#e8e4df"/><rect x="40" y="206" width="${n(Math.max(34,X(v)-40))}" height="34" rx="17" fill="${c}"/>`;
  if(o.lim!=null)x+=line(`M${n(X(o.lim))} 194V252`,INK,4)+T(Math.max(70,Math.min(410,X(o.lim))),276,"目安 "+o.lim+(o.u||""),160,18);
  return x+text(240,146,(o.dec?v.toFixed(o.dec):Math.round(v))+(o.u||""),{s:72,c})+T(240,184,o.name||"",400,20,GRAY)+g(seg(s,1),tag(240,312,o.say||"",c,fit(o.say||"",400,20)))};
/* 看護などのカード w:[絵,すること,わけ]（4まいまで） */
D.kw_grid=(t,s,o)=>{const N=o.w.length,two=N>2;return HB(o)+o.w.map(([e,a,b],i)=>{const m=seg(s,i),x=two?(N===3&&i===2?240:128+(i%2)*224):128+i*224,y=two?56+Math.floor(i/2)*138:90,c=COL[i%5];return g(m,`<g transform="translate(${x} ${n(y+14*(1-m))})"><rect x="-106" width="212" height="126" rx="18" fill="#fff" stroke="${c}" stroke-width="4"/>${text(0,n(48+2*Math.sin(t*3+i)),em(e),{s:36})}${T(0,78,a,192,21,c)}${T(0,106,b,192,17)}</g>`)}).join("")};
/* 大きな言葉 */
D.kw_big=(t,s,o)=>{const m=seg(s,0);return HB(o)+text(240,n(140+4*Math.sin(t*3)),em(o.e),{s:82})+g(m,`<g transform="translate(240 206) scale(${(1+.12*Math.sin(m*Math.PI)).toFixed(3)})">${T(0,0,o.big,430,42,C(o.k||"red"))}</g>`)+g(seg(s,1),T(240,254,o.sub||"",430,22)+T(240,288,o.sub2||"",430,20,GRAY))};
/* つながり w:[言葉] */
D.kw_sum=(t,s,o)=>{const N=o.w.length,st=Math.min(68,272/N);return bg("#eef8f1")+head(o.cap,GREEN)+o.w.map((a,i)=>{const m=seg(s,i),y=82+i*st;return g(m,(i?arrow(240,y-st+21,240,y-23,INK,4):"")+`<g transform="translate(240 ${n(y)}) scale(${(1+.1*Math.sin(m*Math.PI)).toFixed(3)})"><rect x="-190" y="-20" width="380" height="40" rx="20" fill="${COL[i%5]}"/>${T(0,8,a,350,22,"#fff")}</g>`)}).join("")};
/* 胸の動き。loop:吸う・はくをくり返す */
D.kw_dia=(t,s,o)=>{const k=o.loop?(1-Math.cos(t*1.6))/2:seg(s,0),w=mix(112,134,k),yd=mix(206,262,k),inn=o.loop?Math.sin(t*1.6)>0:true;
  let x=HB(o)+`<path d="M${n(240-w)} 320V118Q${n(240-w)} 70 ${n(240-w*.5)} 62H${n(240+w*.5)}Q${n(240+w)} 70 ${n(240+w)} 118V320Z" fill="#fde3cc" stroke="#b98a63" stroke-width="4"/>`+line("M240 58V104M240 104L212 124M240 104L268 124",WALL,9);
  [-1,1].forEach(d=>x+=`<ellipse cx="${n(240+d*w*.47)}" cy="${n(152+k*12)}" rx="${n(w*.34)}" ry="${n(mix(58,84,k))}" fill="${PK}" stroke="${PKL}" stroke-width="4"/>`+face(240+d*w*.47,150+k*8,26,1));
  x+=[-1,1].map(d=>[0,1,2].map(i=>line(`M${n(240+d*(w-4))} ${118+i*38-k*6}q${n(-d*24)} ${8-k*8} ${n(-d*44)} 0`,"#c9a77f",5)).join("")).join("");
  x+=line(`M${n(240-w+6)} 270Q240 ${n(yd-(270-yd))} ${n(240+w-6)} 270`,"#b85c0e",11)+(inn?arrow(240,30+14,240,74,BLUE,5):arrow(240,74,240,44,GRAY,5));
  if(o.p)x+=tag(420,150,"胸の中",GRAY,16)+tag(420,184,inn?"もっと陰圧":"陰圧",BLUE,17);
  return x+tag(66,206,o.loop?(inn?"吸う":"はく"):"吸う",inn?BLUE:GRAY,22)+tag(240,312,o.say||"横隔膜が下がると、肺がふくらむ","#b85c0e",18)+labs(o,s)};
/* 息の量の波　hi: tv vc rv */
D.kw_wave=(t,s,o)=>{const k=o.full?1:clamp(s),P=[];const Y=u=>{if(u<.38)return 180-20*Math.sin(u/.38*Math.PI*6);if(u<.52)return mix(180,82,(1-Math.cos((u-.38)/.14*Math.PI))/2);if(u<.74)return mix(82,238,(1-Math.cos((u-.52)/.22*Math.PI))/2);return mix(238,180,clamp((u-.74)/.12))};
  for(let u=0;u<=k+.001;u+=.01)P.push((P.length?"L":"M")+n(50+340*u)+" "+n(Y(u)));
  let x=HB(o)+`<rect x="44" y="238" width="352" height="54" fill="#e3e8ee"/>`+line("M44 62V292H400",INK,3)+line(P.join("")||"M50 180",BLUE,6)+dot(50+340*k,Y(k),7,RED);
  const q=seg(s,1),br=(X,a,b,c,l,lx)=>g(q||(o.full?1:0),line(`M${X} ${a}V${b}M${X-7} ${a}H${X+7}M${X-7} ${b}H${X+7}`,c,5)+tag(lx,(a+b)/2,l,c,17));
  if(o.hi==="tv")x+=g(q,line("M69 208V218H158V208",GREEN,4)+tag(150,128,"1回換気量 約500mL",GREEN,17)+line("M60 160H168M60 200H168",GREEN,2.5,'stroke-dasharray="5 6"'));
  if(o.hi==="vc")x+=br(312,82,238,RED,"肺活量",394);
  if(o.hi==="rv")x+=g(q||(o.full?1:0),tag(220,272,"残気量：はききっても残る空気",GRAY,18));
  return x+text(26,58,"量",{s:16,c:GRAY})+text(420,298,"時間",{s:16,c:GRAY})};
/* フローボリューム曲線 st: ok copd stiff */
D.kw_flow=(t,s,o)=>{const k=clamp(s),f={ok:u=>u<.14?190*u/.14:190*(1-(u-.14)/.86),copd:u=>u<.1?104*u/.1:104*Math.pow(1-(u-.1)/.9,2.6),stiff:u=>u<.18?150*u/.18:150*(1-(u-.18)/.82)},W={ok:320,copd:280,stiff:170},p=(q,k)=>{let d="";for(let u=0;u<=k+.001;u+=.02)d+=(d?"L":"M")+n(70+W[q]*u)+" "+n(276-f[q](Math.min(1,u)));return d};
  const st=o.st||"ok";return HB(o)+line("M70 62V276H420",INK,3)+(st!=="ok"?line(p("ok",1),"#c9ccd3",4,'stroke-dasharray="8 8"'):"")+line(p(st,k),st==="ok"?GREEN:RED,7)+text(70,54,"息の速さ",{s:16,c:GRAY})+text(400,300,"はいた量",{s:16,c:GRAY})+(o.pf?g(seg(s,0),tag(236,92,"ここがピークフロー",GREEN,17)):"")+g(k,tag(210,318,o.say||"",st==="ok"?GREEN:RED,18))};
/* のど。fr:前=気管 後ろ=食道。st: open close epi croup trach valve */
D.kw_throat=(t,s,o)=>{const st=o.st||"open",k=seg(s,0),cl=st==="close"?k:0,ep=st==="epi"?k:0,cr=st==="croup"?k:0;
  let x=HB(o)+`<path d="M120 56Q104 150 124 330H372V56Z" fill="#fde3cc" stroke="#b98a63" stroke-width="4"/><path d="M168 60Q240 74 300 60V150H168Z" fill="#f9b8c0"/>`;
  x+=`<rect x="172" y="146" width="66" height="184" fill="#e88291"/><rect x="${n(182+cr*14)}" y="146" width="${n(46-cr*28)}" height="60" fill="#eaf4fb"/><rect x="182" y="204" width="46" height="126" fill="#eaf4fb"/>`+[0,1,2,3].map(i=>line(`M176 ${222+i*28}v14`,"#7fa9c4",9)).join("");
  x+=`<rect x="262" y="146" width="46" height="184" rx="8" fill="#e88291"/>`+line(`M285 150V330`,cl>.5?"#7a2030":"#a63a4a",n(6+cl*16));
  const a=mix(-62,8,cl)+ep*20;x+=`<g transform="translate(176 146) rotate(${n(a)})"><ellipse cx="32" cy="0" rx="${n(34+ep*5)}" ry="${n(8+ep*18)}" fill="${ep>.3?"#e2374a":"#f28c9a"}" stroke="#a01c2c" stroke-width="3"/></g>`;
  if(o.drop){const u=(t*.3)%1;x+=dot(mix(262,206,clamp(u*2.5)),mix(92,316,u),7,"#f0dc8a","#a8862a")}else if(st==="open")for(let i=0;i<4;i++){const u=(t*.5+i/4)%1;x+=dot(205,mix(76,320,u),7,"#bfe0f5",SKY)}
  if(st==="close")x+=dot(mix(230,285,clamp(k*1.6-.4)),mix(84,300,clamp(k*1.6-.5)),12,"#c98f3d");
  if(st==="epi"||st==="croup")for(let i=0;i<2;i++){const u=(t*.4+i/2)%1;x+=dot(205,mix(st==="epi"&&ep>.5?70:80,ep>.5?112:320,u),4,"#bfe0f5",SKY)}
  if(st==="trach"||st==="valve"){const cf=o.cuff===0?0:1;x+=line("M92 236H176Q204 236 204 262V306","#3f7f9c",18)+line("M92 236H176Q204 236 204 262V306","#d6eef8",10)+(cf?`<ellipse cx="190" cy="288" rx="9" ry="16" fill="#ffd9a0" stroke="${BR}" stroke-width="2.5"/><ellipse cx="220" cy="288" rx="9" ry="16" fill="#ffd9a0" stroke="${BR}" stroke-width="2.5"/>`:"");
    if(st==="valve")x+=`<rect x="70" y="220" width="20" height="32" rx="5" fill="${PURPLE}"/>`+(cf?g(.6+.4*Math.sin(t*6),tag(330,240,"息が出られない！",RED,18)):[0,1,2].map(i=>{const u=(t*.5+i/3)%1;return dot(222,mix(300,90,u),6,"#bfe0f5",SKY)}).join(""));
    else for(let i=0;i<3;i++){const u=(t*.6+i/3)%1;x+=dot(mix(50,170,u),236,6,"#bfe0f5",SKY)}
    x+=tag(66,196,st==="valve"?"ふた":"カニューレ",st==="valve"?PURPLE:"#2f6b86",17)+(cf?tag(110,300,"カフ",BR,17):"")}
  return x+tag(64,120,"からだの前",GRAY,15)+tag(st==="valve"&&o.cuff!==0?330:410,st==="valve"&&o.cuff!==0?196:200,"食道",WALL,17)+tag(410,268,"← 気管はこちら側の前",GRAY,1).replace(/<rect.*$/,"")+(st==="trach"||st==="valve"?"":tag(120,284,"気管",BLUE,17)+tag(390,104,"喉頭蓋",RED,17)+line(`M352 104L${n(mix(208,246,Math.max(cl,ep)))} ${n(mix(108,144,cl))}`,RED,2.5))+(o.say?tag(300,316,o.say,ep+cr>.4?RED:GREEN,18):"")+labs(o,s)};
/* 胸腔ドレーンの器械 st: swing bubble high clamp */
D.kw_drain=(t,s,o)=>{const st=o.st||"swing",k=seg(s,0),up=st==="high"?k:0,by=mix(150,66,up),py=mix(100,190,up),w=st==="clog"?0:8*Math.sin(t*2.2);
  let x=HB(o)+`<g transform="translate(0 ${n(py-100)})"><rect x="20" y="70" width="112" height="104" rx="22" fill="#fde3cc" stroke="#b98a63" stroke-width="4"/>`+[50,102].map(q=>`<ellipse cx="${q}" cy="122" rx="20" ry="36" fill="${PK}" stroke="${PKL}" stroke-width="3"/>`).join("")+`</g>`;
  const P=`M118 ${n(py+36)}H160Q178 ${n(py+36)} 178 ${n((py+by)/2+20)}V${n(by-6)}H214V${n(by+14)}`;x+=line(P,"#3f7f9c",10)+line(P,"#e4f4fb",5);
  x+=`<rect x="190" y="${n(by)}" width="264" height="150" rx="14" fill="#fff" stroke="${INK}" stroke-width="4"/>`+line(`M278 ${n(by+4)}V${n(by+146)}M366 ${n(by+4)}V${n(by+146)}`,INK,3);
  x+=`<rect x="193" y="${n(by+92)}" width="83" height="55" fill="#eab6a6"/><rect x="281" y="${n(by+86+w)}" width="83" height="${n(61-w)}" fill="#9fd0ee"/><rect x="369" y="${n(by+70)}" width="82" height="77" fill="#cfe7c9"/>`;
  if(st==="bubble")for(let i=0;i<7;i++){const u=(t*.8+i/7)%1;x+=dot(298+(i*17)%52,mix(by+142,by+92,u),5+(i%3),"#fff",BLUE,2,k)}
  if(o.suc)for(let i=0;i<5;i++){const u=(t*.8+i/5)%1;x+=dot(386+(i*17)%50,mix(by+142,by+76,u),5,"#fff",GREEN)}
  if(st==="high")x+=g(k,arrow(178,by+24,178,py+20,RED,6)+tag(300,298,"液が、からだにもどる！",RED,20));
  if(st==="swing")x+=g(k,arrow(322,by+66,322,by+48,BLUE,4)+tag(322,by+24,"上下に動く",BLUE,15));
  return x+T(234,by+172,"排液ボトル",84,16)+T(322,by+172,"水封室",84,17,BLUE)+T(410,by+172,"吸引圧制御",84,16,GREEN)+(o.say?tag(up>.5?300:240,st==="high"?320:72,o.say,st==="swing"?GREEN:RED,18):"")+labs(o,s)};
/* 人工呼吸器 st: ok high low bvm */
D.kw_vent=(t,s,o)=>{const st=o.st||"ok",k=seg(s,0),al=k>.5&&(st==="high"||st==="low"),b=al&&Math.sin(t*9)>0,ch=1+.05*Math.sin(t*2.4);
  let x=HB(o)+`<rect x="24" y="66" width="140" height="150" rx="16" fill="#e6ebf1" stroke="${INK}" stroke-width="4"/><rect x="38" y="82" width="112" height="62" rx="8" fill="#1f2a36"/>`+line(al?(st==="high"?"M44 134L58 92L70 134L84 90L96 134L110 88L122 134H146":"M44 132H64L70 124L76 132H104L110 125L116 132H146"):"M44 134Q56 92 70 134H84Q96 92 110 134H146",al?"#ff8a8a":"#9fe3b4",4)+`<circle cx="94" cy="180" r="20" fill="${b?"#ff4b4b":al?"#a33":"#8fcf9f"}" stroke="${INK}" stroke-width="3"/>`+(b?text(94,58,"🔔",{s:24}):"");
  x+=`<rect x="250" y="256" width="216" height="44" rx="14" fill="#dfe8f5" stroke="${GRAY}" stroke-width="3"/><g transform="translate(400 236) scale(1 ${ch.toFixed(3)})"><ellipse rx="58" ry="32" fill="#7fb7a2" stroke="${INK}" stroke-width="3"/></g><circle cx="300" cy="222" r="38" fill="#fde3cc" stroke="${INK}" stroke-width="4"/>`+face(300,224,34,al?-1:0);
  if(st==="bvm")x+=line("M300 236V196",SKY,10)+`<ellipse cx="300" cy="160" rx="${n(46-8*Math.max(0,Math.sin(t*2.4)))}" ry="26" fill="#a9d6b8" stroke="${INK}" stroke-width="4"/>`+tag(300,110,"バッグバルブマスク",GREEN,18);
  else{const kk=st==="high"?k:0,P=`M164 190Q${n(212)} ${n(190+kk*30)} 224 ${n(170-kk*18)}Q${n(236)} ${n(130+kk*46)} 300 ${n(150)}V236`;x+=line(P,"#3f7f9c",12)+line(P,"#e4f4fb",6);
    if(st==="high")x+=g(k,`<ellipse cx="300" cy="206" rx="9" ry="14" fill="#e8cf6a" stroke="#a8862a" stroke-width="2"/>`+tag(376,120,"つまり・折れ",RED,19)+line("M352 136L312 196",RED,3));
    if(st==="low")x+=g(k,`<rect x="222" y="134" width="18" height="40" fill="#fdf6ee"/>`+[0,1,2].map(i=>{const u=(t*.8+i/3)%1;return dot(232+(i-1)*12*u,146-u*50,5+u*4,"#bfe0f5",SKY,2,1-u)}).join("")+tag(330,96,"はずれ・もれ",RED,19))}
  return x+(o.say?tag(240,322,o.say,al?RED:GREEN,19):"")+labs(o,s)};
/* 足から肺へ、血栓の旅 */
D.kw_leg=(t,s,o)=>{const k=clamp(s),pt=[[122,296],[176,270],[232,238],[262,196],[262,160],[300,122],[352,96]],i=Math.min(5,Math.floor(k*6)),u=k*6-i,X=mix(pt[i][0],pt[i+1][0],u),Y=mix(pt[i][1],pt[i+1][1],u);
  return HB(o)+line("M100 306L176 270L232 238L262 196V160","#c9b8e4",26)+line("M262 160L300 122L352 96M300 122L330 160","#c9b8e4",20)+line("M100 306L176 270L232 238L262 196V160L300 122L352 96","#7d62a8",3,'stroke-dasharray="3 10"')+`<g transform="translate(262 164)"><path d="M0 34Q-48 2 -30 -24Q-10 -40 0 -16Q10 -40 30 -24Q48 2 0 34Z" fill="#f28c9a" stroke="${WALL}" stroke-width="4" opacity=".92"/></g><path d="M322 74Q390 52 424 130Q436 190 392 192Q330 178 322 74Z" fill="${PK}" stroke="${PKL}" stroke-width="4" opacity=".75"/>`+
   `<ellipse cx="${n(X)}" cy="${n(Y)}" rx="14" ry="11" fill="#6d1420" stroke="${INK}" stroke-width="3"/>`+tag(86,266,"足の静脈",PURPLE,18)+tag(180,150,"心臓の右側",WALL,17)+tag(400,216,"肺の動脈",PKL,18)+(k>.97?g(.6+.4*Math.sin(t*6),tag(352,60,"つまった！",RED,22)):"")+(o.say?tag(300,312,o.say,RED,18):"")};
/* 姿勢 deg:頭の角度　side:"good" 健側を下　prone */
D.kw_bed=(t,s,o)=>{const k=seg(s,0),a=(o.deg||0)*k,r=a*Math.PI/180;
  if(o.side){const bad=o.side==="good";return HB(o)+`<rect x="60" y="262" width="360" height="26" rx="12" fill="#dfe8f5" stroke="${GRAY}" stroke-width="3"/><rect x="130" y="82" width="220" height="180" rx="60" fill="#fde3cc" stroke="#b98a63" stroke-width="4"/>`+[0,1].map(i=>{const good=bad?i===1:i===0,y=130+i*82;return `<ellipse cx="240" cy="${y}" rx="84" ry="33" fill="${good?PK:"#d8cfc9"}" stroke="${good?PKL:"#8c807a"}" stroke-width="4"/>`+T(240,y+7,good?"よい肺":"悪い肺",130,20)}).join("")+[0,1,2,3].map(i=>dot(160+i*52,mix(176,234,(t*.5+i/4)%1),6,"#e2374a","#9d1526",2)).join("")+tag(240,318,o.say||"",bad?GREEN:RED,18)+tag(410,212,"血液が多い",RED,16)}
  const hx=230-150*Math.cos(r),hy=236-150*Math.sin(r);
  return HB(o)+line("M230 262H430","#8fa3b8",18)+line(`M230 262L${n(230-176*Math.cos(r))} ${n(262-176*Math.sin(r))}`,"#8fa3b8",18)+line("M80 300H430M96 300V322M414 300V322",GRAY,7)+line(`M226 236H410`,"#5b7fa8",30)+line(`M226 236L${n(230-104*Math.cos(r))} ${n(236-104*Math.sin(r))}`,"#7fb7a2",44)+`<circle cx="${n(hx)}" cy="${n(hy-6)}" r="30" fill="#fde3cc" stroke="${INK}" stroke-width="4"/>`+face(hx,hy-4,27,o.m==null?1:o.m)+text(272,196,Math.round(a)+"°",{s:44,c:BLUE})+tag(336,112,o.say||"",GREEN,fit(o.say||"",240,20))+labs(o,s)};
/* アイコンの動き: 細菌 bug */
D.kw_bug=(t,s,o)=>{const k=seg(s,0),bug=(x,y,r,c="#8b74ad")=>[0,1,2,3,4,5,6,7].map(i=>{const a=i*Math.PI/4+t*.5;return line(`M${n(x+Math.cos(a)*r*.8)} ${n(y+Math.sin(a)*r*.8)}L${n(x+Math.cos(a)*r*1.35)} ${n(y+Math.sin(a)*r*1.35)}`,"#4b3a63",r*.22)}).join("")+dot(x,y,r,c,"#4b3a63",3)+face(x,y,r,o.sleep?2:1);
  let x=HB(o);const N=o.sleep?1:Math.round(mix(1,o.n||9,k));for(let i=0;i<N;i++)x+=bug(o.sleep?240:92+(i%5)*74,o.sleep?170+3*Math.sin(t*2):120+Math.floor(i/5)*92+5*Math.sin(t*3+i),o.sleep?52:26);
  if(o.sleep)x+=text(330,110+4*Math.sin(t*2),"z z z",{s:30,c:PURPLE})+`<circle cx="240" cy="170" r="92" fill="none" stroke="${GREEN}" stroke-width="8" stroke-dasharray="16 10"/>`+[0,1,2,3].map(i=>dot(240+92*Math.cos(i*1.57+t*.4),170+92*Math.sin(i*1.57+t*.4),17,"#bfe5c7",GREEN,3)).join("");
  return x+(o.say?tag(240,308,o.say,o.sleep?GREEN:RED,20):"")};
/* ===== 循環器（2026-12-31） ===== */
const RB="#7da7dc",RBd="#2f5f9e",RR="#e2374a",RRd="#9d1526",MUS="#d9808d";
const along=(P,u)=>{const L=P.slice(1).map((q,i)=>Math.hypot(q[0]-P[i][0],q[1]-P[i][1])),A=L.reduce((a,b)=>a+b,0);let d=clamp(u)*A;for(let i=0;i<L.length;i++){if(d<=L[i]||i===L.length-1)return [mix(P[i][0],P[i+1][0],d/L[i]),mix(P[i][1],P[i+1][1],d/L[i])];d-=L[i]}};
const beat=(t,f=1.1)=>{const u=(t*f)%1;return u<.3?Math.sin(u/.3*Math.PI):0};
/* 心臓の断面（向かって左が患者さんの右） st: ok dcm hcm as tamp asd af mi elec */
D.kw_heart=(t,s,o)=>{const st=o.st||"ok",k=o.back?1-seg(s,0):seg(s,0),is=q=>st===q?k:0,b=beat(t,st==="tamp"?1.7:1.1)*(st==="dcm"?mix(1,.25,k):1),qv=is("af")*2.5,jx=qv*Math.sin(t*37),jy=qv*Math.cos(t*31);
  const lv=mix(mix(1,1.32,is("dcm")),.62,is("hcm"))*(1-.13*b),rv=1-.13*b,sc=1-.17*is("tamp"),OUT="M104 96Q104 80 124 80H356Q376 80 376 100V190Q366 292 262 322Q118 290 104 190Z";
  let x=HB(o);
  if(st==="tamp")x+=g(1,`<path d="${OUT}" fill="#a93344" stroke="#6d1420" stroke-width="${n(4+26*k)}" stroke-linejoin="round"/>`);
  x+=`<g transform="translate(240 200) scale(${n(sc*100)/100}) translate(-240 -200)"><path d="${OUT}" fill="${MUS}" stroke="${WALL}" stroke-width="4"/>`;
  if(st==="mi")x+=g(k,`<path d="M344 190Q352 250 274 306Q300 262 330 190Z" fill="#8b8188" stroke="#5d555b" stroke-width="3"/>`);
  if(st==="asd")x+=g(k,`<rect x="214" y="102" width="52" height="22" fill="#f6b6c0"/>`);
  x+=`<g transform="translate(${n(jx)} ${n(jy)})"><rect x="122" y="96" width="98" height="66" rx="20" fill="#cfe0f5" stroke="${RBd}" stroke-width="3"/><rect x="260" y="96" width="98" height="66" rx="20" fill="#fbd3d8" stroke="${RRd}" stroke-width="3"/></g>`;
  if(st==="asd")x+=g(k,`<rect x="212" y="104" width="56" height="18" fill="#f3c3d3"/>`);
  x+=`<g transform="translate(176 206) scale(${n(rv*100)/100}) translate(-176 -206)"><path d="M118 172H222V268Q140 244 118 190Z" fill="#cfe0f5" stroke="${RBd}" stroke-width="3" stroke-linejoin="round"/></g><g transform="translate(298 212) scale(${(lv).toFixed(3)}) translate(-298 -212)"><path d="M264 172H336Q336 244 272 284Q260 240 264 172Z" fill="#fbd3d8" stroke="${RRd}" stroke-width="3" stroke-linejoin="round"/></g>`;
  x+=line("M150 100V44",RBd,20)+line("M150 104V44","#cfe0f5",13)+line("M204 186L231 150V62Q231 50 204 50",RBd,17)+line("M204 186L231 150V62Q231 50 204 50","#a9c5ea",10)+line("M284 186L250 150V62Q250 46 300 46",RRd,19)+line("M284 186L250 150V62Q250 46 300 46","#f58b98",12)+line("M362 130H420",RRd,20)+line("M354 130H420","#fbd3d8",13);
  if(st==="as")x+=g(k,line("M242 158H258",INK,15)+line("M246 158H254","#e8cf6a",9));
  const F=st==="tamp"?mix(.42,.16,k):st==="dcm"?mix(.42,.2,k):.42,NN=st==="tamp"&&k>.5?2:4,PR=[[150,44],[150,128],[178,132],[188,212],[231,150],[231,62],[206,50]],PL=[[420,130],[312,130],[302,216],[250,150],[250,62],[300,46]];
  for(let i=0;i<NN;i++){const u=(t*F+i/NN)%1,a=along(PR,u),c=along(PL,u);x+=dot(a[0],a[1],6.5,RB,RBd,2)+dot(c[0],c[1],6.5,st==="as"&&k>.5&&u>.62?"#fbd3d8":RR,RRd,2)}
  if(st==="asd"&&k>.3)for(let i=0;i<3;i++){const u=(t*.8+i/3)%1;x+=dot(mix(290,186,u),113,6.5,RR,RRd,2)}
  if(st==="af")x+=g(k,`<ellipse cx="338" cy="${n(112+2*Math.sin(t*4))}" rx="12" ry="9" fill="#6d1420" stroke="${INK}" stroke-width="2.5"/>`);
  x+="</g>";
  if(st==="elec"){const E=[[140,112],[206,166],[241,184],[241,216]],q=clamp(s),e1=along(E,clamp(q/2*1.6)),Y1="#ffd400";const pth=P=>"M"+P.map(a=>a.join(" ")).join("L");
    x+=line(pth(E)+"M241 216L176 268M241 216L272 292Q330 262 342 200","#7a5a00",9)+line(pth(E)+"M241 216L176 268M241 216L272 292Q330 262 342 200","#fff3b0",5);
    const S=clamp(s/4),A=along([...E,[272,292],[330,262],[342,200]],(t*.45)%1),B2=along([...E,[176,268]],Math.min(1,((t*.45)%1)*1.35));x+=dot(A[0],A[1],9,Y1,INK,3)+dot(B2[0],B2[1],9,Y1,INK,3)+dot(140,112,11,Y1,INK,3)+dot(206,166,9,Y1,INK,3);
    x+=g(seg(s,0),tag(74,112,"①洞房結節","#8a5200",17))+g(seg(s,1),tag(100,190,"②房室結節","#8a5200",17))+g(seg(s,2),tag(330,168,"③ヒス束","#8a5200",17))+g(seg(s,3),tag(398,262,"④プルキンエ","#8a5200",16))}
  if(o.nm)x+=text(172,136,"右心房",{s:18,c:RBd})+text(308,136,"左心房",{s:18,c:RRd})+text(168,214,"右心室",{s:18,c:RBd})+text(300,214,"左心室",{s:18,c:RRd});
  if(o.fl)x+=tag(92,56,"全身から",RBd,16)+tag(178,66,"肺へ",RBd,15)+tag(362,56,"全身へ",RRd,16)+tag(432,158,"肺から",RRd,16);
  return x+(o.say?tag(240,318,o.say,C(o.c||"green"),19):"")+labs(o,s)};
/* 血液の1周。left/right:その側が弱い wet:肺に水 cold:全身に足りない st:fetal */
D.kw_loop=(t,s,o)=>{const k=o.back?1-seg(s,0):seg(s,0),fe=o.st==="fetal",wet=(o.left||o.wet?k:0),jam=(o.right||o.jam?k:0),cold=(o.cold?k:0),P=[[240,286],[112,286],[112,186],[112,78],[240,78],[368,78],[368,186],[368,286],[240,286]];
  let x=HB(o)+line("M240 286H112V78H240","#cfe0f5",22)+line("M240 78H368V286H240","#fbd3d8",22);
  if(fe)x+=line("M112 186H368","#fbd3d8",20);
  const N=16;for(let i=0;i<N;i++){let u=(t*.09+i/N)%1;if(cold&&u>.75&&i%3)continue;const a=fe?along(u<.5?[[240,286],[112,286],[112,186],[240,186]]:[[240,186],[368,186],[368,286],[240,286]],(u%.5)*2):along(P,u);const red=fe?1:u>.5;x+=dot(a[0],a[1],7,red?RR:RB,red?RRd:RBd,2,fe&&u>.5?.75:1)}
  const box=(cx,cy,w,h,f,c,l,z)=>`<rect x="${cx-w/2}" y="${cy-h/2}" width="${w}" height="${h}" rx="18" fill="${f}" stroke="${c}" stroke-width="4"/>`+T(cx,cy+7,l,w-16,z||21,INK);
  x+=box(240,80,150,60,fe?"#eceaf0":PK,fe?GRAY:PKL,fe?"肺（まだお休み）":"肺",fe?17:22)+(fe?box(240,286,150,58,"#ffe0c2","#b85c0e","胎盤（酸素の元）",18):`<rect x="${n(165-10*jam)}" y="${n(257-6*jam)}" width="${n(150+20*jam)}" height="${n(58+12*jam)}" rx="18" fill="${cold>.5?"#dfe3ee":"#fde3cc"}" stroke="#b98a63" stroke-width="4"/>`+T(240,293,"全身",120,22,INK));
  if(wet)x+=`<clipPath id="kwl"><rect x="167" y="52" width="146" height="56" rx="16"/></clipPath><rect clip-path="url(#kwl)" x="160" y="${n(mix(112,72,wet)+2*Math.sin(t*3))}" width="160" height="60" fill="${SKY}" opacity=".85"/>`+T(240,87,"肺",120,22,INK);
  if(jam)x+=[0,1,2,3].map(i=>g(jam,`<path transform="translate(${186+i*36} ${n(330+2*Math.sin(t*3+i))})" d="M0 -10Q9 3 0 8Q-9 3 0 -10Z" fill="${SKY}" stroke="${BLUE}" stroke-width="1.5"/>`)).join("");
  const ht=(cx,l,bad,c)=>{const z=1+(bad>.5?.02:.08)*beat(t,1.1);return `<g transform="translate(${cx} 186) scale(${z.toFixed(3)})"><path d="M0 44Q-58 4 -40 -26Q-18 -46 0 -18Q18 -46 40 -26Q58 4 0 44Z" fill="${bad>.5?"#c9c0c6":c}" stroke="${bad>.5?"#6f666c":INK}" stroke-width="4"/>${face(0,-4,26,bad>.5?-1:1)}</g>`+tag(cx,252,l,bad>.5?RED:INK,16)};
  x+=ht(112,"右の心臓",o.right?k:0,"#a9c5ea")+ht(368,"左の心臓",o.left?k:0,"#f58b98");
  if(fe)x+=tag(240,160,"近道（卵円孔）",RED,17)+tag(112,322,"臍静脈：酸素が多い",RRd,16);
  return x+(o.say?tag(240,o.sy||212,o.say,C(o.sc||"red"),18):"")+labs(o,s)};
/* 心電図。st: ok stdown stup tall af flut vt vf pvc slow qw　nm:1 で波の名前 */
const RRI=[.72,1.2,.86,1.42,.66,1.06,.8,1.3];
D.kw_ecg=(t,s,o)=>{const st=o.st||"ok",still=o.nm,G=(q,c,w,h)=>h*Math.exp(-((q-c)*(q-c))/(2*w*w)),noise=X=>Math.sin(X*37)*3+Math.sin(X*53+1)*2.6;
  const R=[];let a=-2;for(let i=0;a<90;i++){R.push([a,i]);a+=st==="af"?RRI[i%8]*.9:st==="slow"?(i%4===2?3:1.15):st==="pvc"?(i%5===3?.62:i%5===4?1.38:1):1}
  const y=X=>{if(st==="vf")return 26*Math.sin(X*13+2*Math.sin(X*3.1))*(.6+.4*Math.sin(X*2.3))+14*Math.sin(X*23+1);if(st==="vt")return 62*Math.sin(X*11)+10*Math.sin(X*22);let v=0;
    for(const [r,i] of R){const d=X-r;if(d<-.6||d>1)continue;if(st==="pvc"&&i%5===4){v+=G(d,0,.06,74)-G(d,.24,.08,34);continue}
      if(st!=="af"&&st!=="flut")v+=G(d,-.2,.035,11);v+=G(d,0,.017,82)-G(d,-.045,.014,st==="qw"?34:10)-G(d,.045,.016,18);
      v+=st==="tall"?G(d,.28,.04,58):st==="lowk"?G(d,.24,.05,4)+G(d,.4,.045,18):st==="stup"?G(d,.13,.07,34)+G(d,.27,.07,34):st==="stdown"?-G(d,.14,.055,17)-G(d,.22,.05,15)+G(d,.36,.04,12):st==="qw"?-G(d,.28,.05,14):G(d,.28,.05,18)}
    return v+(st==="af"?noise(X):st==="flut"?16*(((X*4)%1+1)%1-.5)*-1:0)};
  let x=HB(o)+`<rect x="24" y="60" width="432" height="190" rx="10" fill="#fff6f4" stroke="#e7b9b2" stroke-width="3"/>`;for(let i=1;i<18;i++)x+=line(`M${24+i*24} 62V248`,"#f6dad5",i%5?1:2.4);for(let i=1;i<8;i++)x+=line(`M26 ${60+i*24}H454`,"#f6dad5",1);
  const W=still?1.35:4.2,X0=still?-.42:t*.85,p=still?clamp(s):1;let d="";for(let q=0;q<=420*p;q+=1.5)d+=(d?"L":"M")+n(30+q)+" "+n(178-y(X0+q/420*W));
  x+=line(d||"M30 178","#1c1c22",3.6);
  if(still)x+=[["P波","心房が興奮",-.2,150,BLUE,1],["QRS波","心室が興奮",0,82,RED,2],["T波","もとにもどる",.28,142,GREEN,3]].map(([a,b2,c,yy,col,i])=>g(seg(s,i),tag(30+(c+.42)/W*420+(i===2?58:0),yy,a,col,20)+tag(30+(c+.42)/W*420+(i===2?14:0)+(i===1?-6:0),i===2?226:272+(i===3?0:0),b2,col,16))).join("");
  if(o.hl==="rr"&&!still)x+=g(.5+.5*Math.sin(t*4),text(240,86,"↔ 間かくが、ばらばら",{s:18,c:RED}));
  return x+(o.say?tag(240,300,o.say,C(o.sc||(st==="ok"?"green":"red")),19):"")+labs(o,s)};
/* 血管。st: ok plaque clot spasm wide dissect aneu　mus:1 で下に筋肉 */
D.kw_art=(t,s,o)=>{const st=o.st||"ok",k=o.back?1-seg(s,0):seg(s,0),Y=o.mus?140:170,H=44,cx=170,nar=st==="plaque"||st==="clot"?.62*(st==="clot"?1:k):st==="spasm"?.66*k:st==="wide"?.62-.34*k:0,bul=st==="aneu"?44*k:0,cl=st==="clot"?k:0;
  const w=(q,d)=>{const e=Math.exp(-((q-cx)*(q-cx))/(2*46*46));return Y+d*(H+((st==="spasm"?-H*nar:0)+bul)*e)},edge=d=>{let r="";for(let q=24;q<=316;q+=8)r+=(r?"L":"")+n(q)+" "+n(w(q,d));return r};
  let x=HB(o)+`<path d="M${edge(-1)}L316 ${n(w(316,1))}${edge(1).split("L").reverse().map(q=>"L"+q).join("")}Z" fill="#fdeef0" stroke="none"/>`+line("M"+edge(-1),WALL,16)+line("M"+edge(1),WALL,16)+line("M"+edge(-1),"#f2a0ab",7)+line("M"+edge(1),"#f2a0ab",7);
  if(nar&&st!=="spasm")x+=[-1,1].map(d=>`<path d="M84 ${Y+d*H*.86}Q${cx} ${n(Y+d*H*(.86-1.55*nar))} 256 ${Y+d*H*.86}Z" fill="#f0cf62" stroke="#a8862a" stroke-width="3"/>`).join("");
  if(st==="dissect"){const L=mix(0,230,k);x+=`<path d="M70 ${Y-H+3}Q${n(80+L*.5)} ${n(Y-H-26*k)} ${n(76+L)} ${Y-H+3}Q${n(80+L*.5)} ${n(Y-H+26*k)} 70 ${Y-H+3}Z" fill="#c62f42" stroke="#6d1420" stroke-width="3"/>`+arrow(56,Y-4,74,Y-H+16,INK,4)}
  if(cl)x+=g(cl,`<ellipse cx="${cx-6}" cy="${Y}" rx="42" ry="24" fill="#6d1420" stroke="${INK}" stroke-width="3"/>`);
  const N=st==="clot"&&k>.4?4:7,sp=st==="ok"||st==="wide"?.42:st==="dissect"||st==="aneu"?.3:mix(.42,.16,k);for(let i=0;i<N;i++){let u=(t*sp+i/N)%1;if(st==="clot"&&k>.4)u=.03+i*.09+.01*Math.sin(t*3+i);const q=mix(28,312,u),nw=1-Math.exp(-((q-cx)*(q-cx))/(2*50*50))*nar;x+=dot(q,Y+18*Math.sin(i*2.3)*nw*(nar?.8:1),nar>.5?6:7.5,RR,RRd,2)}
  const R=46,r2=st==="spasm"?R*(1-nar):st==="aneu"?R+10*k:R;x+=`<circle cx="396" cy="${Y}" r="${n(r2+13)}" fill="${WALL}"/><circle cx="396" cy="${Y}" r="${n(r2+8)}" fill="#f2a0ab"/><circle cx="396" cy="${Y}" r="${n(r2)}" fill="${nar&&st!=="spasm"?"#f0cf62":"#fdeef0"}"/>`+(nar&&st!=="spasm"?`<circle cx="402" cy="${Y+4}" r="${n(R*(1-nar))}" fill="${cl>.5?"#6d1420":"#fdeef0"}" stroke="#a8862a" stroke-width="2"/>`:"")+(st==="dissect"?g(k,`<path d="M396 ${Y-R}A${R} ${R} 0 0 1 ${396+R} ${Y}Q${396+R-26} ${Y-26} 396 ${Y-R}Z" fill="#c62f42" stroke="#6d1420" stroke-width="3"/>`):"");
  if(o.mus){const c=st==="clot"&&k>.6?"#8b8188":st==="plaque"&&k>.5||st==="spasm"&&k>.5?"#e3b3b0":MUS;x+=`<rect x="40" y="216" width="270" height="58" rx="24" fill="${c}" stroke="${INK}" stroke-width="3"/>`+face(110,246,30,st==="ok"||st==="wide"?1:-1)+T(214,252,st==="clot"&&k>.6?"筋肉が死んでいく":st==="ok"||st==="wide"?"筋肉は元気":"酸素が足りない",160,19,"#fff")}
  return x+tag(80,Y-74,"血管を横から",GRAY,15)+tag(396,Y-74,"切り口",GRAY,15)+(o.say?tag(240,o.mus?308:290,o.say,C(o.sc||(st==="ok"||st==="wide"?"green":"red")),19):"")+labs(o,s)};
/* ショック：ポンプとくだ。st: ok leak broke press wide */
D.kw_pump=(t,s,o)=>{const st=o.st||"ok",k=st==="ok"?0:seg(s,0),W=st==="wide"?mix(26,54,k):26,z=1+.1*beat(t,st==="broke"?.6:st==="ok"?1.1:1.8)*(st==="broke"?1-.7*k:1)-(st==="press"?.24*k:0),bp=Math.round(mix(120,62,k)),P=[[112,112],[372,112],[372,230],[112,230],[112,112]];
  const ring=`M112 112H372V230H112Z`;let x=HB(o)+line(ring,WALL,W+8)+line(ring,"#fdeef0",W);
  const N=st==="leak"?Math.round(mix(16,6,k)):16,v=st==="ok"?.12:mix(.12,.05,k);for(let i=0;i<N;i++){const u=(t*v+i/N)%1,a=along(P,u),j=st==="wide"?14*k*Math.sin(i*2.4):4*Math.sin(i*2);x+=dot(a[0]+(u>.35&&u<.5?j:0),a[1]+(u<.35||u>.5?j:0),7,RR,RRd,2)}
  if(st==="leak")for(let i=0;i<5;i++){const u=(t*.8+i/5)%1;x+=g(k*(1-u),`<path transform="translate(${n(236+(i%3-1)*12)} ${n(248+u*52)})" d="M0 -11Q10 3 0 9Q-10 3 0 -11Z" fill="${RR}" stroke="${RRd}" stroke-width="2"/>`)}
  x+=`<g transform="translate(112 170) scale(${z.toFixed(3)})"><path d="M0 58Q-76 6 -54 -34Q-24 -60 0 -24Q24 -60 54 -34Q76 6 0 58Z" fill="${st==="broke"&&k>.5?"#b9afb5":"#f28c9a"}" stroke="${INK}" stroke-width="4"/>${face(0,-4,34,k>.5?-1:1)}</g>`;
  if(st==="press")x+=g(k,arrow(20,170,56,170,PURPLE,8)+arrow(204,170,168,170,PURPLE,8));
  x+=`<circle cx="372" cy="172" r="38" fill="${k>.5?"#d9dcea":"#fde3cc"}" stroke="${INK}" stroke-width="4"/>`+face(372,172,34,k>.5?-1:1)+tag(372,238+(st==="wide"?14:0),"全身",GRAY,16)+`<g transform="translate(240 170)"><rect x="-54" y="-30" width="108" height="58" rx="14" fill="#fff" stroke="${k>.5?RED:GREEN}" stroke-width="4"/>${text(0,-8,"上の血圧",{s:14,c:GRAY})}${text(0,20,bp,{s:27,c:k>.5?RED:GREEN})}</g>`;
  return x+(o.say?tag(240,316,o.say,C(o.sc||(st==="ok"?"green":"red")),19):"")+labs(o,s)};
/* 胸の写真：心臓の幅 r=割合 */
D.kw_ctr=(t,s,o)=>{const k=seg(s,0),r=mix(.46,o.r||.6,k),w=300*r;return HB(o)+`<rect x="66" y="52" width="348" height="222" rx="26" fill="#2b2f3a"/><path d="M96 262Q84 120 168 78Q222 74 224 262Z" fill="#6d7482"/><path d="M384 262Q396 120 312 78Q258 74 256 262Z" fill="#6d7482"/>`+[0,1,2,3].map(i=>line(`M98 ${128+i*32}Q160 ${98+i*32} 222 ${120+i*32}M382 ${128+i*32}Q320 ${98+i*32} 258 ${120+i*32}`,"#8d94a3",5)).join("")+`<rect x="226" y="58" width="28" height="212" fill="#b9bec9"/><path d="M${n(258-w*.38)} 236Q${n(236-w*.3)} 150 240 132Q${n(262+w*.34)} 146 ${n(258+w*.62)} 226Q${n(258+w*.4)} 262 ${n(258-w*.38)} 236Z" fill="#f1f1f4" opacity=".95"/>`+line(`M${n(258-w*.38)} 206H${n(258+w*.62)}`,RED,5)+line("M90 262H390",SKY,5)+tag(258,190,"心臓の幅",RED,16)+tag(150,286,"胸の幅",BLUE,16)+tag(330,296,Math.round(r*100)+"％",r>.5?RED:GREEN,28)+labs(o,s)};
/* ===== 脳・神経 ===== */
const SPK=(x,y,z)=>`<path transform="translate(${n(x)} ${n(y)}) scale(${z||1})" d="M3 -17L-11 3H-2L-5 17L11 -4H2Z" fill="${YEL}" stroke="${BR}" stroke-width="2.5" stroke-linejoin="round"/>`;
const XX=(x,y,k,z=13)=>g(k,line(`M${n(x-z)} ${n(y-z)}L${n(x+z)} ${n(y+z)}M${n(x+z)} ${n(y-z)}L${n(x-z)} ${n(y+z)}`,"#fff",12)+line(`M${n(x-z)} ${n(y-z)}L${n(x+z)} ${n(y+z)}M${n(x+z)} ${n(y-z)}L${n(x-z)} ${n(y+z)}`,RED,7));
const SAY=(o,s,y,c)=>(o.say?tag(240,y||314,o.say,C(o.sc||c||"blue"),fit(o.say,430,19)):"")+labs(o,s);
/* 脳を左から見た図（向かって左が前）。hl:光る所 hurt:きずつく所 = front par temp occ cereb stem broca wern hippo hypo　nm:1 名前 */
const BRN="M72 186Q56 108 130 76Q210 38 300 60Q392 82 404 158Q408 206 368 218Q332 232 304 224Q262 248 200 244Q150 242 142 212Q96 222 72 186Z";
const LOB={front:["M30 20H232L214 162L148 196L140 262H30Z","#f9c9cf","前頭葉",128,128],par:["M232 20H346L352 164H214Z","#cfe3f7","頭頂葉",284,104],temp:["M214 162L148 196L136 276H322L352 228V164Z","#cdeccf","側頭葉",238,206],occ:["M346 20H450V270H330L352 228V164Z","#fbe3b0","後頭葉",376,150]};
D.kw_brain=(t,s,o)=>{const k=o.back?1-seg(s,0):seg(s,0),hl=o.hl||[],hu=o.hurt||[],P=.5+.5*Math.sin(t*4),on=q=>hl.includes(q),bad=q=>hu.includes(q);
  const sub=(q,sh,f,z)=>`<g>${sh.replace("FILL",bad(q)&&k>.5?"#a9a2aa":f)}</g>`+(on(q)?g(k*(.45+.4*P),sh.replace("FILL",YEL)):"");
  let x=HB(o)+sub("stem",`<path d="M262 226Q286 252 276 306H312Q318 252 326 222Z" fill="FILL" stroke="${INK}" stroke-width="4"/>`,"#e6d3f0")+sub("cereb",`<path d="M308 232Q344 208 388 220Q410 250 372 272Q328 284 308 252Z" fill="FILL" stroke="${INK}" stroke-width="4"/>`,"#e2d3c4")+line("M324 246Q354 234 388 240M326 260Q352 252 380 258",GRAY,2.5);
  x+=`<clipPath id="kwbr"><path d="${BRN}"/></clipPath><g clip-path="url(#kwbr)">`+Object.entries(LOB).map(([q,[d,f]])=>`<path d="${d}" fill="${bad(q)&&k>.5?"#a9a2aa":f}" stroke="#fff" stroke-width="5"/>`+(on(q)?g(k*(.4+.4*P),`<path d="${d}" fill="${YEL}"/>`):"")).join("")+line("M104 118Q134 104 150 128M132 90Q166 96 170 122M192 74Q190 104 206 118M258 74Q250 104 268 124M308 84Q300 110 318 128M176 214Q212 200 250 214M270 190Q300 180 322 196M378 114Q360 132 376 168","#b08a92",3)+`</g><path d="${BRN}" fill="none" stroke="${INK}" stroke-width="4.5"/>`;
  const pt=(q,a,b,l,lx,ly,c)=>on(q)||bad(q)?`<circle cx="${a}" cy="${b}" r="${n(17+(on(q)?2*P:0))}" fill="${bad(q)&&k>.5?"#8d858f":c}" stroke="${INK}" stroke-width="3.5"/>`+(bad(q)?XX(a,b,k,9):"")+g(k,tag(lx,ly,l,bad(q)?RED:INK,17)):"";
  x+=pt("broca",176,170,"ブローカ野",96,262,"#ff8f9c")+pt("wern",318,176,"ウェルニッケ野",392,304,"#7ec98a")+pt("hippo",232,216,"海馬",190,290,"#ffb84d")+pt("hypo",250,196,"視床下部",190,290,"#ffb84d");
  if(o.nm)x+=Object.values(LOB).map(([,,l,a,b])=>text(a,b+(l==="側頭葉"&&(on("hippo")||bad("hippo"))?-14:6),l,{s:21})).join("")+tag(410,292,"小脳",INK,17)+(on("hippo")||bad("hippo")?"":tag(214,o.say?286:306,"脳幹",INK,17));
  if(!hl.length&&!hu.length||1)x+=hu.filter(q=>LOB[q]).map(q=>XX(LOB[q][3],LOB[q][4]-(o.nm?34:0),k)).join("")+(bad("stem")?XX(292,268,k):"")+(bad("cereb")?XX(356,248,k):"");
  return x+tag(44,60,"前",GRAY,15)+tag(438,60,"後ろ",GRAY,15)+SAY(o,s,322,hu.length?"red":"blue")};
/* 運動の道の交叉。les: R L（きずついた脳の側）。向かって左が、本人の右 */
D.kw_cross=(t,s,o)=>{const k=o.les?seg(s,0):0,L=o.les,G="#b9b3bb";const wk=q=>L===q&&k>.5; // q側の脳が悪い
  let x=HB(o)+`<path d="M240 62Q168 50 152 104Q146 148 196 152Q226 154 240 146Z" fill="${wk("R")?G:"#f9c9cf"}" stroke="${INK}" stroke-width="4"/><path d="M240 62Q312 50 328 104Q334 148 284 152Q254 154 240 146Z" fill="${wk("L")?G:"#cfe3f7"}" stroke="${INK}" stroke-width="4"/><path d="M222 150H258L252 232H228Z" fill="#f3e6f5" stroke="${INK}" stroke-width="4"/>`;
  x+=`<path d="M206 228H274L268 300H212Z" fill="#fff" stroke="${GRAY}" stroke-width="3"/>`;
  const limb=(d,bad)=>{const X=q=>240+d*q,c=bad?"#cfcad2":"#fde3cc",sw=bad?0:10*Math.sin(t*3);return line(`M${X(34)} 238L${X(92)} 262L${n(X(132))} ${n(bad?296:240-sw)}`,INK,25)+line(`M${X(34)} 238L${X(92)} 262L${n(X(132))} ${n(bad?296:240-sw)}`,c,18)+line(`M${X(20)} 298L${X(26)} 330`,INK,25)+line(`M${X(20)} 298L${X(26)} 332`,c,18)};
  x+=limb(-1,wk("L"))+limb(1,wk("R"));
  const A=[[190,96],[232,166],[236,190],[246,206],[262,240],[332,262]],m=P=>P.map(([a,b])=>[480-a,b]),pl=(P,c,b)=>line("M"+P.map(q=>q.join(" ")).join("L"),b?"#8f8891":c,5,b?'stroke-dasharray="4 9"':"");
  x+=pl(A,RED,wk("R"))+pl(m(A),BLUE,wk("L"));
  if(!wk("R")){const a=along(A,(t*.45)%1);x+=SPK(a[0],a[1],.8)}if(!wk("L")){const a=along(m(A),(t*.45+.5)%1);x+=SPK(a[0],a[1],.8)}
  if(L)x+=XX(L==="R"?190:290,96,k,15);
  return x+tag(84,92,"右の脳",wk("R")?RED:INK,17)+tag(396,92,"左の脳",wk("L")?RED:INK,17)+tag(330,172,"延髄で交差",GRAY,15)+tag(70,218,"右の手足",wk("L")?RED:INK,16)+tag(410,218,"左の手足",wk("R")?RED:INK,16)+SAY(o,s,o.sy||322,L?"red":"blue")};
/* 神経の線維と髄鞘。st: ok demy bare cut */
D.kw_axon=(t,s,o)=>{const st=o.st||"ok",k=st==="ok"?0:seg(s,0),Y=166,b=st==="bare",de=st==="demy"?k:0;
  let x=HB(o)+line(`M100 ${Y}H392`,"#b98a63",18)+line(`M100 ${Y}H392`,"#ffe8cf",11)+line("M46 118L74 146M34 170L66 168M50 222L76 190M88 112L88 140",INK,7)+`<circle cx="88" cy="${Y}" r="36" fill="#ffe0c2" stroke="${INK}" stroke-width="4"/><circle cx="88" cy="${Y}" r="12" fill="#c58a5a"/>`;
  if(!b)for(let i=0;i<5;i++){const q=134+i*52,f=1-de*(i%2?.92:.7);x+=g(f,`<rect x="${q}" y="${Y-22}" width="42" height="44" rx="16" fill="#cfe3f7" stroke="${BLUE}" stroke-width="3.5"/>`)+(de>.4?g(de,line(`M${q+6} ${Y-30+(i%2)*4}l9 8M${q+26} ${Y+30}l9 -7`,BLUE,4)):"")}
  if(st==="cut")x+=`<rect x="250" y="${Y-16}" width="${n(22*k)}" height="32" fill="#fdf6ee"/>`+XX(261,Y-44,k);
  const v=b?.14:de>.4?.12:.42;let u=(t*v)%1;const stop=st==="cut"&&k>.4?.48:de>.4?.62:1;const nd=[108,129,181,233,285,337,392];
  if(u<stop){let q=108+u*284;if(!b&&de<.4&&st!=="cut"){const i=Math.min(5,Math.floor(u*6)),f=clamp((u*6-i)*1.6);q=mix(nd[i],nd[i+1],f);x+=SPK(q,Y-30*Math.sin(Math.PI*f),1.1)}else x+=g(1-clamp((u/stop-.75)*4)*(stop<1?1:0),SPK(q,Y,1))}
  const good=st==="ok"||b;x+=`<rect x="396" y="${Y-46}" width="66" height="92" rx="20" fill="${good||k<.5?"#e78b95":"#cbb9bd"}" stroke="${INK}" stroke-width="4"/>`+face(429,Y,30,good||k<.5?1:-1);
  if(o.nm)x+=tag(88,Y+66,"神経細胞",INK,16)+(b?"":tag(258,Y+58,"髄鞘（カバー）",BLUE,16))+tag(428,Y+74,"筋肉など",INK,16);
  return x+SAY(o,s,290,good?"green":"red")};
/* シナプス（合図の受けわたし）。st: ok low block keep　m:伝達物質 a:出す側 b:受けとる側 */
D.kw_syn=(t,s,o)=>{const st=o.st||"ok",k=st==="ok"?0:seg(s,0),low=st==="low"||st==="keep"&&o.few,N=st==="low"?Math.round(mix(12,3,k)):st==="keep"?Math.round(mix(4,13,k)):12,sad=(st==="low"||st==="block")&&k>.5;
  let x=HB(o)+`<path d="M196 44H284V84Q356 92 356 128Q352 158 240 158Q128 158 124 128Q124 92 196 84Z" fill="#ffe0c2" stroke="${INK}" stroke-width="4"/>`+[[166,122],[204,132],[240,136],[278,132],[314,122]].map(([a,b],i)=>g(st==="low"&&i%2?1-k:1,`<circle cx="${a}" cy="${b}" r="14" fill="#fff" stroke="#b98a63" stroke-width="3"/>`+[[-4,-3],[5,0],[-1,6]].map(([c,d])=>dot(a+c,b+d,3,RED,RED,0)).join(""))).join("");
  x+=`<path d="M92 226H388V262Q388 292 356 292H124Q92 292 92 262Z" fill="${sad?"#d5ccd2":"#f4b9bf"}" stroke="${INK}" stroke-width="4"/>`+face(240,262,38,sad?-1:1)+[136,188,240,292,344].map(q=>`<path d="M${q-15} 214V226H${q+15}V214" fill="none" stroke="${GREEN}" stroke-width="6" stroke-linecap="round"/>`).join("");
  for(let i=0;i<N;i++){const u=(t*(st==="keep"?.28:.42)+i/N+.13*(i%3))%1,a=136+((i*2)%5)*52+4*Math.sin(i),stp=st==="block"&&k>.5&&(i*2)%5!==2;const y=stp?162+30*Math.sin(Math.PI*u):mix(162,214,clamp(u*1.5));x+=dot(a+(stp?10*u:0),y,6,RED,"#7d1420",1.5,u>.85?.4:1)}
  if(st==="block")x+=[136,188,292,344].map(q=>g(k,line(`M${q} 190V204M${q} 204L${q-12} 218M${q} 204L${q+12} 218`,PURPLE,7))).join("");
  return x+tag(68,108,o.a||"出す側",INK,16)+tag(436,250,o.b||"受ける側",INK,fit(o.b||"受ける側",86,16))+(o.m?tag(418,186,o.m,RED,fit(o.m,92,15)):"")+(st==="block"?g(k,tag(66,196,"じゃまする抗体",PURPLE,14)):"")+SAY(o,s,318,sad?"red":"green")};
/* 頭の中（前から見た切り口）。st: ok swell edh sdh csdh tumor bleed infarct hydro hern sah shrink */
D.kw_skull=(t,s,o)=>{const st=o.st||"ok",k=st==="ok"?0:o.back?1-seg(s,0):seg(s,0),mass=/edh|sdh|csdh|tumor|bleed|hern/.test(st),sh=mass?20*k:0,vz=st==="hydro"?1+1.5*k:st==="shrink"?1+.9*k:st==="swell"?1-.5*k:1,bz=st==="shrink"?1-.12*k:st==="swell"?1+.05*k:1,cy=172;
  let x=HB(o)+`<path d="M206 272H274L268 330H212Z" fill="#f0e3d2" stroke="${INK}" stroke-width="4"/><ellipse cx="240" cy="${cy}" rx="140" ry="120" fill="#fff6e4" stroke="${INK}" stroke-width="4"/><ellipse cx="240" cy="${cy}" rx="124" ry="105" fill="${st==="sah"?mixc(k):"#e4f1fa"}" stroke="#d3bf98" stroke-width="5"/>`;
  x+=`<g transform="translate(240 ${cy}) scale(${n(bz*100)/100}) translate(-240 -${cy})"><path d="M${n(238+sh*.8)} 74Q128 66 122 170Q124 262 ${n(238+sh*.4)} 266Z" fill="#f9d3d6" stroke="${PKL}" stroke-width="4"/><path d="M${n(242+sh*.8)} 74Q352 66 358 170Q356 262 ${n(242+sh*.4)} 266Z" fill="#f9d3d6" stroke="${PKL}" stroke-width="4"/>`+line("M150 116Q172 120 168 142M138 176Q162 172 170 190M160 226Q176 212 194 224M330 116Q308 120 312 142M342 176Q318 172 310 190M320 226Q304 212 286 224M196 88Q198 108 212 112M284 88Q282 108 268 112",PKL,3)+`<path d="M${n(236+sh)} 150Q${n(236-28*vz+sh)} ${n(134-10*vz)} ${n(236-34*vz+sh)} ${n(150+14*vz)}Q${n(236-12*vz+sh)} ${n(172+6*vz)} ${n(236+sh)} 184Z" fill="${SKY}"/><path d="M${n(244+sh)} 150Q${n(244+28*vz+sh*.6)} ${n(134-10*vz)} ${n(244+34*vz+sh*.6)} ${n(150+14*vz)}Q${n(244+12*vz+sh)} ${n(172+6*vz)} ${n(244+sh)} 184Z" fill="${SKY}"/></g>`+`<path d="M222 246H258L254 318H226Z" fill="#ecd6ee" stroke="${INK}" stroke-width="3.5"/>`;
  if(st==="edh")x+=g(k,`<path d="M134 122Q${n(134+84*k)} 158 124 212Q108 166 134 122Z" fill="#a81d30" stroke="#5e0f1b" stroke-width="3"/>`);
  if(st==="sdh"||st==="csdh")x+=g(k,`<path d="M212 70Q112 76 116 178Q120 238 164 260Q${n(130+20*k)} 220 ${n(132+18*k)} 172Q${n(134+18*k)} 100 212 70Z" fill="${st==="csdh"?"#8a5a3c":"#a81d30"}" stroke="#5e0f1b" stroke-width="3"/>`);
  if(st==="tumor")x+=g(k,`<path d="M168 130q26 -22 46 0q26 10 10 34q-4 26 -32 18q-34 6 -34 -22q-6 -20 10 -30Z" fill="#9b7bc4" stroke="#4e3a78" stroke-width="3.5"/>`);
  if(st==="bleed"||st==="hern")x+=g(k,`<ellipse cx="186" cy="184" rx="${n(36*k)}" ry="${n(30*k)}" fill="${o.ct?"#fff":"#a81d30"}" stroke="${o.ct?"#fff":"#5e0f1b"}" stroke-width="3"/>`);
  if(st==="infarct")x+=g(k,`<path d="M126 150Q124 210 156 236L212 190Q200 156 126 150Z" fill="${o.ct?"#2b2b31":"#8f8a96"}" opacity=".9"/>`);
  if(st==="hern")x+=g(k,arrow(240,206,240,250+6*Math.sin(t*4),PURPLE,9)+arrow(212,130,256,130,PURPLE,7));
  if(st==="sah")x+=g(k,line("M122 196Q130 262 200 272H282Q350 262 358 196M150 116Q172 120 168 142M330 116Q308 120 312 142M196 88Q198 108 212 112M284 88Q282 108 268 112M160 226Q176 212 194 224M320 226Q304 212 286 224M240 230V270","#b3132a",11));
  if(st==="swell")x+=g(k,[[150,110,-1,-1],[330,110,1,-1],[132,190,-1,0],[348,190,1,0]].map(([a,b,c,d])=>arrow(a-c*30,b-d*24,a+c*(4+3*Math.sin(t*4)),b+d*4,RED,7)).join(""));
  if(st==="shrink")x+=g(k,[[204,110],[286,204],[180,214],[300,120]].map(([a,b])=>`<path transform="translate(${a} ${b})" d="M0 -8L3 -3L9 -2L4 3L6 9L0 6L-6 9L-4 3L-9 -2L-3 -3Z" fill="#c58a2c"/>`).join(""));
  if(o.ct)x=x.replace(/#f9d3d6/g,"#8d9097").replace(new RegExp(PKL,"g"),"#5f6269").replace(/#fff6e4/g,"#f4f4f4").replace(/#e4f1fa/g,"#4a4c52").replace(new RegExp(SKY,"g"),"#3a3c42").replace(/#ecd6ee/g,"#a4a6ac");
  if(o.nm)x+=tag(412,82,"頭蓋骨",INK,16)+tag(412,250,"脳室（髄液）",BLUE,14)+tag(330,306,"脳幹",INK,16)+line("M366 250L276 168",BLUE,2.5);
  return x+SAY(o,s,o.sy||322,st==="ok"?"green":"red")};
const mixc=k=>k>.5?"#e08a94":"#e4f1fa";
/* 両目。向かって左が本人の右目。r,l=瞳孔mm　gx,gy=向き（gxr,gyr,gxl,gyl で別べつ） lidr,lidl=まぶたの下がり light:光 */
D.kw_eyes=(t,s,o)=>{const k=seg(s,0),k2=o.light?seg(s,1):0;let x=HB(o);
  [["r",136],["l",344]].forEach(([q,cx],i)=>{const cy=168,base=3.5,mm=mix(base,o[q]==null?base:o[q],k),m2=o.light&&!(o.no||"").includes(q)?mix(mm,2.2,k2):mm,gx=(o["gx"+q]==null?o.gx||0:o["gx"+q])*30*k,gy=(o["gy"+q]==null?o.gy||0:o["gy"+q])*18*k,ld=(o["lid"+q]||0)*k,id="kwe"+q+n(ld*100),op=`M${cx-88} ${cy}Q${cx} ${cy-84} ${cx+88} ${cy}Q${cx} ${cy+76} ${cx-88} ${cy}Z`;
    x+=`<clipPath id="${id}"><path d="${op}"/></clipPath><path d="${op}" fill="#fff"/><g clip-path="url(#${id})"><circle cx="${n(cx+gx)}" cy="${n(cy+gy)}" r="36" fill="#8a5a3c" stroke="#4e3120" stroke-width="4"/><circle cx="${n(cx+gx)}" cy="${n(cy+gy)}" r="${n(m2*4.6)}" fill="#111"/><circle cx="${n(cx+gx-10)}" cy="${n(cy+gy-12)}" r="6" fill="#fff"/><rect x="${cx-92}" y="${cy-90}" width="184" height="${n(90-52+ld*82)}" fill="#fde3cc"/>${line(`M${cx-92} ${n(cy-52+ld*82)}H${cx+92}`,"#b98a63",ld>.1?5:0)}</g><path d="${op}" fill="none" stroke="${INK}" stroke-width="5"/>`+line(`M${cx-66} ${n(88+ld*8)}Q${cx} ${n(62+ld*8)} ${cx+66} ${n(88+ld*8)}`,"#5b4a3f",9);
    if(o.mm)x+=tag(cx,252,n(m2)+"mm",m2<=2.05||m2>=5?RED:GREEN,20)});
  if(o.light&&k2>0)x+=g(k2,line("M136 118V96M344 118V96",YEL,8)+text(240,120,em("🔦"),{s:40}));
  const ty=o.mm?286:266;return x+tag(136,ty,o.lr||"右目",GRAY,16)+tag(344,ty,o.ll||"左目",GRAY,16)+SAY(o,s,o.sy||318)};
/* 顔のまひ（向かって右＝本人の左が、まひ）。st: ok per cen */
D.kw_face=(t,s,o)=>{const st=o.st||"ok",k=st==="ok"?0:seg(s,0),up=st==="per"?k:0;let x=HB(o)+`<path d="M130 160Q130 58 240 56Q350 58 350 160Q350 290 240 300Q130 290 130 160Z" fill="#fde3cc" stroke="${INK}" stroke-width="4"/><path d="M126 150Q120 48 240 46Q360 48 354 150Q330 84 240 82Q150 84 126 150Z" fill="#5b4a3f"/>`;
  x+=line("M168 106Q196 98 226 108M172 118Q198 110 226 120","#b97b57",4)+g(1-up,line("M312 106Q284 98 254 108M308 118Q282 110 254 120","#b97b57",4));
  x+=line("M168 140Q196 124 222 138","#5b4a3f",8)+line(`M258 ${n(138+up*8)}Q284 ${n(124+up*18)} 312 ${n(140+up*10)}`,"#5b4a3f",8);
  const bl=Math.sin(t*1.7)>.8?1:0;x+=bl?line("M176 170Q196 180 216 170",INK,5):`<ellipse cx="196" cy="168" rx="17" ry="13" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="196" cy="168" r="8" fill="${INK}"/>`;
  x+=bl&&up<.5?line("M264 170Q284 180 304 170",INK,5):`<ellipse cx="284" cy="168" rx="${n(17+2*up)}" ry="${n(13+4*up)}" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="284" cy="${n(168-(bl?6:0))}" r="8" fill="${INK}"/>`;
  x+=line("M240 176Q228 210 244 214","#b97b57",4)+line(`M188 ${n(240-6*k)}Q222 262 240 ${n(256+2*k)}Q268 ${n(262+4*k)} 292 ${n(240+26*k)}`,WALL,8)+g(k,line("M262 222Q280 226 292 218","#fde3cc",5));
  if(st!=="ok")x+=g(k,tag(418,110,st==="per"?"しわが寄らない":"しわは寄る",st==="per"?RED:GREEN,15)+(st==="per"?tag(420,170,"閉じにくい",RED,15):"")+tag(418,250,"口が下がる",RED,15));
  return x+SAY(o,s,322,st==="ok"?"green":"red")};
/* 目の断面（向かって左が前）。st: ok near cata glau angle detach gas　nm:1 名前 */
D.kw_eyeball=(t,s,o)=>{const st=o.st||"ok",k=st==="ok"?0:seg(s,0),cx=262,cy=170,R=104,lw=st==="near"?mix(15,24,k):15,pu=st==="near"?mix(26,17,k):st==="angle"?mix(20,34,k):24;
  const fx=cx+R-4;let I=line(`M${cx+R-6} ${cy+22}L${cx+R+58} ${cy+34}`,INK,26)+line(`M${cx+R-10} ${cy+22}L${cx+R+58} ${cy+34}`,st==="glau"&&k>.5?"#a9a2aa":"#ffd98a",18)+`<path d="M${cx-80} ${cy-66}Q${cx-146} ${cy} ${cx-80} ${cy+66}" fill="#e4f3fb" stroke="${BLUE}" stroke-width="5"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="#fffdf8" stroke="${INK}" stroke-width="5"/><path d="M${cx-80} ${cy-66}Q${cx-128} ${cy} ${cx-80} ${cy+66}Q${cx-104} ${cy} ${cx-80} ${cy-66}Z" fill="#e4f3fb"/>`;
  I+=`<path d="M${cx-46} ${cy-88}A${R-6} ${R-6} 0 1 1 ${cx-46} ${cy+88}" fill="none" stroke="#e58a93" stroke-width="7"/>`;
  if(st==="detach"){I+=`<path d="M${cx+30} ${cy-93}Q${n(cx+88-70*k)} ${n(cy-60+20*k)} ${cx+97} ${cy-8}" fill="#cfe3f7" stroke="${RED}" stroke-width="7"/>`}
  if(st==="gas")I+=g(k,`<path d="M${cx+22} ${cy-94}A${R-10} ${R-10} 0 0 1 ${cx+22} ${cy+94}Q${cx+44} ${cy} ${cx+22} ${cy-94}Z" fill="#dff1fb" stroke="${SKY}" stroke-width="4"/>`+[0,1,2].map(i=>arrow(cx+44,cy-46+i*46,cx+80+4*Math.sin(t*3),cy-46+i*46,BLUE,5)).join(""));
  I+=line(`M${cx-74} ${cy-70}L${n(cx-64)} ${n(cy-pu)}M${cx-74} ${cy+70}L${n(cx-64)} ${n(cy+pu)}`,"#8a5a3c",11)+`<ellipse cx="${n(cx-44-(st==="angle"?8*k:0))}" cy="${cy}" rx="${n(lw)}" ry="44" fill="${st==="cata"?(k>.5?"#d8d2c4":"#eaf6fd"):"#eaf6fd"}" stroke="${BLUE}" stroke-width="4"/>`+line(`M${cx-44} ${cy-46}L${cx-56} ${cy-72}M${cx-44} ${cy+46}L${cx-56} ${cy+72}`,PKL,5);
  if(!/gas/.test(st)){const fade=st==="cata"?1-.75*k:1;I+=[-1,0,1].map(d=>line(`M20 ${cy+d*(st==="near"?2+10:16)}L${cx-46} ${cy+d*16}`,YEL,5)+g(fade,line(`M${cx-40} ${cy+d*16}L${fx} ${cy}`,YEL,5))).join("")}
  if(st==="glau"||st==="angle")I+=g(k,[[0,-1],[.7,-.7],[.7,.7],[0,1]].map(([a,b])=>arrow(cx+a*46,cy+b*46,cx+a*(82+3*Math.sin(t*4)),cy+b*(82+3*Math.sin(t*4)),RED,6)).join(""));
  let x=HB(o)+(st==="gas"?`<g transform="translate(${n(cx*.16*k)} ${n(cy*.16*k+16*k)}) scale(${n((1-.16*k)*100)/100}) rotate(${n(-90*k)} ${cx} ${cy})">${I}</g>`:I);
  if(o.nm)x+=tag(66,84,"角膜",BLUE,16)+line("M88 94L132 132",BLUE,2.5)+tag(66,270,"虹彩",BR,16)+line("M88 262L186 222",BR,2.5)+tag(190,308,"水晶体",BLUE,16)+line("M196 294L214 214",BLUE,2.5)+tag(420,84,"網膜",RED,16)+line("M398 92L356 122",RED,2.5)+tag(424,254,"視神経",BR,16);
  if(st==="angle")x+=g(k,tag(76,84,"水の出口がふさがる",RED,14)+line("M100 98L176 104",RED,3));
  return x+SAY(o,s,o.sy||318,st==="ok"||st==="near"||st==="gas"?"blue":"red")};
/* 耳（向かって左が外）。st: ok cond sens bppv men　nm:1 名前 */
D.kw_ear=(t,s,o)=>{const st=o.st||"ok",k=st==="ok"?0:seg(s,0),Y=196;let x=HB(o)+`<rect x="236" y="70" width="180" height="190" rx="34" fill="#f1e8f8"/>`+line(`M72 ${Y-22}H176M72 ${Y+22}H176`,"#d9a07c",9)+`<path d="M74 ${Y-24}Q66 96 36 110Q4 132 18 ${Y}Q22 250 52 262Q70 258 74 ${Y+24}Z" fill="#fde3cc" stroke="${INK}" stroke-width="4"/>`+`<path d="M182 ${Y-36}H238V${Y+36}H182Z" fill="#e4f3fb" stroke="#d9a07c" stroke-width="4"/>`+line(`M180 ${Y-34}Q${n(188+2*Math.sin(t*12))} ${Y} 180 ${Y+34}`,st==="cond"&&k>.5?RED:"#c0566a",7);
  if(st==="cond")x+=g(k,line(`M181 ${Y-12}L190 ${Y+12}`,"#e4f3fb",9));
  x+=line(`M190 ${Y}L206 ${Y-14}L220 ${Y-2}L236 ${Y}`,BR,8)+[[206,Y-14],[220,Y-2]].map(([a,b])=>dot(a,b,6,"#ffe8cf",BR,3)).join("");
  let sp="M250 196";for(let i=0;i<=44;i++){const a=i*.3,r=46-i*.95;sp+="L"+n(306-r*Math.cos(a))+" "+n(204-r*Math.sin(a)*.9)}x+=line(sp,st==="sens"&&k>.5?"#a9a2aa":PURPLE,12)+line(sp,st==="sens"&&k>.5?"#ddd8df":"#e2d3f5",5);
  [[288,112,0],[322,104,40],[350,130,90]].forEach(([a,b,r])=>x+=`<ellipse cx="${a}" cy="${b}" rx="17" ry="28" transform="rotate(${r} ${a} ${b})" fill="${st==="men"&&k>.3?"#bfe0f5":"none"}" stroke="${PURPLE}" stroke-width="7"/>`);
  x+=line("M350 200Q400 190 462 208",INK,18)+line("M350 200Q400 190 462 208",st==="sens"&&k>.5?"#cfcad2":"#ffd98a",11);
  const lim=st==="cond"&&k>.4?.34:st==="sens"&&k>.4?.62:1;for(let i=0;i<3;i++){const u=(t*.32+i/3)%1;if(u>lim)continue;const q=u<.62?mix(24,262,u/.62):mix(262,450,(u-.62)/.38);u<.3?x+=line(`M${n(q)} ${Y-12}q9 12 0 24`,BLUE,5):x+=u<.62?dot(q,Y-6,6,BLUE,BLUE,0):SPK(q,200,.7)}
  if(st==="bppv")for(let i=0;i<5;i++){const a=t*1.6+i*.3;x+=g(k,dot(288+17*Math.cos(a),112+28*Math.sin(a),5,"#fff",INK,2.5))}
  if(st==="cond")x+=XX(181,Y-52,k,10);if(st==="sens")x+=XX(306,204,k,14);if(st==="men")x+=g(k,[[262,150],[396,150]].map(([a,b],i)=>arrow(i?376:282,b,a,b,BLUE,6)).join(""));
  if(o.nm)x+=tag(46,290,"外耳",INK,16)+tag(180,130,"鼓膜",RED,16)+line("M180 144V160",RED,2.5)+tag(212,256,"耳小骨",BR,16)+tag(312,274,"蝸牛",PURPLE,16)+tag(404,92,"半規管",PURPLE,16)+tag(432,240,"神経",BR,16);
  return x+SAY(o,s,316,st==="ok"?"blue":"red")};
/* からだと、せきずいの高さ。lv: C2 C4 C5 C6 T4 T6 T10 L1　cut:1 で、その下がまひ　band:1 で高さの線　tags */
const LVY={C2:94,C4:106,C5:114,C6:122,T4:142,T6:158,T10:186,L1:212,S2:232};
D.kw_cord=(t,s,o)=>{const k=seg(s,0),y=LVY[o.lv]||0,cx=128,B=f=>`<g fill="${f}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"><path d="M${cx-46} 118L${cx-76} 214L${cx-60} 220L${cx-36} 156L${cx-34} 222L${cx-32} 326H${cx-6}L${cx} 246L${cx+6} 326H${cx+32}L${cx+34} 222L${cx+36} 156L${cx+60} 220L${cx+76} 214L${cx+46} 118Q${cx} 100 ${cx-46} 118Z"/></g>`;
  let x=HB(o)+B("#fde3cc");if(o.cut&&y)x+=`<clipPath id="kwcd${o.lv}"><rect x="0" y="${n(mix(340,y,k))}" width="260" height="340"/></clipPath><g clip-path="url(#kwcd${o.lv})">${B("#c9c4cd")}</g>`;
  x+=`<circle cx="${cx}" cy="68" r="32" fill="#fde3cc" stroke="${INK}" stroke-width="4"/>`+face(cx,68,28,o.cut?0:1);
  for(let i=0;i<17;i++){const q=100+i*8.4,below=o.cut&&k>.5&&q>y;x+=`<rect x="${cx-6}" y="${n(q-3)}" width="12" height="6" rx="2" fill="${below?"#8f8891":"#ffd98a"}" stroke="${INK}" stroke-width="1.5"/>`}
  const lim=o.cut&&k>.5?y:242;for(let i=0;i<2;i++){const u=(t*.7+i/2)%1,q=mix(92,244,u);if(q<lim-4)x+=SPK(cx,q,.6)}
  if(o.cut)x+=XX(cx,y,k,10);if(o.band)x+=g(k,line(`M${cx-62} ${y}H${cx+62}`,RED,7));
  const G=o.tags||[],h=Math.min(56,230/G.length);return x+G.map((q,i)=>g(seg(s,i),`<rect x="226" y="${n(66+i*h)}" width="236" height="42" rx="21" fill="#fff" stroke="${COL[i%5]}" stroke-width="3.5"/>`+T(344,n(94+i*h),q,214,20,COL[i%5]))).join("")+SAY(o,s,320)};
/* 脳室ドレナージの高さ。st: ok low high clamp */
D.kw_evd=(t,s,o)=>{const st=o.st||"ok",k=st==="ok"?0:seg(s,0),Z=204,h=st==="low"?mix(150,238,k):st==="high"?mix(150,84,k):150,cl=st==="clamp"&&k>.5,v=cl||st==="high"&&k>.5?0:st==="low"&&k>.5?1.6:.6;
  let x=HB(o)+`<rect x="24" y="250" width="250" height="24" rx="8" fill="#a8c4e0" stroke="${INK}" stroke-width="3.5"/><path d="M34 250L58 214H128V250Z" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M132 214H274V250H122Z" fill="#7fb7a2" stroke="${INK}" stroke-width="4"/><circle cx="106" cy="196" r="38" fill="#fde3cc" stroke="${INK}" stroke-width="4"/>`+line("M72 180Q80 152 116 158","#5b4a3f",13)+line("M108 198q9 -11 13 0q1 10 -9 12",INK,3.5)+line(`M122 ${Z}H462`,RED,3,'stroke-dasharray="8 7"')+tag(262,Z+22,"耳の穴の高さ＝0",RED,15);
  const H=`M106 158V74H340V${n(h-18)}`;x+=line(H,INK,11)+line(H,v?"#bfe0f5":"#e8e4df",6)+line("M400 60V300",GRAY,7)+`<rect x="318" y="${n(h-20)}" width="44" height="58" rx="10" fill="#fff" stroke="${INK}" stroke-width="4"/>${line(`M362 ${n(h+6)}H400`,GRAY,6)}<rect x="322" y="${n(h+16-(st==="low"?14*k:0))}" width="36" height="${n(18+(st==="low"?14*k:0))}" rx="6" fill="${SKY}"/>`;
  if(v)for(let i=0;i<(v>1?3:1);i++){const u=(t*v+i/3)%1;x+=dot(340,h-14+u*28,4.5,SKY,BLUE,1.5)}
  if(cl)x+=`<rect x="206" y="58" width="44" height="32" rx="7" fill="${RED}" stroke="${INK}" stroke-width="3.5"/>`+text(228,80,"閉",{s:18,c:"#fff"});
  return x+SAY(o,s,316,st==="ok"||st==="clamp"?"green":"red")};
/* 薬の効きめの波。st: ok off dysk */
D.kw_dopa=(t,s,o)=>{const st=o.st||"ok",k=st==="ok"?0:seg(s,0),f=u=>{const p=(u*3)%1,a=st==="off"?mix(.62,.62*Math.exp(-3*p)+.12,k):st==="dysk"?mix(.55,.5+.44*Math.sin(Math.PI*p),k):.55;return .1+a+.05*Math.sin(Math.PI*p)};
  let d="";for(let i=0;i<=90;i++){const u=i/90;d+=(i?"L":"M")+n(66+u*376)+" "+n(272-f(u*.999)*190)}
  let x=HB(o)+`<rect x="66" y="70" width="376" height="58" fill="#fde2e4"/><rect x="66" y="128" width="376" height="76" fill="#e2f3e6"/><rect x="66" y="204" width="376" height="68" fill="#e6e6ee"/>`+line("M66 60V272H452",INK,4)+line(d,PURPLE,7);
  const u=(t*.12)%1,X=66+u*376,Y=272-f(u*.999)*190;x+=[0,1,2].map(i=>text(76+i*125,298,em("💊"),{s:24})).join("")+`<circle cx="${n(X)}" cy="${n(Y)}" r="17" fill="#fde3cc" stroke="${INK}" stroke-width="3.5"/>`+face(X,Y,15,Y>204||Y<128?-1:1);
  return x+tag(366,86,"効きすぎ：勝手に動く",RED,14)+tag(382,146,"ちょうどよい",GREEN,14)+tag(372,256,"切れる：動けない",GRAY,14)+SAY(o,s,324,st==="ok"?"green":"red")};
/* ===== 消化器 ===== */
/* おなかの地図。hl:光らせる hurt:傷める nm:1 名前。eso sto duo si asc tra des sig rec liv gb pan app */
const GI={liv:['<path d="M150 118Q196 92 262 112Q268 134 226 148Q176 174 152 168Q140 142 150 118Z" fill="FILL" stroke="#24232b" stroke-width="3"/>',"#c98a6b","肝臓",96,128],
eso:['<path d="M236 46V110Q238 122 252 124" fill="none" stroke="#24232b" stroke-width="17"/><path d="M236 46V110Q238 122 252 124" fill="none" stroke="FILL" stroke-width="11"/>',"#f3b9a8","食道",186,66],
sto:['<path d="M246 116Q286 92 304 124Q312 170 264 184Q238 190 226 178Q250 170 254 150Q256 134 246 126Z" fill="FILL" stroke="#24232b" stroke-width="3"/>',"#f7a9a0","胃",356,128],
pan:['<path d="M222 186Q262 176 306 170Q312 180 300 188Q254 204 224 206Z" fill="FILL" stroke="#24232b" stroke-width="3"/>',"#f5d27a","膵臓",372,172],
duo:['<path d="M228 176Q204 178 206 198Q208 216 234 214" fill="none" stroke="#24232b" stroke-width="16"/><path d="M228 176Q204 178 206 198Q208 216 234 214" fill="none" stroke="FILL" stroke-width="10"/>',"#f0c08a","十二指腸",112,192],
gb:['<ellipse cx="188" cy="168" rx="11" ry="16" transform="rotate(20 188 168)" fill="FILL" stroke="#24232b" stroke-width="3"/>',"#7ec98a","胆のう",108,164],
si:['<path d="M200 226H278Q290 234 278 242H204Q192 250 204 258H276Q288 266 276 274H212" fill="none" stroke="#24232b" stroke-width="17" stroke-linejoin="round" stroke-linecap="round"/><path d="M200 226H278Q290 234 278 242H204Q192 250 204 258H276Q288 266 276 274H212" fill="none" stroke="FILL" stroke-width="11" stroke-linejoin="round" stroke-linecap="round"/>',"#f9cdd2","小腸",90,238],
asc:['<path d="M170 278V214" fill="none" stroke="#24232b" stroke-width="25" stroke-linecap="round"/><path d="M170 278V214" fill="none" stroke="FILL" stroke-width="19" stroke-linecap="round"/>',"#d9a3c4","上行結腸",92,270],
tra:['<path d="M170 210Q240 222 310 206" fill="none" stroke="#24232b" stroke-width="23" stroke-linecap="round"/><path d="M170 210Q240 222 310 206" fill="none" stroke="FILL" stroke-width="17" stroke-linecap="round"/>',"#d9a3c4","横行結腸",386,206],
des:['<path d="M312 210V268" fill="none" stroke="#24232b" stroke-width="23" stroke-linecap="round"/><path d="M312 210V268" fill="none" stroke="FILL" stroke-width="17" stroke-linecap="round"/>',"#d9a3c4","下行結腸",386,240],
sig:['<path d="M312 268Q310 290 284 288Q262 286 250 292" fill="none" stroke="#24232b" stroke-width="21" stroke-linecap="round"/><path d="M312 268Q310 290 284 288Q262 286 250 292" fill="none" stroke="FILL" stroke-width="15" stroke-linecap="round"/>',"#d9a3c4","S状結腸",384,274],
rec:['<path d="M242 290V312" fill="none" stroke="#24232b" stroke-width="22" stroke-linecap="round"/><path d="M242 290V312" fill="none" stroke="FILL" stroke-width="16" stroke-linecap="round"/>',"#c98ab0","直腸",176,304],
app:['<path d="M172 288Q176 304 188 302" fill="none" stroke="#24232b" stroke-width="13" stroke-linecap="round"/><path d="M172 288Q176 304 188 302" fill="none" stroke="FILL" stroke-width="8" stroke-linecap="round"/>',"#c98ab0","虫垂",116,300]};
D.kw_gi=(t,s,o)=>{const k=seg(s,0),hl=o.hl||[],hu=o.hurt||[],P=.5+.5*Math.sin(t*4),dim=hl.length+hu.length>0;
  let x=HB(o)+`<path d="M132 84Q134 60 200 56L214 40H262L276 56Q342 60 346 84L340 200Q338 262 350 330H128Q142 262 138 200Z" fill="#fde9d8" stroke="#d9b697" stroke-width="4"/>`;
  for(const q of["eso","si","duo","pan","sto","app","asc","des","sig","rec","tra","liv","gb"]){const[a,c]=GI[q],bad=hu.includes(q),on=hl.includes(q);x+=(q==="tra"&&(hl.concat(hu).some(z=>["pan","duo"].includes(z)))?`<g opacity=".25">`:`<g opacity="${dim&&!bad&&!on?.45:1}">`)+a.replace(/FILL/g,bad&&k>.4?"#e2374a":on?YEL:c)+"</g>"+(bad||on?g(.35*P*k,a.replace(/FILL/g,"#fff")):"")}
  const L=o.nm===1&&!dim?["liv","sto","pan","si","asc","des","rec","eso"]:hl.concat(hu);L.forEach(q=>{const d=GI[q];x+=g(dim?k:1,tag(d[3]<240?Math.min(d[3],100):Math.max(d[3],392),d[4],d[2],hu.includes(q)?RED:INK,16))});
  return x+SAY(o,s,322,hu.length?"red":"blue")};
/* 腸のくだ。st: ok fast(下痢) stop(麻痺) block(つまる) strang(ねじれて血が止まる) dry(便秘) leak(つなぎ目のもれ) dump(一気に落ちる) */
D.kw_gut=(t,s,o)=>{const st=o.st||"ok",k=st==="ok"?0:seg(s,0),mv=st==="stop"?.03:st==="fast"||st==="dump"?1.7:st==="block"||st==="strang"?.25:st==="dry"?.12:.55,Y=172;
  const swell=st==="block"||st==="strang"?k:0,W=x=>{const u=(x-40)/400,p=st==="stop"?0:Math.sin(u*12-t*mv*7)*8*(1-swell*.6);let w=46+p*(st==="ok"||st==="fast"?1:.5);if(st==="stop")w=46+16*k;if(swell)w=x<270?46+26*k:mix(46,24,k);if((st==="block")&&Math.abs(x-280)<26)w=mix(w,12,k);if(st==="strang"&&Math.abs(x-280)<20)w=mix(w,7,k);return w};
  const xs=[];for(let x=40;x<=440;x+=8)xs.push(x);const c=st==="strang"&&k>.5?"#8a5a86":"#f9cdd2",d="M"+xs.map(x=>x+" "+n(Y-W(x))).join("L")+"L"+xs.slice().reverse().map(x=>x+" "+n(Y+W(x))).join("L")+"Z";
  let x=HB(o)+`<path d="${d}" fill="${c}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`+xs.filter((_,i)=>i%6===3).map(q=>line(`M${q} ${n(Y-W(q)+3)}q5 9 0 17M${q} ${n(Y+W(q)-3)}q5 -9 0 -17`,st==="strang"?"#5d3a5a":PKL,3)).join("");
  const N=st==="dry"?6:9,lim=st==="block"||st==="strang"?250:430;for(let i=0;i<N;i++){const u=((t*mv*.35+i/N)%1),q=50+u*(lim-50),y=Y+Math.sin(i*2.4)*18;x+=st==="fast"?dot(q,y,7,"#8cc4ea",SKY,2):st==="dry"?dot(q,Y+Math.sin(i*2)*8,14,"#8a5a3c","#5b3a24",3):dot(q,y,9,i%3?"#c8925a":"#e0b04a","#7a5226",2)}
  if(swell)x+=g(k,[70,120,170,220].map((q,i)=>dot(q,Y-48-(i%2)*8+3*Math.sin(t*2+i),10,"#fff","#9ab",2)).join(""));
  if(st==="block")x+=g(k,`<path d="M262 ${Y-74}Q290 ${Y} 262 ${Y+74}" fill="none" stroke="#c9a27a" stroke-width="16" stroke-linecap="round"/>`);
  if(st==="strang")x+=g(k,XX(280,Y-54,k,10)+line(`M262 ${Y-30}Q280 ${Y} 298 ${Y+30}M298 ${Y-30}Q280 ${Y} 262 ${Y+30}`,"#5d3a5a",7));
  if(st==="leak"||o.seam)x+=line(`M240 ${Y-50}V${Y+50}`,BLUE,5,'stroke-dasharray="7 8"');
  if(st==="leak")for(let i=0;i<5;i++){const u=(t*.4+i/5)%1;x+=dot(240+Math.sin(i*3)*24*u,Y+48+u*66,7,"#a8763e","#6e4a20",2,k*(1-u))}
  if(st==="stop")x+=g(k,text(240,Y-74+4*Math.sin(t*2),"z z z",{s:28,c:GRAY}));
  if(st==="block")x+=g(k,text(120,Y-88,"♪ キンキン",{s:20,c:BLUE}));
  return x+SAY(o,s,300,st==="ok"?"green":"red")};
/* 消化管の壁。st: ok hp(菌) ulcer hole uc(浅く広い) cd(深く、とびとび) nsaid cancer dry　nm:1 名前 */
D.kw_wall=(t,s,o)=>{const st=o.st||"ok",k=st==="ok"?0:seg(s,0),L=[[112,44,"#f9b4b4","粘膜"],[156,38,"#fbdccb","粘膜下層"],[194,52,"#d98a86","筋肉"],[246,18,"#cfd8c0","漿膜"]];
  let x=HB(o)+`<rect x="40" y="56" width="${o.nm?316:400}" height="56" fill="#fff6d8"/>`+L.map(([y,h,c])=>`<rect x="40" y="${y}" width="${o.nm?316:400}" height="${h}" fill="${c}" stroke="${INK}" stroke-width="2.5"/>`).join("")+line("M52 220h30M100 220h30M148 220h30M196 220h30M244 220h30M292 220h30","#b8605e",4);
  const R=o.nm?356:440,mu=st==="nsaid"||st==="hp"||st==="ulcer"||st==="hole"?1-.75*k:1;x+=`<rect x="40" y="${n(112-12*mu)}" width="${R-40}" height="${n(12*mu)}" fill="#a9d8ef" opacity=".9"/>`;
  for(let i=0;i<9;i++){const q=56+i*((R-70)/8),b=Math.abs(Math.sin(t*2+i));x+=dot(q,96-12*mu-b*16,5,"#ffb52e","#b87400",1.5)}
  const hole=(cx,w,dep)=>`<path d="M${n(cx-w)} ${n(111-12*mu)}Q${n(cx-w*.7)} ${n(112+dep*k)} ${n(cx)} ${n(112+dep*k)}Q${n(cx+w*.7)} ${n(112+dep*k)} ${n(cx+w)} ${n(111-12*mu)}Z" fill="#fff6d8" stroke="${RED}" stroke-width="5"/>`;
  if(st==="ulcer")x+=hole(198,56,108)+g(k,dot(198,212,8,"#e2374a","#9d1526",2)+dot(214,206+3*Math.sin(t*3),6,"#e2374a","#9d1526",2));
  if(st==="hole")x+=`<path d="M150 100Q170 180 178 266H218Q226 180 246 100Z" fill="#fff6d8" stroke="${RED}" stroke-width="5" opacity="${n(k)}"/>`+[0,1,2,3].map(i=>{const u=(t*.6+i/4)%1;return dot(198+Math.sin(i*2)*10*(1+u),110+u*180,7,"#ffb52e","#b87400",2,k)}).join("");
  if(st==="uc")x+=[90,150,210,270,330].filter(q=>q<R-30).map(q=>hole(q,26,30)).join("")+g(k,[80,140,200,260,320].map((q,i)=>dot(q,104+3*Math.sin(t*3+i),4,"#e2374a","#9d1526",1.5)).join(""));
  if(st==="cd")x+=hole(110,20,128)+hole(290,20,140);
  if(st==="hp")x+=g(k,[90,170,250,320].map((q,i)=>`<g transform="translate(${n(q+6*Math.sin(t*2+i))} ${n(108+i%2*10)}) rotate(${n(20*Math.sin(t*3+i))})">${line("M-16 0q5 -10 10 0t10 0t10 0","#4e7a2f",8)}${line("M14 0q8 -8 14 -2M14 2q8 4 14 8","#4e7a2f",2.5)}</g>`).join(""));
  if(st==="cancer")x+=g(k,`<path d="M150 112Q166 70 204 78Q250 74 252 112Q262 ${n(112+110*k)} 200 ${n(112+110*k)}Q146 ${n(112+100*k)} 150 112Z" fill="#8c6bb0" stroke="#4e3a78" stroke-width="4"/>`);
  if(st==="nsaid")x+=g(k,arrow(120,60,120,106,RED,7)+arrow(280,60,280,106,RED,7));
  if(o.nm)x+=L.map(([y,h,c,l])=>tag(414,y+h/2+4,l,INK,16)).join("")+tag(410,76,"胃酸",BR,16);
  return x+SAY(o,s,296,st==="ok"?"green":"red")};
/* 肝臓。st: ok fat hep cirr cancer */
D.kw_liver=(t,s,o)=>{const st=o.st||"ok",k=st==="ok"?0:seg(s,0),c=st==="fat"?[242,205,120]:st==="hep"?[214,96,84]:st==="cirr"||st==="cancer"?[178,150,110]:[190,104,84],b=[190,104,84],f=`rgb(${b.map((v,i)=>Math.round(mix(v,c[i],k))).join(",")})`,sc=st==="cirr"||st==="cancer"?1-.14*k:st==="fat"||st==="hep"?1+.07*k:1,p="M78 130Q110 74 220 84Q340 88 402 122Q410 150 344 168Q286 184 252 214Q190 262 118 246Q66 212 78 130Z";
  let x=HB(o)+`<g transform="translate(240 170) scale(${n(sc*100)/100}) translate(-240 -170)"><path d="${p}" fill="${f}" stroke="${INK}" stroke-width="5"/><clipPath id="kwlv"><path d="${p}"/></clipPath><g clip-path="url(#kwlv)">`;
  if(st==="fat")for(let i=0;i<26;i++)x+=dot(96+(i*61)%290,96+(i*37)%140,(7+i%4*2)*k,"#fff3c4","#d9a53a",2);
  if(st==="hep")for(let i=0;i<9;i++)x+=g(k*(.5+.5*Math.sin(t*3+i)),text(110+(i*53)%260,118+(i*41)%110,"✹",{s:26,c:"#ffd34d"}));
  if(st==="cirr"||st==="cancer")for(let r=0;r<6;r++)for(let q=0;q<11;q++)x+=dot(84+q*32+(r%2)*16,92+r*28,15*k,"#c9ad82","#7d6440",3);
  x+=`</g>${line("M252 88Q246 140 252 208",INK,3)}`;
  if(st==="cancer")x+=g(k,`<path d="M150 150q24 -26 52 -6q26 10 12 38q-6 28 -38 20q-34 4 -32 -26Z" fill="#8c6bb0" stroke="#4e3a78" stroke-width="4"/>`);
  x+="</g>"+(st==="ok"?face(180,150,44,1):face(180,150,44,st==="fat"?0:-1).replace(/^/,""));
  return x+SAY(o,s,296,st==="ok"?"green":"red")};
/* 門脈。st: ok high(圧が上がり、横道へ) */
D.kw_portal=(t,s,o)=>{const hi=o.st==="high",k=hi?seg(s,0):0,PV="#6a86c9",v=(d,w,c=PV)=>line(d,INK,w+6)+line(d,c,w);
  let x=HB(o)+v("M250 60V128Q250 142 268 146",10+14*k,"#f3b9a8")+`<path d="M264 134Q316 110 332 146Q334 196 286 204Q266 206 262 190Q282 178 280 160Q278 148 264 144Z" fill="#f7a9a0" stroke="${INK}" stroke-width="4"/><path d="M62 136Q104 96 208 118Q212 146 176 162Q120 196 78 186Q54 166 62 136Z" fill="${hi&&k>.5?"#b29a72":"#be6854"}" stroke="${INK}" stroke-width="4"/><ellipse cx="382" cy="150" rx="${n(24+12*k)}" ry="${n(32+14*k)}" fill="#a8557a" stroke="${INK}" stroke-width="4"/>`;
  if(k>0)x+=g(k,line("M242 66q-8 12 0 22t0 22t0 18M260 66q8 12 0 22t0 22t0 16",PV,9)+dot(240,92,7,PV,"#33508f",2)+dot(262,108,7,PV,"#33508f",2)+dot(240,124,7,PV,"#33508f",2));
  x+=v("M206 286Q212 236 176 178",14+8*k)+v("M360 176Q300 232 206 232",9+6*k)+`<path d="M120 292Q180 268 260 290T390 286" fill="none" stroke="#f9cdd2" stroke-width="24" stroke-linecap="round"/>`;
  if(k>0)x+=XX(172,186,k,9)+g(k,`<path d="M60 318Q240 296 430 318V340H60Z" fill="#8cc4ea" opacity=".65"/>`);
  for(let i=0;i<5;i++){const u=(t*(hi?.12:.4)+i/5)%1;x+=dot(mix(206,178,u*u),mix(284,184,u),5,"#c23a4b","#7e1420",1.5,hi?1-u*k:1)}
  if(hi)for(let i=0;i<4;i++){const u=(t*.35+i/4)%1;x+=dot(251,mix(140,64,u),5,"#c23a4b","#7e1420",1.5,k)}
  x+=tag(96,92,"肝臓",hi?RED:INK,16)+tag(420,98,"脾臓",hi?RED:INK,16)+tag(120,236,"門脈",BLUE,16)+(hi?g(k,tag(336,66,"食道の静脈がふくらむ",RED,15)):tag(306,72,"食道",INK,16));
  return x+(o.say?tag(240,316,o.say,hi?RED:GREEN,fit(o.say,430,18)):"")};
/* 胆汁と膵液の道。st: ok　at: gb(胆のうの石) cbd(総胆管) pap(出口) head(膵頭部がん)　in:1 膵臓の炎症 */
D.kw_bile=(t,s,o)=>{const at=o.at||"",k=at||o.in?seg(s,0):0,jam=at&&at!=="gb",G="#3d9a55",tube=(d,w,c)=>line(d,INK,w+5)+line(d,c,w);
  let x=HB(o)+`<path d="M56 96Q100 58 250 72Q268 96 212 118Q120 156 72 144Q44 124 56 96Z" fill="${jam&&k>.5?"#a9a04a":"#be6854"}" stroke="${INK}" stroke-width="4"/><path d="M296 150V256Q296 284 326 284" fill="none" stroke="${INK}" stroke-width="50"/><path d="M296 128V256Q296 286 330 286" fill="none" stroke="#f0c08a" stroke-width="42"/><path d="M268 208Q210 180 100 206Q78 222 104 234Q200 244 268 246Z" fill="${o.in||at==="pap"?(k>.5?"#ef7f6a":"#f5d27a"):"#f5d27a"}" stroke="${INK}" stroke-width="4"/>`;
  const w=jam?9+9*k:9;x+=tube("M196 112Q214 140 236 152L252 222L284 230",w,jam&&k>.5?"#2c7a40":G)+tube("M236 152Q204 158 186 160",7,G)+`<ellipse cx="160" cy="166" rx="${n(32+(at==="gb"?4*k:0))}" ry="${n(20+(at==="gb"?4*k:0))}" transform="rotate(-8 160 166)" fill="${G}" stroke="${INK}" stroke-width="4"/>`+tube("M112 220Q200 222 254 232L284 234",5,"#fff3c4");
  const P=[[196,112],[236,152],[252,222],[290,232],[300,270]],stop=at==="cbd"?.42:at==="pap"||at==="head"?.62:1;for(let i=0;i<6;i++){const u=(t*.25+i/6)%1,m=u*4,j=Math.min(3,Math.floor(m)),f=m-j;if(!(k>.5&&u>stop))x+=dot(mix(P[j][0],P[j+1][0],f),mix(P[j][1],P[j+1][1],f),5,"#b6e36a","#4e7a2f",1.5)}
  const st=(a,b)=>g(k,`<path d="M${a-11} ${b}L${a-4} ${b-11}L${a+9} ${b-7}L${a+11} ${b+6}L${a} ${b+11}Z" fill="#e8d9a8" stroke="#6e5a2a" stroke-width="3"/>`);
  if(at==="gb")x+=st(152,168)+st(172,164);if(at==="cbd")x+=st(244,188);if(at==="pap")x+=st(276,232);if(at==="head")x+=g(k,`<path d="M222 200q26 -18 46 2q16 24 -8 40q-28 12 -44 -8q-10 -20 6 -34Z" fill="#8c6bb0" stroke="#4e3a78" stroke-width="4"/>`);
  if(o.in||at==="pap")x+=g(k*(.6+.4*Math.sin(t*4)),text(130,226,"🔥",{s:26})+text(190,232,"🔥",{s:26}));
  if(jam)x+=g(k,arrow(268,160,234,112,RED,6));
  x+=tag(120,58,"肝臓",INK,16)+tag(98,178,"胆のう",GREEN,16)+tag(106,262,"膵臓",BR,16)+tag(382,204,"十二指腸",INK,16)+tag(330,132,"総胆管",GREEN,16);
  return x+SAY(o,s,314,at||o.in?"red":"green")};
/* ストーマ。st: ok black　形 */
D.kw_stoma=(t,s,o)=>{const bad=o.st==="black",k=bad?seg(s,0):0,c=`rgb(${[226,84,86].map((v,i)=>Math.round(mix(v,[74,48,72][i],k))).join(",")})`;
  let x=HB(o)+`<path d="M96 60Q70 180 100 330H384Q412 180 386 60Z" fill="#fde3cc" stroke="#b98a63" stroke-width="4"/><circle cx="240" cy="128" r="6" fill="#d9a886" stroke="#b98a63" stroke-width="2"/>`;
  if(o.plate)x+=`<circle cx="292" cy="196" r="66" fill="#f0e2c0" stroke="#c9a86a" stroke-width="4"/><circle cx="292" cy="196" r="46" fill="#fde3cc" stroke="#c9a86a" stroke-width="3"/>`;
  x+=`<circle cx="292" cy="196" r="${n(40+1.5*Math.sin(t*2))}" fill="${c}" stroke="${INK}" stroke-width="4"/>`+[0,1,2,3,4,5].map(i=>{const a=i*1.047;return line(`M${n(292+12*Math.cos(a))} ${n(196+12*Math.sin(a))}L${n(292+30*Math.cos(a))} ${n(196+30*Math.sin(a))}`,bad&&k>.5?"#2f1e2e":"#a83238",3)}).join("")+`<circle cx="292" cy="196" r="9" fill="#5e1420"/>`+(bad?"":g(.8,`<ellipse cx="276" cy="176" rx="10" ry="5" fill="#fff" transform="rotate(-30 276 176)"/>`));
  if(o.plate)x+=line("M333 196H338",RED,5)+tag(408,160,"2〜3mm",RED,16);
  return x+SAY(o,s,306,bad?"red":"green")};
/* おなかの表面。p:[[x,y,ことば,色,seg]] 場所: ue(みぞおち) nav ru lu rl ll mc(マックバーニー) */
const BP={ue:[240,104],nav:[240,190],ru:[182,122],lu:[298,122],rl:[180,232],ll:[300,232],mc:[186,228],back:[352,150],rs:[150,62],low:[240,266]};
D.kw_belly=(t,s,o)=>{let x=HB(o)+`<path d="M128 52Q150 120 138 190Q124 250 118 330H362Q356 250 342 190Q330 120 352 52Z" fill="#fde3cc" stroke="#b98a63" stroke-width="4"/>`+line("M168 72Q200 96 232 82M312 72Q280 96 248 82","#e2b995",4)+`<path d="M240 184q-5 6 0 12q5 -6 0 -12Z" fill="#b98a63"/>`+line("M146 262Q160 276 176 284M334 262Q320 276 304 284","#e2b995",4)+tag(54,300,"本人の右",GRAY,14)+tag(426,300,"本人の左",GRAY,14);
  const Q=o.p||[];Q.forEach(([q,l,c,i],j)=>{const[a,b]=BP[q],e=i==null?1:seg(s,i),r=20+4*Math.sin(t*4+j),col=C(c||"red");x+=g(e,`<circle cx="${a}" cy="${b}" r="${n(r)}" fill="${col}" opacity=".35"/><circle cx="${a}" cy="${b}" r="9" fill="${col}"/>`+(l?tag(a<240?70:a>240?410:a<=240&&j%2?70:410,b+(a===240?0:0),l,col,fit(l,120,17)):""))});
  if(o.move){const[a,b]=BP[o.move[0]],[c,d]=BP[o.move[1]];x+=g(seg(s,1),arrow(mix(a,c,.2),mix(b,d,.2),mix(a,c,.8),mix(b,d,.8),RED,7))}
  return x+SAY(o,s,322,"red")};
/* 黄疸の3つ。st: pre liver post */
D.kw_bili=(t,s,o)=>{const st=o.st||"ok",k=st==="ok"?0:seg(s,0),B=[[82,"赤血球","🩸"],[240,"肝臓","🏭"],[398,"腸へ","🚪"]],w={pre:0,liver:1,post:2}[st];
  let x=HB(o)+line("M120 170H200M280 170H360",GRAY,10);
  B.forEach(([a,l,e],i)=>{const bad=w===i;x+=`<rect x="${a-50}" y="120" width="100" height="100" rx="20" fill="${bad&&k>.5?"#fbd5da":"#fff"}" stroke="${bad?RED:INK}" stroke-width="4"/>`+text(a,176,em(e),{s:44})+text(a,208,l,{s:18})+(bad?XX(a+42,122,k,9):"")});
  const col=["#f0a030","#5aa050"];for(let i=0;i<4;i++){const u=(t*(st==="pre"?.9:.4)+i/4)%1;x+=dot(mix(126,196,u),170,st==="pre"?10:7,col[0],"#8a5200",2)+((st!=="liver"&&st!=="post"||k<.5||u<.4)?dot(mix(286,356,u),170,7,col[1],"#2f6a2a",2):"")}
  x+=tag(160,96,"間接",BR,17)+tag(320,96,"直接",GREEN,17);
  if(k>0)x+=g(k,tag(240,256,st==="pre"?"間接ビリルビンが、ふえる":st==="liver"?"処理しきれず、血液にふえる":"直接ビリルビンが、血液へもどる",RED,18));
  return x+SAY(o,s,302,st==="ok"?"green":"red")};
/* 羽ばたき振戦の手 */
D.kw_hand=(t,s,o)=>{const k=seg(s,0),a=o.flap?k*24*Math.max(0,Math.sin(t*7)):0;return HB(o)+[0,1].map(i=>{const y=128+i*92;return `<path d="M40 ${y}H230" stroke="${INK}" stroke-width="42" stroke-linecap="round"/><path d="M40 ${y}H230" stroke="#fde3cc" stroke-width="35" stroke-linecap="round"/><g transform="rotate(${n(-26*(o.flap?1:.6)+a)} 236 ${y})"><path d="M228 ${y-20}H290Q300 ${y-20} 300 ${y-12}H348Q356 ${y-6} 348 ${y}Q356 ${y+6} 346 ${y+10}H300Q296 ${y+20} 284 ${y+20}H228Z" fill="#fde3cc" stroke="${INK}" stroke-width="4"/>${line(`M292 ${y-4}H346M292 ${y+4}H346`,"#d9a886",2.5)}</g>`}).join("")+(o.flap?g(k,line("M372 90q14 16 0 32M390 84q20 22 0 44M372 184q14 16 0 32M390 178q20 22 0 44",PURPLE,5)):"")+SAY(o,s,306,o.flap?"red":"green")};
/* ---- 内分泌・代謝 ---- */
const SK="#fde3cc",HEX=(x,y,r,o=1)=>g(o,`<path d="M${[0,1,2,3,4,5].map(i=>n(x+r*Math.cos(i*Math.PI/3))+" "+n(y+r*Math.sin(i*Math.PI/3))).join("L")}Z" fill="#fff" stroke="#c2570c" stroke-width="3"/>`);
/* 命令の会社: st=ok/fb(ふえると命令がへる)/hi(現場が勝手に多い)/lo(現場が弱い)。h=[社長,部長,現場], lv=右のゲージの名 */
D.kw_hq=(t,s,o)=>{const st=o.st||"ok",k=seg(s,0),h=o.h||["視床下部","下垂体","甲状腺"],cmd=st==="fb"||st==="hi"?mix(6,2,k):st==="lo"?mix(6,13,k):6,lv=st==="ok"?.5:st==="lo"?mix(.5,.16,k):mix(.5,.9,k),bad=st==="hi"||st==="lo",E=["👔","📢","🏭"];
  let x=HB(o);h.forEach((a,i)=>{const X=78+i*128,b=i===2&&bad;x+=`<rect x="${X-52}" y="86" width="104" height="92" rx="16" fill="${b&&k>.4?"#fde8ea":"#fff"}" stroke="${b?RED:[BLUE,PURPLE,GREEN][i]}" stroke-width="4"/>`+text(X,128,E[i],{s:i===2&&st==="hi"?30+6*k:i===2&&st==="lo"?30-7*k:30})+T(X,164,a,94,18,INK);
    if(i<2){x+=line(`M${X+56} 132H${X+68}`,ORG,cmd)+arrow(X+58,132,X+74,132,ORG,Math.max(3,cmd*.7))}});
  x+=`<rect x="416" y="76" width="30" height="150" rx="15" fill="#e9e6df"/><rect x="416" y="${n(226-150*lv)}" width="30" height="${n(150*lv)}" rx="15" fill="${lv>.75||lv<.3?RED:GREEN}"/>`+line("M408 151H454",INK,3)+T(431,250,o.lv||"ホルモン",88,16,INK);
  if(st!=="lo")x+=g(st==="ok"?1:k,line("M334 184V226H78V188",st==="ok"?GRAY:RED,st==="ok"?3:5,'stroke-dasharray="9 8"')+arrow(78,204,78,184,st==="ok"?GRAY:RED,st==="ok"?3:5)+tag(206,226,st==="ok"?"足りています":"もう、出さないで",st==="ok"?GRAY:RED,17));
  else x+=g(k,tag(206,226,"もっと、出して！",ORG,17));
  return x+SAY(o,s,300,bad?"red":"green")};
/* からだのホルモンの地図: hl=[hyp pit thy par adr pan kid ova tes] */
const HM={pit:[240,66,"下垂体",1],hyp:[240,54,"視床下部",0],thy:[240,120,"甲状腺",0],par:[240,124,"副甲状腺",1],adr:[240,196,"副腎",0],pan:[240,214,"膵臓",1],kid:[240,214,"腎臓",0],ova:[240,272,"卵巣",1],tes:[240,312,"精巣",0]};
D.kw_hmap=(t,s,o)=>{const hl=o.hl||["pit","thy","par","adr","pan","ova"],k=seg(s,0),on=q=>hl.includes(q),P=1+.08*Math.sin(t*4),z=q=>on(q)?P:1,c=(q,a)=>on(q)?a:"#e3cdbd";
  let x=HB(o)+`<circle cx="240" cy="76" r="33" fill="${SK}" stroke="#b98a68" stroke-width="4"/><path d="M226 106V126Q190 134 168 150Q158 160 160 330H320Q322 160 312 150Q290 134 254 126V106" fill="${SK}" stroke="#b98a68" stroke-width="4"/>`;
  const E=(q,X,Y,a,b,f)=>`<ellipse cx="${X}" cy="${Y}" rx="${n(a*z(q))}" ry="${n(b*z(q))}" fill="${c(q,f)}" stroke="${on(q)?INK:"#c9ab95"}" stroke-width="2.5"/>`;
  x+=E("kid",206,222,13,20,"#b5564a")+E("kid",274,222,13,20,"#b5564a")+E("adr",208,196,14,8,"#f0b13c")+E("adr",272,196,14,8,"#f0b13c")+`<path d="M212 212Q240 200 268 208Q276 214 266 218Q240 216 222 224Q208 222 212 212Z" fill="${c("pan","#f5d27a")}" stroke="${on("pan")?INK:"#c9ab95"}" stroke-width="2.5"/>`+E("ova",222,276,9,7,"#e98aa5")+E("ova",258,276,9,7,"#e98aa5")+(on("tes")?E("tes",232,312,8,9,"#8db4dd")+E("tes",248,312,8,9,"#8db4dd"):"")+
   `<path d="M238 122Q222 104 224 124Q228 136 240 130Q252 136 256 124Q258 104 242 122Z" fill="${c("thy","#d9604f")}" stroke="${on("thy")?INK:"#c9ab95"}" stroke-width="2.5"/>`+(on("par")?[[228,118],[228,128],[252,118],[252,128]].map(q=>dot(q[0],q[1],3.4,YEL,INK,1.5)).join(""):"")+E("hyp",240,56,10,6,"#8db4dd")+E("pit",240,72,6,6,"#9b7fd0");
  let L=70,R=70;[...hl].sort((a,b)=>HM[a][1]-HM[b][1]).forEach(q=>{const d=HM[q],r=d[3];let y=Math.max(d[1],r?R:L);if(r)R=y+34;else L=y+34;x+=g(k,line(`M${r?372:108} ${y}L${r?d[0]+(q==="ova"?22:16):d[0]-(q==="adr"?40:q==="kid"?46:18)} ${d[1]}`,GRAY,2)+tag(r?398:80,y,d[2],(o.hurt||[]).includes(q)?RED:INK,17))});
  return x+SAY(o,s,318,"blue")};
/* 甲状腺: st=ok/big/leak/lump/para/bleed/nerve/hypo */
D.kw_thy=(t,s,o)=>{const st=o.st||"ok",k=st==="ok"?0:seg(s,0),z=st==="big"?1+.28*k:st==="hypo"?1-.2*k:1,f=st==="hypo"?"#d8a596":"#d9604f";
  let x=HB(o)+`<path d="M150 50V120Q148 160 60 186V340H420V186Q332 160 330 120V50Z" fill="${SK}" stroke="#b98a68" stroke-width="4"/><rect x="${n(218+(st==="bleed"?14*k:0))}" y="56" width="${n(44-(st==="bleed"?20*k:0))}" height="236" fill="#e8f3fb" stroke="${INK}" stroke-width="4"/>`+[0,1,2,3,4,5,6].map(i=>line(`M${n(222+(st==="bleed"?14*k:0))} ${78+i*30}H${n(258-(st==="bleed"?6*k:0))}`,"#9cc3de",5)).join("");
  x+=`<g transform="translate(240 176) scale(${n(z*10)/10})"><path d="M-14 6Q-22 -58 -52 -54Q-78 -40 -64 16Q-54 50 -30 40Q-16 30 0 32Q16 30 30 40Q54 50 64 16Q78 -40 52 -54Q22 -58 14 6Q0 14 -14 6Z" fill="${f}" stroke="${INK}" stroke-width="4"/></g>`;
  if(st==="big")for(let i=0;i<9;i++){const u=(t*.4+i/9)%1,a=i*2.4;x+=dot(240+Math.cos(a)*(50+90*u),176+Math.sin(a)*(36+60*u),6,YEL,"#a8780a",2,k*(1-u))}
  if(st==="leak"){x+=g(k,line("M184 150l12 14l-10 12l14 16M296 146l-10 16l12 10l-12 18","#fff",5));for(let i=0;i<8;i++){const u=(t*.3+i/8)%1;x+=dot(i%2?300+80*u:180-80*u,160+(i*17)%50+20*u,6,YEL,"#a8780a",2,k*(1-u))}x+=g(k,text(130,150,"⚡",{s:30}))}
  if(st==="lump")x+=g(k,`<circle cx="292" cy="170" r="${n(20*k+.1)}" fill="#8c6bb0" stroke="#4e3a78" stroke-width="4"/>`);
  if(st==="para"||o.para)x+=[[192,148],[192,196],[288,148],[288,196]].map(q=>dot(q[0],q[1],8,st==="para"&&o.lost&&k>.5?"#cfc8be":YEL,INK,3)).join("")+tag(382,120,"副甲状腺",BR,16)+line("M360 132L300 146",BR,2.5)+(st==="para"&&!o.lost?tag(82,120,"うしろに、4つ",BR,16):"");
  if(st==="bleed")x+=g(k,`<path d="M170 230Q180 130 214 120V286Q178 276 170 230Z" fill="#a31f2e" opacity=".85"/>`+tag(392,92,"気管が、押される",RED,16)+line("M352 104L262 140",RED,3));
  if(st==="nerve")x+=line("M206 330Q204 230 212 150L222 92",YEL,6)+line("M274 330Q276 230 268 150L258 92",YEL,6)+tag(394,240,"反回神経",BR,16)+line("M350 240H282",BR,2.5)+g(k,text(210,218,"✖",{s:30,c:RED}));
  x+=tag(86,214,"甲状腺",RED,16)+line("M124 208L166 190",RED,2.5)+tag(240,66,"気管",BLUE,15);
  return x+SAY(o,s,316,st==="ok"||st==="para"&&!o.lost?"blue":"red")};
/* 見た目の変化: st=ok/basedow/cushing/acro/hypo/addison */
D.kw_look=(t,s,o)=>{const st=o.st||"ok",k=st==="ok"?0:seg(s,0),q=a=>st===a?k:0,cu=q("cushing"),ba=q("basedow"),ac=q("acro"),hy=q("hypo"),ad=q("addison"),sk=`rgb(${[253,227,204].map((v,i)=>Math.round(mix(v,[176,132,102][i],ad*.8))).join(",")})`,X=170+(ba?2*Math.sin(t*22)*ba:0),rx=52+18*cu+7*hy,ry=56+4*ac;
  let x=HB(o)+`<path d="M${n(X-52-22*cu+8*ba)} 340Q${n(X-62-44*cu+12*ba)} 236 ${X-30} 214H${X+30}Q${n(X+62+44*cu-12*ba)} 236 ${n(X+52+22*cu-8*ba)} 340Z" fill="#7fb4a0" stroke="${INK}" stroke-width="4"/>`+
   [-1,1].map(d=>line(`M${n(X+d*(52+8*cu))} 240L${n(X+d*(78+22*cu))} 318`,INK,n(26-12*cu))+line(`M${n(X+d*(52+8*cu))} 240L${n(X+d*(78+22*cu))} 318`,sk,n(19-12*cu))+dot(X+d*(79+22*cu),322,n(10+8*ac),sk,INK,3.5)).join("")+
   `<ellipse cx="${n(X)}" cy="140" rx="${n(rx)}" ry="${n(ry)}" fill="${sk}" stroke="${INK}" stroke-width="4"/>`+(ac?g(ac,`<path d="M${X-36} 168Q${X} 222 ${X+36} 168" fill="${sk}" stroke="${INK}" stroke-width="4"/>`):"")+
   `<path d="M${n(X-rx)} 130Q${n(X-rx+2)} 78 ${n(X)} 78Q${n(X+rx-2)} 78 ${n(X+rx)} 130Q${n(X+30)} 100 ${n(X)} 102Q${n(X-30)} 100 ${n(X-rx)} 130Z" fill="#5a4636"/>`;
  x+=[-1,1].map(d=>ba?`<circle cx="${n(X+d*20)}" cy="138" r="${n(6+8*ba)}" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="${n(X+d*20)}" cy="138" r="4.5" fill="${INK}"/>`:hy>.3?line(`M${X+d*20-9} 138h18`,INK,4)+line(`M${X+d*20-10} 147q10 7 20 0`,"#d9a886",4):`<circle cx="${n(X+d*20)}" cy="138" r="5" fill="${INK}"/>`).join("")+(ac?g(ac,line(`M${X} 142q-14 22 0 24q14 -2 4 -14`,"#b98a68",5)):"")+line(`M${X-12} ${168+8*ac}q12 ${st==="ok"?9:-5} 24 0`,INK,ac?5:3.5);
  if(cu)x+=g(cu,`<ellipse cx="${X-34}" cy="156" rx="13" ry="9" fill="#ee6d74" opacity=".75"/><ellipse cx="${X+34}" cy="156" rx="13" ry="9" fill="#ee6d74" opacity=".75"/>`);
  if(ba)x+=g(ba,`<ellipse cx="${n(X)}" cy="204" rx="26" ry="12" fill="#eab49a" stroke="${INK}" stroke-width="3"/>`+text(n(X-66),118,"💦",{s:22}));
  if(hy)x+=g(hy,text(X+70,100,"🧣",{s:28}));
  (o.tags||[]).forEach((a,i)=>{x+=g(seg(s,o.seq?i:0),tag(366,96+i*52,a,COL[i%5],fit(a,190,19)))});
  return x+SAY(o,s,o.sy||322,st==="ok"?"green":"red")};
/* インスリンのかぎ: st=ok/none(1型)/rust(2型)/low(低血糖) */
D.kw_key=(t,s,o)=>{const st=o.st||"ok",k=seg(s,0),open=st==="ok"?k:st==="low"?1:st==="rust"?.22*k:0;
  let x=HB(o)+`<rect x="0" y="52" width="262" height="236" fill="#fdeaea"/><rect x="286" y="52" width="194" height="236" fill="#fff3d6"/><rect x="262" y="52" width="24" height="236" fill="#e2a65e" stroke="${INK}" stroke-width="3"/><rect x="258" y="132" width="32" height="${n(76)}" fill="#fff8ea"/>`+`<g transform="translate(286 132) scale(${n(1-.8*open)} 1)"><rect x="-24" width="24" height="76" fill="#9a6a3a" stroke="${INK}" stroke-width="3"/><circle cx="-7" cy="40" r="4" fill="${YEL}"/></g>`;
  const N=st==="low"?3:11;for(let i=0;i<N;i++){const go=open>.8&&i%3===0,u=(t*.25+i/N)%1;if(go)x+=HEX(mix(60,420,u),mix(80+(i*47)%180,170,Math.min(1,u*2)),12);else x+=HEX(28+(i*61)%196,76+(i*47)%196+4*Math.sin(t*2+i),12,st==="low"?.9:1)}
  if(st!=="none")x+=g(st==="rust"?1:Math.min(1,.3+k),text(236,248-(st==="ok"?60*k:st==="low"?60:44*k),"🔑",{s:34})+(st==="rust"?text(212,212,"💢",{s:20}):""));else x+=g(k,tag(206,250,"かぎが、ない",RED,17));
  if(st==="rust")x+=g(k,tag(184,250,"かぎが、効きにくい",RED,17));
  x+=tag(96,70,"血液の中",RED,16)+tag(388,70,"細胞の中",BR,16)+text(384,230,st==="ok"?"😊":st==="low"?"😵":"😢",{s:40})+(st==="ok"?tag(384,262,"エネルギー",GREEN,15):"");
  return x+SAY(o,s,312,st==="ok"?"green":"red")};
/* 血糖の1日: st=ok/dm/low, ins=rapid/basal/both(注射の形) */
D.kw_sugar=(t,s,o)=>{const st=o.st||"ok",k=o.ins?1:seg(s,0),M=[.12,.36,.66],y=v=>260-v*.62,G=X=>{let v=st==="dm"?165:95;for(const m of M){const d=X-m;if(d>0)v+=(st==="dm"?170:45)*Math.pow(d/.05,1.3)*Math.exp(1.3*(1-d/.05))}if(st==="low")v-=62*Math.exp(-Math.pow((X-.9)/.07,2));return v};
  let x=HB(o)+`<rect x="52" y="${y(140)}" width="400" height="${n(y(70)-y(140))}" fill="#dff1e2"/>`+line("M52 56V262H456",INK,3)+tag(80,y(70)+2,"70",GREEN,13)+tag(80,y(140),"140",GREEN,13);
  if(!o.ins){let d="";const E=Math.max(2,Math.round(100*k));for(let i=0;i<=E;i++)d+=(i?"L":"M")+n(52+4*i)+" "+n(Math.max(54,y(G(i/100))));x+=line(d,st==="dm"?RED:st==="low"?PURPLE:BLUE,5)}
  else{const K=seg(s,0);if(o.ins!=="rapid")x+=g(o.ins==="both"?seg(s,0):K,`<path d="M52 262V214H452V262Z" fill="#b9d6f2" stroke="${BLUE}" stroke-width="3"/>`+tag(400,238,"持効型",BLUE,15));if(o.ins!=="basal")x+=g(o.ins==="both"?seg(s,1):K,M.map(m=>`<path d="M${n(52+400*m)} 262Q${n(52+400*m+18)} 110 ${n(52+400*m+40)} 190T${n(52+400*m+90)} 262Z" fill="#f7c9a4" stroke="${ORG}" stroke-width="3" opacity=".9"/>`).join("")+tag(196,96,"超速効型",ORG,15))}
  x+=M.map((m,i)=>text(52+400*m,284,["🍞","🍜","🍚"][i],{s:22})).join("")+text(436,284,"🌙",{s:20});if(st==="low")x+=g(k,text(412,y(40)-34,"⚠️",{s:26}));
  return x+SAY(o,s,318,st==="ok"?"green":"red")};
/* 下垂体（横から）: st=ok/tumor/op/leak */
D.kw_pit=(t,s,o)=>{const st=o.st||"ok",k=st==="ok"?0:seg(s,0),big=st==="tumor"?k:st==="op"?1-k:0;
  let x=HB(o)+`<path d="M470 60Q330 44 236 60Q176 76 168 118L128 178Q122 192 146 194V230Q150 250 190 250H470Z" fill="${SK}" stroke="#b98a68" stroke-width="4"/><path d="M470 66Q320 52 240 72Q190 90 200 130Q240 142 300 138L330 146L470 150Z" fill="#fbd5da" stroke="${PKL}" stroke-width="3"/><path d="M160 200H300Q320 180 300 172H236Q196 168 160 184Z" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M200 150Q250 150 290 156Q292 184 322 184Q350 184 352 156L470 162" fill="none" stroke="#e8dcc0" stroke-width="11"/>`;
  x+=line(`M190 128Q250 ${n(128-22*big)} 340 ${n(130-26*big)}`,YEL,8)+line("M320 138V156","#9b7fd0",5)+`<ellipse cx="321" cy="${n(166-14*big)}" rx="${n(20+14*big)}" ry="${n(13+24*big)}" fill="${big>.3?"#8c6bb0":"#c9b2ee"}" stroke="#4e3a78" stroke-width="4"/>`;
  if(st==="op")x+=g(k<.98?1:.6,line(`M96 214L${n(mix(150,300,k))} ${n(mix(204,176,k))}`,"#7a8290",7)+text(84,232,"🔧",{s:26}))+arrow(110,262,176,240,BLUE,5);
  if(st==="leak")for(let i=0;i<5;i++){const u=(t*.4+i/5)%1;x+=dot(mix(310,138,u),mix(184,206,Math.min(1,u*2))+(u>.8?(u-.8)*200:0),5,SKY,BLUE,1.5,k)}
  x+=tag(410,196,big>.5?"腫瘍":"下垂体",PURPLE,16)+line("M376 190L346 174","#4e3a78",2.5)+tag(120,96,"目の神経",BR,16)+line("M162 106L206 124",BR,2.5)+tag(226,218,"鼻の奥",BLUE,15)+tag(400,96,"脳",PKL,16);
  if(st==="tumor")x+=g(k,arrow(321,122,321,88,RED,6));
  return x+SAY(o,s,302,st==="ok"?"blue":"red")};
/* 副腎の層: hl=[g f r m], tum=cort/med */
D.kw_adr=(t,s,o)=>{const hl=o.hl||["g","f","r","m"],P=.75+.25*Math.sin(t*4),L=[["g","球状帯","アルドステロン（塩）","#f3c04a",34],["f","束状帯","コルチゾール（糖）","#f0a23c",58],["r","網状帯","アンドロゲン（性）","#d9803a",34],["m","髄質","アドレナリン","#a8425a",50]];
  let x=HB(o)+`<path d="M40 210Q34 150 88 146Q140 150 138 220Q140 300 90 304Q36 296 40 210Z" fill="#b5564a" stroke="${INK}" stroke-width="4"/><path d="M36 152Q60 90 92 98Q132 96 142 150Q90 130 36 152Z" fill="#f0b13c" stroke="${INK}" stroke-width="4"/>`+tag(88,232,"腎臓",INK,16)+tag(88,78,"副腎",BR,16)+line("M132 116L190 64M138 146L190 248",GRAY,2.5,'stroke-dasharray="6 6"');let y=62;
  L.forEach(([q,a,b,c,h],i)=>{const on=hl.includes(q),k=seg(s,o.seq?hl.indexOf(q):0);x+=`<rect x="190" y="${y}" width="92" height="${h}" fill="${c}" opacity="${on?1:.35}" stroke="${INK}" stroke-width="3"/>`+text(236,y+h/2+6,a,{s:16,c:on?(q==="m"?"#fff":INK):GRAY});if(on)x+=g(k,line(`M284 ${y+h/2}H296`,GRAY,2.5)+T(386,y+h/2+6,b,172,17,q==="m"?RED:INK));y+=h+2});
  if(o.tum)x+=g(seg(s,0),dot(o.tum==="med"?90:114,o.tum==="med"?122:116,n(10+4*P),"#8c6bb0","#4e3a78",4)+tag(74,48,"腫瘍",PURPLE,15));
  return x+SAY(o,s,302,o.tum?"red":"blue")};
/* 集合管と水のホルモン: st=ok/none/much */
D.kw_adh=(t,s,o)=>{const st=o.st||"ok",k=seg(s,0),back=st==="ok"?.7:st==="much"?mix(.7,1,k):mix(.7,.05,k),pee=st==="ok"?.45:st==="much"?mix(.45,.14,k):mix(.45,1,k);
  let x=HB(o)+`<rect x="24" y="54" width="150" height="196" rx="14" fill="#fdeaea"/>`+line("M250 92V232",INK,64)+line("M250 92V232","#fff7dc",54);
  for(let i=0;i<12;i++){const u=(t*.28+i/12)%1,b=(i*7%12)/12<back;x+=b&&u>.35?dot(mix(250,60+(i*29)%90,(u-.35)/.65),mix(130,84+(i*37)%140,(u-.35)/.65),7,SKY,BLUE,2):dot(236+(i*11)%28,92+154*u,7,SKY,BLUE,2,b||u<.93?1:0)}
  if(st!=="none"||k<.5)x+=[96,150,204].map(Y=>dot(214,Y,n(st==="much"?9+3*k:8),"#9b7fd0","#4e3a78",3,st==="none"?1-2*k:1)).join("");
  x+=`<path d="M318 156H436L424 286H330Z" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M${n(330-10*pee)} ${n(284-116*pee)}H${n(424+10*pee)}L423 284H331Z" fill="${st==="none"&&k>.4?"#fbf6cf":st==="much"&&k>.4?"#d99a1c":"#f3d95a"}"/>`+line("M250 236V262H316",INK,14)+line("M250 236V262H316","#fff7dc",7);
  x+=tag(98,72,"からだへ、もどる水",RED,15)+tag(250,84,"集合管",BR,14)+tag(378,136,st==="none"?"うすい尿が、大量":st==="much"?"濃い尿が、少し":"ふつうの尿",st==="ok"?GREEN:RED,16)+(st==="none"?g(k,tag(98,274,"命令が、とどかない",PURPLE,15)):tag(98,274,"● バソプレシン",PURPLE,15));
  return x+SAY(o,s,318,st==="ok"?"green":"red")};
/* 注射: st=site(4か所の速さ)/shift(ずらす) */
D.kw_inj=(t,s,o)=>{const st=o.st||"site",k=seg(s,0);let x=HB(o);
  if(st==="shift"){x+=`<path d="M96 52Q116 180 84 300H396Q364 180 384 52Z" fill="${SK}" stroke="#b98a68" stroke-width="4"/>`+dot(240,176,6,"#d9a886","#a0714c",3)+`<circle cx="240" cy="176" r="42" fill="none" stroke="${RED}" stroke-width="3" stroke-dasharray="8 7"/>`;const N=Math.floor(clamp(s)*10.01);for(let i=0;i<10;i++){const X=i<5?116+(i%5)*20-4:290+(i%5)*20,Y=130+((i*3)%5)*24;if(i<N)x+=dot(i<5?128+(i%3)*28:300+(i%3)*28,122+Math.floor((i%5)/3)*36+(i<5?0:0)+(i%2)*4,6,BLUE,"#173f6d",2)}
    x+=line("M128 214H156M128 206V222M156 206V222",BLUE,3)+tag(142,244,"2〜3cm",BLUE,16)+tag(240,96,"へその近くは、さける",RED,15)}
  else{x+=`<circle cx="240" cy="78" r="26" fill="${SK}" stroke="#b98a68" stroke-width="4"/><path d="M214 108H266Q296 112 300 140L318 214L300 220L282 162L284 216L280 330H246L240 244L234 330H200L196 216L198 162L180 220L162 214L180 140Q184 112 214 108Z" fill="${SK}" stroke="#b98a68" stroke-width="4"/>`;
    [[240,184,24,16,RED,"おなか：いちばん速い",384,170],[296,146,9,18,ORG,"うで：その次",386,116],[214,268,11,24,BLUE,"太もも：ゆっくり",96,268],[272,222,11,12,BLUE,"おしり：ゆっくり",392,236]].forEach(([X,Y,a,b,c,l,lx,ly],i)=>{const q=seg(s,o.seq?i:0);x+=g(q,`<ellipse cx="${X}" cy="${Y}" rx="${a}" ry="${b}" fill="${c}" opacity="${n(.5+.2*Math.sin(t*4))}"/>`+tag(lx,ly,l,c,15)+line(`M${lx<240?lx+62:X+a+2} ${lx<240?ly:Y}L${lx<240?X-a-2:lx-Math.min(80,l.length*8)} ${lx<240?Y:ly}`,c,2))})}
  return x+SAY(o,s,320,"blue")};
/* 痛風の足: st=ok/crys/attack */
D.kw_toe=(t,s,o)=>{const st=o.st||"ok",k=st==="ok"?0:seg(s,0),a=st==="attack"?k:0;
  let x=HB(o)+`<path d="M120 60V170Q92 214 104 246Q120 262 190 258L380 262Q428 258 424 232Q414 208 366 206Q320 200 ${n(300)} ${n(190-14*a)}Q250 176 222 130V60Z" fill="${SK}" stroke="#b98a68" stroke-width="4"/>`+line("M212 214L298 222","#efe6cf",22)+line("M330 226L396 236","#efe6cf",20)+line("M212 214L298 222","#fff8e6",15)+line("M330 226L396 236","#fff8e6",13);
  x+=`<circle cx="314" cy="224" r="${n(20+16*a+2*a*Math.sin(t*6))}" fill="${a?"#ef5a55":"#f6cdb8"}" opacity="${a?.75:.6}"/>`;
  if(st!=="ok")for(let i=0;i<9;i++){const X=298+(i*13)%34,Y=212+(i*7)%26;x+=g(Math.min(1,Math.max(0,k*1.6-i*.07)),line(`M${X-7} ${Y+4}L${X+7} ${Y-4}`,"#fff",5)+line(`M${X-7} ${Y+4}L${X+7} ${Y-4}`,"#6f4fb3",2.5))}
  if(a)x+=g(a,text(372,176,"🔥",{s:34})+text(256,166,"⚡",{s:30}));
  x+=tag(344,118,"親指のつけ根",INK,17)+line("M334 134L318 198",INK,2.5)+(st==="crys"?g(k,tag(400,300,"尿酸の結晶",PURPLE,16)):"");
  return x+SAY(o,s,o.st==="crys"?88:314,st==="ok"?"green":"red")};
/* 脂質の荷車: hl=chy/vldl/ldl/hdl */
D.kw_lipo=(t,s,o)=>{const q=o.hl||"",k=seg(s,0),P=(x,y,e,a)=>`<circle cx="${x}" cy="${y}" r="38" fill="#fff" stroke="${INK}" stroke-width="4"/>`+text(x,y+6,e,{s:32})+tag(x,y+44,a,INK,16);
  const R={chy:[[92,214],[92,108],"🚚",ORG,"食事の脂肪"],vldl:[[240,108],[388,160],"🚛",BLUE,"中性脂肪"],ldl:[[262,126],[388,214],"🚚",RED,"配る"],hdl:[[372,232],[232,130],"♻️",GREEN,"集めて、もどす"]};
  let x=HB(o)+line("M92 232Q92 60 372 104","#e5dccd",14)+line("M250 128L388 186","#e5dccd",26);x+=P(92,226,"🍤","小腸")+P(236,122,"🏭","肝臓")+P(392,210,"💪","全身");
  const A=q?[q]:["chy","vldl","ldl","hdl"];A.forEach((z,i)=>{const [a,b,e,c,l]=R[z],u=(t*.3+i*.27)%1;let X,Y;if(z==="chy"){const v=1-u;X=v*v*92+2*u*v*92+u*u*372;Y=v*v*200+2*u*v*52+u*u*104}else{X=mix(a[0],b[0],u);Y=mix(a[1],b[1],u)}x+=g(k,`<circle cx="${n(X)}" cy="${n(Y)}" r="21" fill="#fff" stroke="${c}" stroke-width="4"/>`+T(n(X),n(Y+5),z==="chy"?"カイロ":z.toUpperCase(),36,14,c))});
  if(q)x+=g(k,tag(q==="chy"?230:250,q==="chy"?66:244,R[q][4],R[q][3],18));
  return x+SAY(o,s,308,q==="hdl"?"green":"blue")};
/* テタニーのサイン: st=trou(腕)/chvo(ほお) */
D.kw_teta=(t,s,o)=>{const k=seg(s,0),j=k*2*Math.sin(t*26);let x=HB(o);
  if(o.st==="chvo"){x+=`<circle cx="236" cy="166" r="86" fill="${SK}" stroke="${INK}" stroke-width="4"/><path d="M150 152Q152 78 236 78Q320 78 322 152Q290 112 236 116Q182 112 150 152Z" fill="#5a4636"/>`+[-1,1].map(d=>`<circle cx="${236+d*32}" cy="160" r="7" fill="${INK}"/>`).join("")+line(`M208 206Q236 214 ${n(262+j)} ${n(206-16*k)}`,INK,5)+g(k,line(`M286 ${n(178+j)}q12 -8 20 4M284 ${n(192+j)}q12 -6 20 6`,RED,4)+text(346,172,"👆",{s:34}))+tag(382,126,"耳の前を、軽くたたく",BLUE,15)+g(k,tag(110,240,"口もとが、ぴくっ",RED,16))}
  else x+=line("M30 170H300",INK,62)+line("M30 170H300",SK,54)+`<rect x="86" y="132" width="78" height="76" rx="10" fill="#3d6fa5" stroke="${INK}" stroke-width="4"/>`+tag(124,112,"しめる",BLUE,16)+`<g transform="translate(300 170) rotate(${n(34*k+j*.4)})"><path d="M-14 -26H34Q50 -26 52 -14L118 ${n(-16+14*k)}Q126 ${n(-8+12*k)} 118 ${n(2+6*k)}L104 12Q60 26 30 28H-14Z" fill="${SK}" stroke="${INK}" stroke-width="4"/>${line(`M54 -8L112 ${n(-6+12*k)}M52 4L108 ${n(4+6*k)}`,"#d9a886",3)}<path d="M20 26Q40 ${n(54-14*k)} ${n(66+20*k)} ${n(44-20*k)}" fill="none" stroke="${INK}" stroke-width="20" stroke-linecap="round"/><path d="M20 26Q40 ${n(54-14*k)} ${n(66+20*k)} ${n(44-20*k)}" fill="none" stroke="${SK}" stroke-width="13" stroke-linecap="round"/></g>`+g(k,tag(300,92,"指がのびたまま、すぼまる",RED,16));
  return x+SAY(o,s,306,"red")};
/* 尿の通り道: st=ok/stone(pos:pel,cross,ent か all)/hydro/up(lv:1膀胱 2腎臓)/block(出口)　hl:目立たせる所 kid ure bla uth */
D.kw_uro=(t,s,o)=>{const st=o.st||"ok",k=seg(s,0),hl=o.hl||[],on=q=>!hl.length||hl.includes(q),P=2*Math.sin(t*3),ps=o.pos||"cross",sw=st==="hydro"||st==="stone"?k:st==="block"?k*.8:0;let x=HB(o);
  const kid=(X,d,w)=>`<g opacity="${on("kid")?1:.35}"><path transform="translate(${X} 118) scale(${d} 1)" d="M0 -52Q46 -52 46 0Q46 52 0 52Q-22 48 -14 20Q-8 0 -14 -20Q-22 -48 0 -52Z" fill="#b4574a" stroke="#6e2b22" stroke-width="4"/><ellipse cx="${n(X+d*(4+4*w))}" cy="118" rx="${n(10+16*w)}" ry="${n(18+16*w)}" fill="#f7e7a6" stroke="#b8952f" stroke-width="3"/></g>`;
  const ure=(d,w)=>{const p=`M${240+d*92} 122Q${240+d*62} 134 ${240+d*56} 180Q${240+d*52} 222 ${240+d*26} 250`;return g(on("ure")?1:.35,line(p,"#a8862a",15+8*w)+line(p,"#f7e7a6",9+8*w))};
  x+=ure(-1,st==="block"?sw:0)+ure(1,sw*(ps==="pel"&&st==="stone"?0:1))+kid(130,-1,st==="block"?sw:0)+kid(350,1,sw);
  const B=st==="block"?1+.25*k:1;x+=g(on("bla")?1:.35,`<ellipse cx="240" cy="262" rx="${n(46*B)}" ry="${n(34*B)}" fill="#f3b7a6" stroke="#a3503c" stroke-width="4"/><ellipse cx="240" cy="${n(270-(st==="block"?6*k:0))}" rx="${n(34*B)}" ry="${n(18*B)}" fill="#f3d95a"/>`)+g(on("uth")?1:.35,line(`M240 ${n(262+34*B)}V328`,"#a3503c",13)+line(`M240 ${n(262+34*B)}V328`,"#f7e7a6",6));
  if(st==="ok")for(let i=0;i<4;i++){const u=(t*.3+i/4)%1,d=i%2?1:-1;x+=dot(240+d*mix(80,28,u),mix(130,246,u),4,"#e0b92e","#8a6a10",1.5,on("ure")?1:0)}
  const ST={pel:[322,134],cross:[296,182],ent:[268,246]};
  if(st==="stone")x+=(ps==="all"?["pel","cross","ent"]:[ps]).map((q,i)=>g(seg(s,ps==="all"?i:0),`<path d="M${ST[q][0]-10} ${ST[q][1]}l6 -9 10 -1 6 9 -5 9 -11 1Z" fill="#6d5c4d" stroke="${INK}" stroke-width="2.5"/>`+(ps==="all"?tag([410,388,404][i],[196,228,262][i],["腎盂の出口","大きな動脈をこえる所","膀胱の入口"][i],RED,13)+line(`M${ST[q][0]+12} ${ST[q][1]}L${[360,320,352][i]} ${[190,216,258][i]}`,RED,2):text(ST[q][0]+30,ST[q][1]+4,"⚡",{s:n(28+4*P)})))).join("");
  if(st==="block")x+=g(k,`<ellipse cx="222" cy="318" rx="16" ry="14" fill="#c98bb5" stroke="#7c3f6b" stroke-width="3"/><ellipse cx="258" cy="318" rx="16" ry="14" fill="#c98bb5" stroke="#7c3f6b" stroke-width="3"/>`+text(300,324,"⛔",{s:24}));
  if(st==="up"){const lv=o.lv||1;for(let i=0;i<9;i++){const u=clamp(k*1.6-i*.07),X=lv>1&&i>3?mix(258,340,u)+(i%3)*9:240+(i%4-1.5)*17,Y=lv>1&&i>3?mix(250,104,u)+(i%2)*18:mix(330,268,u)+(i%2)*9;x+=g(u,text(X+P,Y,"🦠",{s:17}))}if(lv>1)x+=g(k,text(410,96,"🔥",{s:n(32+3*P)}))}
  if(o.name)x+=[["kid","腎臓",72,64],["ure","尿管",152,206],["bla","膀胱",336,280],["uth","尿道",300,318]].map(([q,l,X,Y],i)=>on(q)?g(seg(s,o.seq?i:0),tag(X,Y,l,INK,15)):"").join("");
  return x+(o.say?g(seg(s,o.seq?Math.max(0,(o.nl||4)-1):0),tag(st==="ok"||st==="up"?404:92,st==="ok"||st==="up"?200:248,o.say,C(o.c||"green"),fit(o.say,st==="ok"||st==="up"?116:142,17))):"")};
/* 糸球体のざる: st=ok/protein/blood/scar */
D.kw_glom=(t,s,o)=>{const st=o.st||"ok",k=st==="ok"?0:seg(s,0),Y=178;let x=HB(o)+`<rect x="40" y="56" width="400" height="${Y-56}" fill="#fde1e1"/><rect x="40" y="${Y}" width="400" height="112" fill="#fdf6cf"/>`;
  for(let i=0;i<14;i++){const X=40+i*29,bad=st==="scar"&&i%3!==1,wide=(st==="protein"||st==="blood")&&(i===4||i===9);x+=`<rect x="${n(X+(wide?7*k:0))}" y="${Y-7}" width="${n(bad?mix(21,29,k):wide?21-14*k:21)}" height="14" rx="5" fill="${bad&&k>.5?"#8b7d76":"#b4574a"}" stroke="#6e2b22" stroke-width="2"/>`}
  for(let i=0;i<9;i++){const u=(t*.35+i/9)%1,ok=st!=="scar"||i%4===0||k<.4;x+=dot(66+i*43.5,ok?mix(76,274,u):mix(76,Y-16,u),5,SKY,BLUE,1.5)}
  const big=(i,c,r,q,sc)=>{const h=(t*.12+i/4)%1,L=st===q&&i<2&&k>.3,X=L?[159,304][i]:80+i*98+10*Math.sin(t+i),Yy=L?mix(100,250,h):112+18*Math.sin(t*1.4+i*2);return dot(X,Yy,r,c,sc,3)};
  for(let i=0;i<4;i++)x+=big(i,"#f0b429",10,"protein","#9a6a00");for(let i=0;i<4;i++){const L=st==="blood"&&i<2&&k>.3,h=(t*.12+i/2)%1,X=L?[162,306][i]:124+i*92,Yy=L?mix(90,250,h):86+8*Math.sin(t+i*1.7);x+=`<ellipse cx="${n(X)}" cy="${n(Yy)}" rx="14" ry="10" fill="#d23b45" stroke="#8f1f31" stroke-width="3"/><ellipse cx="${n(X)}" cy="${n(Yy)}" rx="6" ry="4" fill="#ee8a90"/>`}
  x+=tag(82,70,"血液",RED,15)+tag(82,274,"尿",BR,15)+tag(398,Y,"ざる",INK,14)+`<g transform="translate(272 268)">${dot(0,0,8,"#f0b429","#9a6a00",3)}${text(12,6,"タンパク質",{s:14,a:"start"})}</g>`;
  return x+SAY(o,s,318,st==="ok"?"green":"red")};
/* 膀胱: st=fill/void/spasm/weak/cath */
D.kw_blad=(t,s,o)=>{const st=o.st||"fill",k=seg(s,0),F=st==="fill"?mix(.15,.85,k):st==="void"?mix(.85,.12,k):st==="weak"?mix(.6,.95,k):st==="cath"?mix(.8,.1,k):.32,j=st==="spasm"?4*Math.sin(t*22)*k:0,op=st==="void"||st==="spasm"?k:st==="weak"?.15*k:0,R=st==="weak"?86:mix(56,78,F),X=170,Y=162;let x=HB(o);
  x+=`<clipPath id="kbl${st}${Math.round(s*1e3)}"><ellipse cx="${X}" cy="${Y}" rx="${n(R-7)}" ry="${n(R*.86-7)}"/></clipPath><ellipse cx="${n(X+j)}" cy="${Y}" rx="${n(R)}" ry="${n(R*.86)}" fill="#fdf1ec" stroke="#c46a55" stroke-width="${st==="void"||st==="spasm"?mix(9,17,k).toFixed(1):st==="weak"?6:9}"/><rect x="${X-100}" y="${n(Y+R*.86-7-(R*1.72-14)*F)}" width="200" height="200" fill="#f3d95a" clip-path="url(#kbl${st}${Math.round(s*1e3)})"/>`;
  const b=Y+R*.86;x+=line(`M${X} ${n(b)}V292`,"#c46a55",26)+line(`M${X} ${n(b)}V292`,"#fdf1ec",n(3+11*op))+[-1,1].map(d=>`<ellipse cx="${n(X+d*(13+6*op))}" cy="${n(b+20)}" rx="11" ry="13" fill="#7a4fb0" stroke="#3f2768" stroke-width="3"/>`).join("");
  if(op>.2)for(let i=0;i<4;i++){const u=(t*1.4+i/4)%1;x+=dot(X,mix(b+8,304,u),4,"#e0b92e","#8a6a10",1.5)}
  if(st==="cath")x+=line(`M${X} ${Y+18}V286H330V214`,"#5a8f7b",8)+line(`M${X} ${Y+18}V286H330V214`,"#f3d95a",4)+`<rect x="300" y="190" width="62" height="84" rx="8" fill="#fff" stroke="${INK}" stroke-width="3"/><rect x="304" y="${n(270-60*k)}" width="54" height="${n(60*k)}" fill="#f3d95a"/>`+tag(400,176,"袋は、膀胱より下",RED,14);
  if(st==="weak")x+=g(k,tag(X,Y,"残った尿",RED,16));if(st==="spasm")x+=g(k,text(X+100,Y-60,"⚡",{s:34}));
  if(st!=="cath")x+=line(`M${n(X+18+6*op+8)} ${n(b+20)}H262`,PURPLE,2)+tag(300,b+20,op>.5?"出口が、ゆるむ":"出口が、しまる",PURPLE,14);
  if(o.nv)x+=g(k,tag(364,104,o.nv,C(o.c||"blue"),17)+arrow(312,122,X+R+8,Y,C(o.c||"blue"),4)+text(364,142,o.nv2||"",{s:15}));
  return x+SAY(o,s,322,st==="fill"||st==="void"?"green":"red")};
/* 透析: st=hd(血液)/pd(おなか)/gap(不均衡) */
D.kw_dial=(t,s,o)=>{const st=o.st||"hd",k=seg(s,0);let x=HB(o);
  if(st==="gap"){x+=`<rect x="36" y="60" width="196" height="210" rx="16" fill="#fde1e1"/><rect x="248" y="60" width="196" height="210" rx="16" fill="#f3e6f5"/>`+tag(134,82,"血液",RED,17)+tag(346,82,"脳",PURPLE,17)+`<g transform="translate(346 180) scale(${n(1+.18*k)})">${text(0,24,"🧠",{s:72})}</g>`;
    for(let i=0;i<12;i++){x+=g(i<3?1:1-k,`<circle cx="${70+(i%4)*42}" cy="${128+Math.floor(i/4)*44}" r="7" fill="#7a6a5a"/>`)+`<circle cx="${270+(i%4)*50}" cy="${n(i<8?118+(i>3?0:0)+(i>3?134:0):0)}" r="${i<8?7:0}" fill="#7a6a5a"/>`}
    x+=[0,1,2].map(i=>{const u=(t*.6+i/3)%1;return g(k,arrow(mix(214,262,u),130+i*44,mix(230,278,u),130+i*44,BLUE,5))}).join("")+g(k,tag(240,250,"水が、脳へ入る",BLUE,15));return x+SAY(o,s,312,"red")}
  if(st==="hd"){x+=line("M40 250Q110 200 190 214","#b98a68",50)+line("M40 250Q110 200 190 214",SK,42)+`<rect x="330" y="84" width="54" height="170" rx="20" fill="#fff" stroke="${INK}" stroke-width="4"/>`+[0,1,2,3].map(i=>line(`M${341+i*11} 104V234`,"#e58a92",4)).join("")+tag(357,72,"きれいにする筒",INK,14);
    const p1="M150 214Q160 110 330 110",p2="M330 230Q250 250 176 222";x+=line(p1,"#8f1f31",9)+line(p2,RED,9);for(let i=0;i<4;i++){const u=(t*.5+i/4)%1;x+=dot(mix(150,330,u),mix(206,110,Math.sqrt(u)),5,"#f3c0c4","#8f1f31",2)+dot(mix(330,176,u),mix(230,222,u)+14*Math.sin(u*3.14),5,"#fff",RED,2)}
    for(let i=0;i<5;i++){const u=(t*.6+i/5)%1;x+=g(k,`<circle cx="${n(mix(388,452,u))}" cy="${114+i*28}" r="5" fill="${i%2?SKY:"#7a6a5a"}"/>`)}x+=g(k,tag(420,272,"水と、老廃物",BR,14))+tag(82,196,"シャント",RED,15)}
  else{x+=`<path d="M120 60Q96 160 116 286H304Q324 160 300 60Z" fill="${SK}" stroke="#b98a68" stroke-width="4"/><ellipse cx="210" cy="190" rx="78" ry="70" fill="#e3f0f8" stroke="#e08a92" stroke-width="7"/><rect x="380" y="62" width="60" height="74" rx="9" fill="#eaf5fb" stroke="${BLUE}" stroke-width="3"/><rect x="380" y="222" width="60" height="74" rx="9" fill="#f7ecb0" stroke="${BR}" stroke-width="3"/>`+line("M410 136V178H284",SKY,7)+line("M284 196H410V222","#d2b13c",7);
    for(let i=0;i<9;i++){const u=(t*.3+i/9)%1,a=i*.7;x+=`<circle cx="${n(210+Math.cos(a)*mix(92,30,u))}" cy="${n(190+Math.sin(a)*mix(84,26,u))}" r="5" fill="#7a6a5a" opacity="${n(k)}"/>`}x+=tag(210,106,"腹膜",RED,16)+tag(410,48,"きれいな液",BLUE,14)+tag(410,312,"出す液",BR,14)}
  return x+SAY(o,s,st==="hd"?318:st==="pd"?322:312,"blue")};
/* シャント: st=ok/clot */
D.kw_shunt=(t,s,o)=>{const cl=o.st==="clot",k=cl?seg(s,0):0;let x=HB(o)+line("M20 176H460","#b98a68",150)+line("M20 176H460",SK,140)+line("M30 214H300","#8f1f31",28)+line("M30 214H300","#e2525c",20)+line("M450 136H210Q170 138 150 206","#33507a",n(34))+line("M450 136H210Q170 138 150 206",k>.5?"#8797ad":"#b0598a",25);
  for(let i=0;i<8;i++){const u=(t*(k>.4?.02:.8)+i/8)%1;x+=u<.3?dot(mix(36,146,u/.3),214,5,"#fff",RED,2):dot(mix(156,444,(u-.3)/.7),u<.42?mix(204,136,(u-.3)/.12):136,5,"#fff",PURPLE,2,k>.4&&u>.42?.25:1)}
  if(k>0)x+=g(k,`<ellipse cx="206" cy="140" rx="30" ry="12" fill="#6d1b28" stroke="${INK}" stroke-width="3"/>`);else x+=[0,1,2].map(i=>{const u=(t*1.5+i/3)%1;return g(1-u,`<path d="M${n(170-u*22)} ${n(108-u*26)}Q194 ${n(92-u*30)} ${n(218+u*22)} ${n(108-u*26)}" fill="none" stroke="${GREEN}" stroke-width="4"/>`)}).join("");
  return x+tag(70,246,"動脈",RED,16)+tag(414,104,"静脈",BLUE,16)+tag(330,78,cl?"音が、しない":"ザーザー、ビリビリ",cl?RED:GREEN,17)+SAY(o,s,300,cl?"red":"green")};
/* 前立腺: st=ok/bph/ca/turp */
D.kw_pros=(t,s,o)=>{const st=o.st||"ok",k=seg(s,0),big=st==="bph"?k:st==="turp"?1:0,cut=st==="turp"?k:0,w=mix(mix(15,4,big),22,cut),A=62+20*big,B=48+16*big,Y=212;let x=HB(o);
  x+=`<path d="M150 150Q148 58 240 56Q332 58 330 150Q300 176 254 178H226Q180 176 150 150Z" fill="#f3b7a6" stroke="#a3503c" stroke-width="5"/><path d="M170 ${n(118-16*big)}H310Q316 150 254 164H226Q164 150 170 ${n(118-16*big)}Z" fill="#f3d95a"/>`+`<ellipse cx="240" cy="${Y}" rx="${n(A+18)}" ry="${n(B)}" fill="#d7a5c8" stroke="#7c3f6b" stroke-width="4"/>`;
  x+=[-1,1].map(d=>`<ellipse cx="${n(240+d*(w/2+14+12*big*(1-cut*.7)))}" cy="${Y}" rx="${n(13+13*big*(1-cut*.75))}" ry="${n(30+14*big*(1-cut*.4))}" fill="#b978a6" stroke="#7c3f6b" stroke-width="2.5"/>`).join("")+line(`M240 166V312`,"#a3503c",n(w+7))+line(`M240 164V312`,"#fff7dc",n(w));
  const N=big>.5&&cut<.5?2:5;for(let i=0;i<N;i++){const u=(t*(N<3?.4:1)+i/N)%1;x+=dot(240,mix(170,308,u),n(Math.min(4,w/2)),"#e0b92e","#8a6a10",1)}
  if(st==="ca")x+=g(k,`<path d="M${290} ${Y+4}q14 -16 24 -2q12 12 -2 22q-14 12 -24 0q-8 -10 2 -20Z" fill="#5b3a78" stroke="${INK}" stroke-width="3"/>`+tag(396,Y+30,"外がわ、かたい",PURPLE,15));
  if(st==="bph")x+=g(k,tag(400,Y,"内がわが、大きい",RED,14));if(cut>0)x+=g(cut,line(`M240 306V200`,"#8c98a5",6)+text(240,198,"✨",{s:22}));
  return x+tag(80,104,"膀胱",BR,16)+tag(70,Y,"前立腺",PURPLE,16)+tag(176,300,"尿道",BR,14)+SAY(o,s,328,st==="ok"||st==="turp"?"green":"red")};
/* 膀胱の壁と、がんの深さ: st=ok/shallow/deep/turbt/bcg */
D.kw_bca=(t,s,o)=>{const st=o.st||"ok",k=seg(s,0),L=[["尿路上皮",96,26,"#f7b7ad"],["粘膜の下",122,34,"#fbd8cf"],["筋層",156,84,"#c9584f"],["脂肪",240,40,"#f8e3a0"]];let x=HB(o)+`<rect x="30" y="50" width="420" height="46" fill="#fbf1bf"/>`+L.map(([l,y,h,c])=>`<rect x="30" y="${y}" width="420" height="${h}" fill="${c}"/>`+tag(406,y+h/2,l,INK,14)).join("")+[0,1,2,3].map(i=>line(`M40 ${170+i*18}H350`,"#a8443c",2)).join("")+tag(70,70,"尿",BR,14);
  const tu=(d,o2=1)=>g(o2,`<path d="M168 100Q150 60 178 66Q186 44 208 60Q230 46 238 66Q262 62 248 100L${n(238+d*.1)} ${n(110+d)}Q208 ${n(124+d)} ${n(178-d*.1)} ${n(110+d)}Z" fill="#6b4a8c" stroke="#33204a" stroke-width="4"/>`);
  if(st==="shallow")x+=tu(16*k,k);if(st==="deep")x+=tu(mix(10,96,k));if(st==="turbt")x+=tu(14,1-k)+line(`M${n(290-60*k)} 56L${n(250-40*k)} 104`,"#7d8894",7)+dot(250-40*k,106,9,"none",ORG,4);
  if(st==="bcg")x+=[0,1,2,3,4,5,6].map(i=>g(k,text(120+i*42,84+6*Math.sin(t*3+i),"🦠",{s:18}))).join("")+[0,1,2].map(i=>g(k,dot(120+i*70,132+4*Math.sin(t*4+i),12,"#fff",BLUE,4))).join("");
  return x+SAY(o,s,312,st==="deep"?"red":"blue")};
/* 尿の色: w:[[色,名前,ひとこと]]（5つまで） */
D.kw_cup=(t,s,o)=>{const N=o.w.length,W=Math.min(130,440/N),x0=240-W*(N-1)/2;return HB(o)+o.w.map(([c,a,b,f],i)=>{const m=seg(s,o.seq===0?0:i),X=x0+i*W,h=92*Math.max(.05,m),z=W*.34;return `<path d="M${n(X-z)} 100H${n(X+z)}L${n(X+z*.8)} 214H${n(X-z*.8)}Z" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M${n(X-z*.8-z*.2*h/114)} ${n(210-h)}H${n(X+z*.8+z*.2*h/114)}L${n(X+z*.78)} 210H${n(X-z*.78)}Z" fill="${c}"/>`+(f==="foam"?g(m,[-2,-1,0,1,2].map(j=>dot(X+j*z*.36,210-h+2*Math.sin(t*3+j),7,"#fff","#c9b98a",2)).join("")):"")+(f==="cloud"?g(m,[0,1,2,3].map(j=>dot(X+(j%2?1:-1)*z*.35,150+j*13+3*Math.sin(t*2+j),4,"#fff","#cfc6a0",1)).join("")):"")+g(m,T(X,246,a,W-10,19)+T(X,272,b||"",W-10,15,GRAY))}).join("")+(o.say?g(seg(s,o.seq===0?0:N-1),tag(240,314,o.say,C(o.c||"blue"),fit(o.say,400,19))):"")};
/* 急性腎障害の3つの場所: st=all/pre/intra/post */
D.kw_aki=(t,s,o)=>{const st=o.st||"ok",k=seg(s,0),P=[["🫀","前","来る血がたりない",RED,"pre"],["🫘","中","腎臓が傷む",PURPLE,"intra"],["🚰","後ろ","出口がつまる",BLUE,"post"]],low=st==="pre"?1:st==="intra"?2:st==="post"?3:9;let x=HB(o)+line("M80 150H400","#e2a0a5",22);
  for(let i=0;i<9;i++){const u=(t*.3+i/9)%1,X=mix(84,396,u),lim={1:120,2:220,3:350}[low]||999;x+=dot(X,150,5,"#fff",X>240?"#c9a227":RED,2,k>.4&&X>lim?.15:1)}
  x+=P.map(([e,a,b,c,q],i)=>{const m=st==="all"?seg(s,i):1,h=st===q||st==="all"||st==="ok";return g(h?1:.45,`<circle cx="${80+i*160}" cy="150" r="52" fill="#fff" stroke="${c}" stroke-width="${st===q?7:4}"/>`+text(80+i*160,170,em(e),{s:50}))+(st==="ok"?"":g(h?m:0,tag(80+i*160,78,a,c,20)+T(80+i*160,236,b,152,19,c)))+(st===q?g(k,text(80+i*160+36,118,"❌",{s:30})):"")}).join("");
  return x+SAY(o,s,300,st==="ok"?"green":"red")};
/* ===== 血液・免疫（第2章） ===== */
const RBC=(x,y,r,o={})=>`<g transform="translate(${n(x)} ${n(y)}) rotate(${o.a||0})"><ellipse rx="${n(r)}" ry="${n(r*(o.ry||.9))}" fill="${o.f||"#d8434e"}" stroke="#8f1f31" stroke-width="2.5"/>${o.solid?"":`<ellipse rx="${n(r*(o.in||.42))}" ry="${n(r*(o.in||.42)*.85)}" fill="${o.f2||"#f3a3a8"}"/>`}</g>`;
const WBC=(x,y,r,o={})=>`<g transform="translate(${n(x)} ${n(y)})"><circle r="${n(r)}" fill="${o.f||"#eef0fb"}" stroke="${o.c||PURPLE}" stroke-width="3"/>${o.big?`<circle r="${n(r*.72)}" fill="#8d6cc9"/><circle cx="${n(-r*.2)}" cy="${n(-r*.15)}" r="${n(r*.16)}" fill="#d9cdf3"/>`:o.one?`<circle r="${n(r*.55)}" fill="#8d6cc9"/>`:[[-.3,-.2],[.28,-.25],[.02,.32]].map(([a,b])=>`<circle cx="${n(a*r)}" cy="${n(b*r)}" r="${n(r*.3)}" fill="#8d6cc9"/>`).join("")}</g>`;
const PLT=(x,y,r=6,c="#e2a52b")=>`<path transform="translate(${n(x)} ${n(y)})" d="M${n(-r)} 0Q${n(-r)} ${n(-r)} 0 ${n(-r*.8)}Q${n(r)} ${n(-r)} ${n(r)} 0Q${n(r*.8)} ${n(r)} 0 ${n(r*.8)}Q${n(-r)} ${n(r)} ${n(-r)} 0Z" fill="${c}" stroke="#8a5f0a" stroke-width="2"/>`;
/* けんび鏡: st=ok/iron(小さい)/mega(大きい)/hemo(こわれる)/aplas(へる)/blast(白血病)/plt(血小板がへる)/round */
D.kw_smear=(t,s,o)=>{const st=o.st||"ok",k=st==="ok"?0:seg(s,0),X=168,Y=180,R=118,id="ksm"+st+Math.round(s*1e3)+(o.id||"");let x=HB(o)+`<clipPath id="${id}"><circle cx="${X}" cy="${Y}" r="${R}"/></clipPath><circle cx="${X}" cy="${Y}" r="${R}" fill="#fdf3ee" stroke="${INK}" stroke-width="6"/><g clip-path="url(#${id})">`;
  const P=[[-78,-50],[-36,-84],[14,-70],[62,-62],[90,-14],[-96,2],[-50,-22],[44,-18],[-74,46],[-28,34],[24,50],[78,38],[-40,86],[10,96],[58,82]];
  P.forEach(([a,b],i)=>{const q=X+a+1.6*Math.sin(t+i),w=Y+b+1.6*Math.cos(t*1.2+i);let r=16,op=1,O={};if(st==="iron"){r=mix(16,10.5,k);O={in:mix(.42,.72,k),f:"#dc6a72",f2:"#fbd9db"}}if(st==="mega"){r=mix(16,24,k);O={ry:1.02,in:.2};op=i%3===1?1-k:1}if(st==="round"){r=mix(16,13,k);if(k>.5)O={solid:1,ry:1,f:"#b92a38"}}if(st==="aplas")op=i%4?1-k:1;if(st==="blast")op=i%3?1-k:1;
    if(st==="hemo"&&i%2){const u=k*(.55+.45*Math.sin(t*2+i));x+=g(1-u*.8,RBC(q,w,r+6*u))+g(u,[0,1,2,3].map(j=>`<circle cx="${n(q+22*u*Math.cos(j*1.6+i))}" cy="${n(w+22*u*Math.sin(j*1.6+i))}" r="3.5" fill="#d8434e"/>`).join(""));return}
    if(op>0)x+=g(op,RBC(q,w,r,{a:i*40,...O}))});
  if(st==="blast")x+=[[-48,-40],[30,-56],[72,8],[-10,18],[-70,44],[40,62],[-20,86]].map(([a,b],i)=>g(clamp(k*7-i),WBC(X+a,Y+b,24,{big:1,c:"#4e3490"}))).join("");
  else x+=g(st==="aplas"?1-k:1,WBC(X+6,Y+4,20));
  const pl=[[-14,-46],[-62,14],[52,14],[-4,66],[36,-94],[-88,-24]];x+=pl.map(([a,b],i)=>g(st==="aplas"||st==="plt"||st==="blast"?(i?1-k:1):1,PLT(X+a,Y+b,6))).join("");
  x+="</g>";const L=o.leg===0?[]:o.w||[["赤血球","red"],["白血球","purple"],["血小板","orange"]];return x+L.map(([a,c],i)=>tag(388,120+i*46,a,C(c),17)).join("")+SAY(o,s,322,st==="ok"?"green":"red")};
/* 血が止まる: st=hole/plug(血小板)/net(フィブリン)/melt(とける)/dic/itp/hemo */
D.kw_clot=(t,s,o)=>{const st=o.st||"net",k=seg(s,0),Y=170,H=52;let x=HB(o)+`<rect x="20" y="${Y-H-18}" width="440" height="${2*H+36}" fill="#e88291"/><rect x="20" y="${Y-H}" width="440" height="${2*H}" fill="#fdeeee"/>`,hole=st!=="dic";
  if(hole)x+=`<rect x="206" y="${Y-H-20}" width="68" height="22" fill="#fdf6ee"/>`+line(`M206 ${Y-H-18}q8 9 0 18M274 ${Y-H-18}q-8 9 0 18`,WALL,3);
  for(let i=0;i<9;i++){const u=(t*.13+i/9)%1;x+=RBC(mix(30,450,u),Y+(i%3-1)*26+4*Math.sin(t+i),12)}
  const leak=st==="hole"?1:st==="plug"?1-k*.8:st==="net"?.2*(1-k):st==="itp"||st==="hemo"?1:0;if(hole&&leak>.05)for(let i=0;i<5;i++){const u=(t*.6+i/5)%1;x+=g((1-u)*leak,RBC(240+(i-2)*16*u*1.6,Y-H-8-46*u,8))}
  const pk=st==="plug"?k:st==="net"||st==="melt"?1:st==="hemo"?1:st==="itp"?.15:0,P=[[212,0],[226,-3],[240,1],[254,-3],[268,0],[219,10],[233,11],[247,11],[261,10],[226,-14],[240,-13],[254,-14]];
  if(pk)x+=P.map(([a,b],i)=>g(clamp(pk*12-i),PLT(a,Y-H-8+b+(st==="hemo"?0:0),7.5))).join("");
  const nk=st==="net"?k:st==="melt"?1-k:st==="hemo"?.12:0;if(nk>0)x+=g(nk,[0,1,2,3,4,5].map(i=>line(`M${204+i*7} ${Y-H-26}L${240+i*7} ${Y-H+10}M${276-i*7} ${Y-H-26}L${240-i*7} ${Y-H+10}`,"#8a5fb8",2.5)).join(""));
  if(st==="melt")x+=[0,1,2,3].map(i=>g(k,text(212+i*18+6*Math.sin(t*3+i),Y-H-30,"✂️",{s:17}))).join("")+g(k,[0,1,2,3,4].map(i=>{const u=(t*.3+i/5)%1;return line(`M${n(250+u*170)} ${Y-24+i*12}l10 6`,"#8a5fb8",3)}).join("")+tag(370,Y-H-38,"かけら：FDP、Dダイマー",PURPLE,13));
  if(st==="dic")x+=[[80,-30],[140,26],[200,-20],[262,30],[318,-26],[380,18],[424,-34]].map(([a,b],i)=>g(clamp(k*7-i),[0,1,2,3].map(j=>PLT(a+[-9,3,-3,9][j],Y+b+[0,-7,8,3][j],7)).join("")+line(`M${a-16} ${Y+b-9}l32 20M${a+16} ${Y+b-9}l-32 20`,"#8a5fb8",2.5))).join("");
  if(st==="plug")x+=g(k,tag(364,Y-H-38,"1 血小板が、ふたをする","#a86a00",15));if(st==="net")x+=g(k,tag(364,Y-H-38,"2 フィブリンの、網",PURPLE,15));if(st==="itp")x+=g(k,tag(364,Y-H-38,"ふたが、足りない",RED,15));if(st==="hemo")x+=g(k,tag(364,Y-H-38,"網が、できない",RED,15));
  return x+SAY(o,s,286,{net:"green",plug:"green",melt:"blue"}[st]||"red")};
/* 骨髄の工場: st=ok/fat(脂肪)/leuk(白血病)/empty(空)/graft(生着)/myel(骨髄腫) */
D.kw_marrow=(t,s,o)=>{const st=o.st||"ok",k=seg(s,0);let x=HB(o)+`<path d="M40 92Q24 60 62 62Q92 42 120 74H250Q282 42 308 62Q346 60 330 92Q352 128 330 164Q352 200 330 236Q346 268 308 266Q282 286 250 254H120Q92 286 62 266Q24 268 40 236Q20 200 40 164Q20 128 40 92Z" fill="#f4ead6" stroke="#b79f74" stroke-width="5"/><rect x="66" y="96" width="238" height="136" rx="30" fill="${st==="fat"&&k>.5?"#fbf0c4":"#f9d3d3"}" stroke="#d9a0a0" stroke-width="3"/>`;
  const G=[];for(let r=0;r<3;r++)for(let c=0;c<6;c++)G.push([88+c*38,120+r*42]);
  const cell=(i,a,b)=>i%6===2?WBC(a,b,13):i%5===3?PLT(a,b,7):RBC(a,b,12);
  G.forEach(([a,b],i)=>{a+=2*Math.sin(t+i);b+=2*Math.cos(t+i*2);const q=clamp(k*18-i);if(st==="ok")x+=cell(i,a,b);else if(st==="fat")x+=g(i%7?1-q:1,cell(i,a,b))+g(i%7?q:0,`<circle cx="${n(a)}" cy="${n(b)}" r="16" fill="#fff3b0" stroke="#d9b84a" stroke-width="2.5"/>`);else if(st==="leuk")x+=g(1-q,cell(i,a,b))+g(q,WBC(a,b,17,{big:1,c:"#4e3490"}));else if(st==="myel")x+=g(i%2?1-q:1,cell(i,a,b))+(i%2?g(q,`<circle cx="${n(a)}" cy="${n(b)}" r="17" fill="#cfe0f7" stroke="${BLUE}" stroke-width="3"/><circle cx="${n(a+6)}" cy="${n(b)}" r="8" fill="${BLUE}"/>`):"");else if(st==="empty")x+=g(1-q,i%3?WBC(a,b,15,{big:1,c:"#4e3490"}):cell(i,a,b));else if(st==="graft")x+=g(q,cell(i,a,b))});
  const out=st==="ok"?1:st==="graft"?k:1-k*.9;for(let i=0;i<6;i++){const u=(t*.22+i/6)%1;x+=g(out*Math.sin(u*Math.PI),`<g transform="translate(${n(mix(306,452,u))} ${n(164+[-34,0,34][i%3]*u)})">${cell([0,2,3][i%3],0,0)}</g>`)}
  if(st==="graft")x+=g(1-k*.5,arrow(186,30+20,186,92,GREEN,5));if(st==="myel")x+=g(k,line("M58 214l22 14l-16 14l26 16",RED,5));
  x+=tag(398,96,"血液へ",RED,16);if(o.tag)x+=g(k,tag(186,250,o.tag,C(o.c||"red"),16));
  return x+SAY(o,s,318,st==="ok"||st==="graft"?"green":"red")};
/* 血液型: p=A/B/AB/O（赤血球）、ab=まわりの抗体。clump:1で固まる */
D.kw_abo=(t,s,o)=>{const k=seg(s,0),ty=o.p||"A",cl=o.clump?k:0;let x=HB(o);
  const cell=(X,Y,R)=>{let q=RBC(X,Y,R,{ry:1});const N=8;for(let i=0;i<N;i++){const a=i*Math.PI*2/N+.2,m=ty==="AB"?(i%2?"A":"B"):ty;if(m==="O")continue;const ax=X+Math.cos(a)*(R+8),ay=Y+Math.sin(a)*(R+8);q+=m==="A"?`<path d="M${n(ax-8)} ${n(ay+7)}L${n(ax)} ${n(ay-9)}L${n(ax+8)} ${n(ay+7)}Z" fill="${BLUE}" stroke="#fff" stroke-width="1.5"/>`:`<rect x="${n(ax-7)}" y="${n(ay-7)}" width="14" height="14" fill="#c2570c" stroke="#fff" stroke-width="1.5"/>`}return q};
  const ig=(X,Y,a,c)=>`<g transform="translate(${n(X)} ${n(Y)}) rotate(${a})">${line("M0 16V0L-10 -13M0 0L10 -13",c,6)}</g>`;
  const P=[[130,150],[240,214],[350,150]],Q=[[184,166],[240,176],[296,166]];x+=P.map(([a,b],i)=>cell(mix(a,Q[i][0],cl)+2*Math.sin(t+i),mix(b,Q[i][1]+(i===1?26:-14),cl),mix(38,32,cl))).join("");
  const A=o.ab||[],cc={A:BLUE,B:"#c2570c"};A.forEach((m,j)=>{for(let i=0;i<4;i++)x+=ig(mix([70,206,276,412][i],[210,232,268,250][i],cl)+4*Math.sin(t*1.5+i+j),mix([240,108,108,240][i]+j*22,[190,150,150,206][i],cl),i*30-40+j*50+10*Math.sin(t+i),cc[m])});
  x+=tag(240,74,ty+"型の赤血球",RED,17);if(A.length)x+=tag(240,284,A.map(m=>"抗"+m+"抗体").join("、")+(cl>.6?"で、固まる":""),cl>.6?RED:PURPLE,16);
  return x+SAY(o,s,320,o.clump?"red":"green")};
/* 免疫: st=eat(食べる)/show(見せる)/kill(T細胞)/anti(抗体)/nk/mem */
D.kw_imm=(t,s,o)=>{const st=o.st||"eat",k=seg(s,0);let x=HB(o);const bug=(X,Y,r=13,q=1)=>g(q,`<g transform="translate(${n(X)} ${n(Y)}) rotate(${n(20*Math.sin(t*2+X))})">${[0,1,2,3,4,5,6,7].map(i=>line(`M0 0L${n(1.5*r*Math.cos(i*.785))} ${n(1.5*r*Math.sin(i*.785))}`,"#3f7f3a",3)).join("")}<circle r="${r}" fill="#7bbf5a" stroke="#3f7f3a" stroke-width="3"/><circle cx="-4" cy="-2" r="2" fill="${INK}"/><circle cx="4" cy="-2" r="2" fill="${INK}"/></g>`);
  const cel=(X,Y,r,f,c,nm,m=1)=>`<circle cx="${n(X)}" cy="${n(Y+2*Math.sin(t*2+X))}" r="${r}" fill="${f}" stroke="${c}" stroke-width="4"/>`+face(X,Y+2*Math.sin(t*2+X)-2,r*.8,m)+tag(X,Y+r+20,nm,c,16);
  const ig=(X,Y,a,c=PURPLE,z=1)=>`<g transform="translate(${n(X)} ${n(Y)}) rotate(${n(a)}) scale(${z})">${line("M0 14V0L-9 -12M0 0L9 -12",c,5)}</g>`;
  if(st==="eat"){const X=170+30*k;x+=`<path d="M${n(X-70)} 170Q${n(X-76)} 96 ${n(X)} 96Q${n(X+70+30*k)} ${n(100)} ${n(X+66+50*k)} 142Q${n(X+30)} 170 ${n(X+66+50*k)} 200Q${n(X+60)} 246 ${n(X)} 244Q${n(X-74)} 244 ${n(X-70)} 170Z" fill="#f6d9ee" stroke="#a8428a" stroke-width="5"/>`+face(X-14,158,44,1)+tag(X-6,268,o.nm||"マクロファージ","#a8428a",16)+bug(mix(400,X+40,k),170,15,1)+bug(420,110,12)+bug(428,232,12);if(o.op)x+=g(1,[0,1,2].map(i=>ig(mix(400,X+40,k)+[-22,0,22][i],170-[8,26,8][i],[-60,0,60][i],PURPLE,.8)).join(""))+tag(388,284,"目印：抗体と補体",PURPLE,14)}
  if(st==="show"){x+=cel(120,170,48,"#f6d9ee","#a8428a","樹状細胞")+cel(352,170,46,"#d7e6fb",BLUE,"T細胞")+line("M168 170H214","#a8428a",7)+bug(226,170,9)+line("M306 170H288M288 170l-12 -12M288 170l-12 12",BLUE,6)+g(k,tag(238,104,"「この敵です」",RED,17))}
  if(st==="kill"||st==="nk"){const c=st==="nk"?"#c2570c":BLUE;x+=cel(130,170,48,st==="nk"?"#fde3cf":"#d7e6fb",c,st==="nk"?"NK細胞":"T細胞")+g(1-.75*k,`<circle cx="350" cy="170" r="${n(50-8*k)}" fill="#e6e2d6" stroke="${GRAY}" stroke-width="4" stroke-dasharray="${k>.4?"10 9":"0"}"/>`)+bug(338,164,9,1-k)+bug(364,182,9,1-k)+tag(350,240,"感染した細胞",GRAY,15);for(let i=0;i<5;i++){const u=(t*.9+i/5)%1;x+=g(k,dot(mix(182,300,u),152+i*9,4,c,c,1))}}
  if(st==="anti"){x+=cel(110,170,46,"#e7dcf8",PURPLE,"形質細胞");for(let i=0;i<7;i++){const u=(t*.3+i/7)%1;x+=g(k,ig(mix(160,330,u),170+(i-3)*17*u,90))}x+=bug(376,140,14)+bug(400,206,14)+bug(346,214,12)+g(k,ig(352,130,100)+ig(374,206,100)+ig(376,112,180)+ig(400,178,190))+tag(262,96,"抗体",PURPLE,16)}
  if(st==="mem"){x+=cel(130,170,46,"#fff0c9","#a86a00","記憶細胞")+bug(mix(440,372,k),170,16)+g(k,tag(244,110,"「前にも、来たね」",RED,17));for(let i=0;i<8;i++){const u=(t*.7+i/8)%1;x+=g(k,ig(mix(180,350,u),170+(i-3.5)*12*u,90))}}
  return x+SAY(o,s,320,o.sc||"green")};
/* マスト細胞: st=set(IgEがつく)/burst(ヒスタミン) */
D.kw_mast=(t,s,o)=>{const st=o.st||"burst",k=seg(s,0),X=190,Y=176,R=68;let x=HB(o)+`<circle cx="${X}" cy="${Y}" r="${R}" fill="#fde8f0" stroke="#b8326a" stroke-width="5"/>`;const G=[];for(let i=0;i<16;i++)G.push([X+44*Math.cos(i*2.4)*Math.sqrt((i+1)/16),Y+44*Math.sin(i*2.4)*Math.sqrt((i+1)/16)]);
  G.forEach(([a,b],i)=>{const go=st==="burst"&&i%2?k:0,u=go?(t*.35+i/16)%1:0,an=i*2.4;x+=dot(a+go*u*110*Math.cos(an),b+go*u*96*Math.sin(an),6,"#e2527f","#8f1f4d",2,go?1-u*.7:1)});
  for(let i=0;i<8;i++){const a=i*Math.PI/4+.39,q=st==="set"?clamp(k*8-i):1,ex=X+Math.cos(a)*(R+16+40*(1-q)),ey=Y+Math.sin(a)*(R+16+40*(1-q));x+=g(q||.0,`<g transform="translate(${n(ex)} ${n(ey)}) rotate(${n(a*57.3+90)})">${line("M0 15V0L-9 -11M0 0L9 -11",PURPLE,5)}</g>`)}
  if(st==="burst")x+=[0,1,2,7].map(i=>{const a=i*Math.PI/4+.39+(i===7?0:0),r=R+40+30*(1-k);return text(X+Math.cos(a)*r,Y+Math.sin(a)*r+8,"🥜",{s:22})}).join("")+g(k,tag(392,250,"ヒスタミン","#b8326a",17));
  x+=tag(X,Y+R+36,"マスト細胞","#b8326a",16)+tag(388,96,"IgE（アンテナ）",PURPLE,16);return x+SAY(o,s,320,st==="set"?"blue":"red")};
/* 指の関節: st=ok/ra/oa */
D.kw_joint=(t,s,o)=>{const st=o.st||"ok",k=st==="ok"?0:seg(s,0),ra=st==="ra"?k:0,oa=st==="oa"?k:0,Y=176,j=3*Math.sin(t*2);let x=HB(o)+`<path d="M20 ${Y-62}H170Q240 ${n(Y-66-34*ra-14*oa)} 310 ${Y-62}H460V${Y+62}H310Q240 ${n(Y+66+34*ra+14*oa)} 170 ${Y+62}H20Z" fill="${ra>.4?"#f7b8a8":"#fde3cc"}" stroke="#c98d6a" stroke-width="4"/>`;
  x+=`<path d="M20 ${Y-28}H160Q214 ${Y-46} ${n(222-4*oa)} ${Y}Q214 ${Y+46} 160 ${Y+28}H20Z" fill="#f6f0df" stroke="#a89870" stroke-width="4"/><path d="M460 ${Y-28}H320Q266 ${Y-46} ${n(258+4*oa)} ${Y}Q266 ${Y+46} 320 ${Y+28}H460Z" fill="#f6f0df" stroke="#a89870" stroke-width="4"/>`;
  x+=g(1-.85*Math.max(ra*.7,oa),line(`M206 ${Y-34}Q226 ${Y} 206 ${Y+34}`,"#7db7e0",9)+line(`M274 ${Y-34}Q254 ${Y} 274 ${Y+34}`,"#7db7e0",9));
  const th=mix(6,24,ra);x+=line(`M178 ${n(Y-46-6*ra)}Q240 ${n(Y-62-20*ra+j*ra*.4)} 302 ${n(Y-46-6*ra)}`,ra>.3?"#d8434e":"#e9a0a0",th)+line(`M178 ${n(Y+46+6*ra)}Q240 ${n(Y+62+20*ra)} 302 ${n(Y+46+6*ra)}`,ra>.3?"#d8434e":"#e9a0a0",th);
  if(ra)x+=g(ra,[0,1,2,3].map(i=>`<circle cx="${[204,276,204,276][i]}" cy="${[Y-32,Y-32,Y+32,Y+32][i]}" r="9" fill="#d8434e"/>`).join("")+text(240,Y+10,"🔥",{s:30}));if(oa)x+=g(oa,`<path d="M176 ${Y-32}l14 -22l14 20ZM276 ${Y-34}l14 -20l14 22Z" fill="#f6f0df" stroke="#a89870" stroke-width="3"/>`);
  x+=tag(74,Y,"骨",BR,16)+tag(406,Y,"骨",BR,16)+(st==="ra"?tag(240,74,"滑膜が、ふくらむ",RED,17):st==="oa"?tag(240,74,"軟骨が、すりへる",BLUE,17):tag(240,74,"滑膜",PKL,16)+tag(240,274,"軟骨",BLUE,16));return x+SAY(o,s,318,st==="ok"?"green":"red")};
/* 顔と皮膚: st=sle/dm/sjo/ssc/beh */
D.kw_rash=(t,s,o)=>{const st=o.st||"sle",k=seg(s,0),X=150,Y=172;let x=HB(o)+line(`M${X-74} ${Y+10}Q${X-90} ${Y-96} ${X} ${Y-96}Q${X+90} ${Y-96} ${X+74} ${Y+10}`,"#4a3a34",34)+`<ellipse cx="${X}" cy="${Y}" rx="78" ry="90" fill="#fde3cc" stroke="${INK}" stroke-width="4"/>`;
  const eye=d=>`<path d="M${X+d*32-15} ${Y-14}q15 -13 30 0q-15 11 -30 0Z" fill="#fff" stroke="${INK}" stroke-width="2.5"/><circle cx="${X+d*32}" cy="${Y-14}" r="6" fill="${INK}"/>`;
  if(st==="sle")x+=g(k,`<path d="M${X} ${Y+2}Q${X-20} ${Y-10} ${X-52} ${Y+2}Q${X-70} ${Y+26} ${X-40} ${Y+36}Q${X-16} ${Y+34} ${X} ${Y+18}Q${X+16} ${Y+34} ${X+40} ${Y+36}Q${X+70} ${Y+26} ${X+52} ${Y+2}Q${X+20} ${Y-10} ${X} ${Y+2}Z" fill="#e8606a" opacity=".75"/>`);
  if(st==="dm")x+=g(k,[-1,1].map(d=>`<ellipse cx="${X+d*32}" cy="${Y-22}" rx="25" ry="15" fill="#a55fb0" opacity=".7"/>`).join(""));
  x+=eye(-1)+eye(1)+line(`M${X-4} ${Y+4}q8 14 -2 18`,"#c98d6a",3);
  const mw=st==="ssc"?mix(28,14,k):26;x+=st==="beh"||st==="sjo"?`<ellipse cx="${X}" cy="${Y+50}" rx="28" ry="15" fill="#a8323f" stroke="${INK}" stroke-width="3"/>`+(st==="beh"?g(k,[[-12,-4],[10,4],[2,-6]].map(([a,b])=>`<circle cx="${X+a}" cy="${Y+50+b}" r="5" fill="#fff6d8" stroke="#d8434e" stroke-width="2"/>`).join("")):g(k,line(`M${X-16} ${Y+46}l8 8l6 -8l8 8l8 -7`,"#fbd5da",2.5)+"")):line(`M${X-mw} ${Y+50}q${mw} ${st==="ssc"?0:-6} ${2*mw} 0`,INK,4);
  if(st==="ssc")x+=g(k,[-1,0,1].map(i=>line(`M${X+i*10} ${Y+58}v10M${X+i*10} ${Y+34}v8`,"#c98d6a",2.5)).join(""));
  const L=(o.w||[]);return x+L.map((q,i)=>g(seg(s,i),tag(360,110+i*50,q,COL[i%5],fit(q,190,18)))).join("")+SAY(o,s,320,o.sc||"red")};
/* レイノー: c=0白 1紫 2赤 */
D.kw_ray=(t,s,o)=>{const W=[["#fbfbf7","白","血が来ない"],["#8f8fd0","紫","酸素が足りない"],["#ef6a6a","赤","血がもどる"]];let x=HB(o);W.forEach(([f,a,b],i)=>{const k=seg(s,i),X=90+i*150;x+=`<g transform="translate(${X} 0)">`+[-33,-11,11,33].map((d,j)=>{const y=[104,90,94,112][j];return `<rect x="${d-9}" y="${y}" width="18" height="${206-y}" rx="9" fill="#fde3cc" stroke="${INK}" stroke-width="3"/>`+g(k,`<rect x="${d-7.5}" y="${y+1.5}" width="15" height="52" rx="7.5" fill="${f}"/>`)}).join("")+`<rect x="-44" y="176" width="88" height="66" rx="20" fill="#fde3cc" stroke="${INK}" stroke-width="3"/><rect x="-41" y="172" width="82" height="24" fill="#fde3cc"/>`+g(k,T(0,268,a,90,24,["#6b6875","#5a4fb0",RED][i])+T(0,292,b,136,15,INK))+"</g>";if(i<2)x+=g(seg(s,i+1),arrow(X+56,150,X+90,150,INK,4))});return x+SAY(o,s,322,"blue")};
/* 水そう: w:[[名前,はじめ0-1,あと0-1,色]] 左から順に動く */
D.kw_tank=(t,s,o)=>{const N=o.w.length,W=Math.min(140,430/N),x0=240-W*(N-1)/2;return HB(o)+o.w.map(([a,p,q,c],i)=>{const k=o.all?seg(s,0):seg(s,i),v=mix(p,q,k),X=x0+i*W,h=150*v,cc=C(c||["orange","blue","red","purple"][i%4]);return `<rect x="${n(X-34)}" y="84" width="68" height="160" rx="10" fill="#fff" stroke="${INK}" stroke-width="4"/><rect x="${n(X-29)}" y="${n(239-h)}" width="58" height="${n(h)}" rx="5" fill="${cc}" opacity=".85"/>${line(`M${n(X-29)} ${n(239-h)}q15 ${n(5*Math.sin(t*3+i))} 29 0t29 0`,cc,3)}${T(X,270,a,W-8,17,INK)}${q<p&&k>.5?text(X+42,110,"⬇",{s:20,c:BLUE}):q>p&&k>.5?text(X+42,110,"⬆",{s:20,c:RED}):""}`}).join("")+SAY(o,s,318,o.sc||"red")};
/* 時間の線: w:[[時,名前,色]] */
D.kw_time=(t,s,o)=>{const N=o.w.length,x0=60,x1=430,st=N>1?(x1-x0)/(N-1):0;let x=HB(o)+line(`M36 176H446M446 176l-14 -9M446 176l-14 9`,INK,5);return x+o.w.map(([a,b,c],i)=>{const k=seg(s,i),X=x0+i*st,u=i%2,cc=C(c||["red","orange","blue","purple","green"][i%5]);return g(k,line(`M${n(X)} ${u?176:120}V${u?232:176}`,cc,4)+dot(X,176,11,cc,"#fff",3)+tag(Math.max(74,Math.min(406,X)),u?242:108,b,cc,fit(b,N>3?190:140,17))+T(Math.max(60,Math.min(420,X)),u?150:212,a,120,18,cc))}).join("")+SAY(o,s,312,o.sc||"red")};
/* グラフ: x:[目もり], l:[[名前,色,[0-1の値]]], dan:[下限の線,名前] 左から描く */
D.kw_curve=(t,s,o)=>{const X0=62,X1=436,Y0=268,Y1=82,Nx=o.x.length;let x=HB(o)+line(`M${X0} ${Y1-8}V${Y0}H${X1+10}`,INK,4)+o.x.map((q,i)=>T(X0+(X1-X0)*i/(Nx-1),Y0+22,q,(X1-X0)/(Nx-1)+10,14,INK)).join("");if(o.dan){const y=mix(Y0,Y1,o.dan[0]);x+=`<rect x="${X0}" y="${n(y)}" width="${X1-X0}" height="${n(Y0-y)}" fill="#fbdcdc" opacity=".6"/>`+line(`M${X0} ${n(y)}H${X1}`,RED,2.5,'stroke-dasharray="7 6"')+text(X0+(o.dan[2]||70),o.dan[3]?y-10:Y0-10,o.dan[1],{s:14,a:"start",c:RED})}
  o.l.forEach(([a,c,v],i)=>{const k=seg(s,o.tog?0:i);if(k<=0)return;const M=v.length-1,at=u=>{const q=u*M,j=Math.min(M-1,Math.floor(q)),f=q-j;return mix(v[j],v[j+1],f*f*(3-2*f))};let d="";for(let j=0;j<=60*k;j++)d+=(j?"L":"M")+n(mix(X0,X1,j/60))+" "+n(mix(Y0,Y1,at(j/60)));x+=line(d,C(c),6)+dot(mix(X0,X1,k),mix(Y0,Y1,at(k)),7+Math.sin(t*4),C(c),"#fff",3)+tag(...((o.lp||[])[i]||[340,96+i*32]),a,C(c),15)});return x+SAY(o,s,322,o.sc||"blue")};
})();
