/* さわって動かす図。本文の <div class="lab" data-lab="名前"> に入る。数字は、変化の向きをつかむためのイメージ */
(function(){
const LABS={},INK='#24232b',RED='#c0283c',BLU='#2a62b0',GRN='#2f8f5b',ORG='#d9822b';
const cl=(x,a=0,b=100)=>Math.max(a,Math.min(b,x)),mix=(a,b,k)=>a+(b-a)*k,n=x=>(+x).toFixed(1);
const T=(x,y,s,o={})=>`<text x="${n(x)}" y="${n(y)}" text-anchor="${o.a||'middle'}" font-size="${o.s||17}" fill="${o.c||INK}">${s}</text>`;
const box=(x,y,w,h,f,s)=>`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="10" fill="${f}" stroke="${s||INK}" stroke-width="2"/>`;
const ln=(d,c,w,o=1)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
const dot=(x,y,r,f,s)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f}" stroke="${s||INK}" stroke-width="1.5"/>`;
const bar=(x,y,w,v,c,h=16)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#ece6dd"/><rect x="${x}" y="${y}" width="${n(Math.max(h,w*cl(v)/100))}" height="${h}" rx="8" fill="${c}"/>`;
const arr=(x1,y1,x2,y2,c,w)=>{const t=Math.atan2(y2-y1,x2-x1),s=6+w*1.2,p=a=>`${n(x2-s*Math.cos(t+a))} ${n(y2-s*Math.sin(t+a))}`;return ln(`M${x1} ${y1}L${x2} ${y2}M${p(.55)}L${x2} ${y2}L${p(-.55)}`,c,w)};
// 折れ線の道の上の点
function pathAt(P,u){const L=[];let s=0;for(let i=1;i<P.length;i++){const d=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);L.push(d);s+=d}let r=cl(u,0,1)*s;for(let i=0;i<L.length;i++){if(r<=L[i])return [mix(P[i][0],P[i+1][0],r/L[i]),mix(P[i][1],P[i+1][1],r/L[i])];r-=L[i]}return P[P.length-1]}

/* 1. ホルモンのフィードバック */
LABS.feedback={title:'ホルモンの量を、自分で変えてみよう',h:372,
  init:()=>({T:50,S:50,mode:0,t:0}),
  hello:'甲状腺ホルモンをふやしたり、へらしたりしてみましょう。視床下部と下垂体の命令が、どう変わるかを見てください',
  ctl:[{l:'🔼 ホルモンをふやす',f:s=>{s.T=cl(s.T+40);return s.mode===1?'もともと多すぎるので、上の命令は、もうほとんど出ていません':'ホルモンがふえすぎました。視床下部と下垂体は「もう十分です」と感じて、命令をへらします。すると、ホルモンも元の量にもどっていきます'}},
    {l:'🔽 ホルモンをへらす',f:s=>{s.T=cl(s.T-40);return s.mode===2?'甲状腺が弱っているので、命令をふやしても、なかなかふえません':'ホルモンが足りなくなりました。視床下部と下垂体は「もっと出して」と命令をふやします。すると、ホルモンも元の量にもどっていきます'}},
    {g:'甲状腺のようす',o:['ふつう','バセドウ病','橋本病'],k:'mode',f:s=>['ふつうの状態です。ホルモンが動いても、自分で元の量にもどせます。これが負のフィードバックです','バセドウ病では、命令がなくても甲状腺が勝手にホルモンを出します。上の命令であるTSHは、とても少なくなります。脈は速く、汗が多くなります','橋本病では、甲状腺がこわれてホルモンを作れません。上はがんばって命令するので、TSHは多くなります。脈は遅く、寒がりになります'][s.mode]}],
  tick(s,d){const want=100-s.T;s.S+=(cl(want,4,96)-s.S)*d*1.1;const p=s.mode===1?94:s.mode===2?s.S*.25:s.S;s.T+=(p-s.T)*d*.55;s.t+=d;s.b=(s.b||0)+d*mix(.7,2.6,s.T/100)},
  draw(s){const w=v=>2+v/11,k=.5+.5*Math.cos((s.b%1)*6.28),hr=Math.round(mix(45,130,s.T/100));let o='';
    [['視床下部','「出して」と命令（TRH）',14,'#fdebc8',s.S],['下垂体','「出して」と命令（TSH）',124,'#dff2e6',s.S],['甲状腺','甲状腺ホルモン',234,s.mode?'#f9c0c0':'#c4d9f5',s.T]].forEach(([a,b,y,f,v])=>{o+=box(14,y,220,72,f)+T(124,y+24,a,{s:18})+T(124,y+45,b,{s:16})+bar(28,y+52,192,v,v>70?RED:v<30?BLU:GRN,12)});
    o+=arr(124,90,124,119,INK,w(s.S))+arr(124,200,124,229,INK,w(s.S));
    o+=ln('M238 270H286V50',RED,w(s.T),.85)+arr(286,50,240,50,RED,w(s.T))+arr(286,160,240,160,RED,w(s.T))+T(296,130,'「もう十分」',{a:'start',s:16,c:RED})+T(296,152,'の知らせ',{a:'start',s:16,c:RED});
    const c=390;o+=T(c,32,'からだのようす',{s:17})+`<path transform="translate(${c} 206) scale(${n(1+.22*k)})" d="M0 -14C-20 -34 -46 -8 0 28C46 -8 20 -34 0 -14Z" fill="#e2384a" stroke="${INK}" stroke-width="2"/>`+T(c,256,'脈 '+hr+'回/分',{s:18,c:hr>100?RED:hr<60?BLU:INK})
      +T(c,286,s.T>70?'暑い・汗が多い':s.T<30?'寒い・だるい':'ちょうどよい',{s:17})+T(c,310,s.T>70?'やせていく':s.T<30?'体重がふえる':'',{s:17})+T(c+28,84,s.T>70?'🥵':s.T<30?'🥶':'😊',{s:42});
    return o+T(240,346,'緑はちょうどよい量、赤は多すぎ、青は足りない量です',{s:16})}};

/* 2. 腎臓 */
const NP=[[70,84],[104,120],[130,92],[156,120],[182,92],[206,122],[206,290],[240,290],[240,122],[268,92],[294,120],[320,92],[356,104],[356,330]];
LABS.kidney={title:'腎臓を動かして、尿の量を変えてみよう',h:400,
  init:()=>({adh:50,ald:50,g:100,sug:0,to:null,P:[],t:0,sp:0,U:1.5}),
  hello:'血液をこして、必要なものを血液にもどし、残りを尿にします。ボタンを押すと、尿の量と色が変わります',
  ctl:[{g:'からだのようすを変える',o:['ふつう','水をたくさん飲む','汗をたくさんかく','出血で血圧が下がる','血糖がとても高い','腎臓が急に弱る'],k:'sc',f:s=>{const v=[[50,50,100,0],[8,45,100,0],[92,75,95,0],[95,95,60,0],[52,55,105,1],[60,60,12,0]][s.sc||0];s.to=v.slice(0,3);s.sug=v[3];
      return ['1日に約150Lもこしますが、約99％は血液にもどります。尿になるのは約1.5Lだけです','水が余っているので、下垂体はバソプレシンをへらします。集合管で水がもどらず、うすい尿がたくさん出ます','水が足りないので、バソプレシンがふえます。集合管で水をどんどんもどし、こい尿が少しだけ出ます','血圧が下がると、腎臓がレニンを出します。アルドステロンもふえて、ナトリウムと水をため、血圧を上げようとします','こした糖が多すぎて、もどしきれません。残った糖が水を引っぱるので、尿がふえます。だから、のどがかわきます','こす力が落ちたので、尿がへります。老廃物とカリウムが血液に残り、むくみや不整脈が起こりやすくなります'][s.sc||0]}},
    {r:'バソプレシン（水をもどす）',k:'adh',f:s=>s.adh>60?'バソプレシンがふえました。集合管で水をもどすので、尿は少なく、こくなります':'バソプレシンがへりました。水がもどらないので、尿は多く、うすくなります'},
    {r:'アルドステロン（Na⁺と水をもどす）',k:'ald',f:s=>s.ald>60?'アルドステロンがふえました。ナトリウムと水をもどし、カリウムを尿に捨てます。血圧は上がります':'アルドステロンがへりました。ナトリウムと水が尿に出るので、血圧は下がります'}],
  tick(s,d){s.t+=d;if(s.to){let z=0;['adh','ald','g'].forEach((k,i)=>{const e=s.to[i]-s[k];s[k]+=e*Math.min(1,d*2.5);z+=Math.abs(e)});if(z<2)s.to=null}
    s.u=cl(1.5*s.g/100*Math.pow(10,(50-s.adh)/70)*Math.pow(10,(50-s.ald)/260)*(s.sug?3:1),.15,9);s.U+=(s.u-s.U)*Math.min(1,d*2);
    s.sp+=d*(s.g/100)*7;while(s.sp>1){s.sp--;const r=Math.random();s.P.push({k:r<.62?'w':r<.82?'s':'x',u:0,o:0,x:0,y:0,q:Math.random()})}
    s.P.forEach(p=>{if(p.o){p.o+=d;p.y-=d*46;return}p.u+=d*.13;[p.x,p.y]=pathAt(NP,p.u);
      if(p.k==='s'&&p.u>.06+.2*p.q&&p.u<.3&&(!s.sug||p.q<.45))p.o=.01;
      if(p.k==='w'){if(p.q<.66){if(p.u>.06+p.q*.36)p.o=.01}else if(p.q<.74){if(p.u>.64&&Math.random()<s.ald/100*d*5)p.o=.01}else if(p.u>.8&&p.u<.97&&Math.random()<s.adh/100*d*6)p.o=.01}});
    s.P=s.P.filter(p=>p.u<1&&p.o<.9)},
  draw(s){const col={w:'#4aa3e0',s:'#f6b04a',x:'#7a5a2a'},c=cl((Math.log10(1.5/s.U)+.75)/1.5*100)/100,ur=`rgb(${Math.round(mix(253,226,c))},${Math.round(mix(248,158,c))},${Math.round(mix(205,30,c))})`;
    let o=ln('M12 30H70M70 30C96 34 84 62 58 58S40 82 70 84',RED,9)+dot(62,66,32,'#fde2d3',RED)+[[50,54],[70,52],[58,70],[76,70],[62,84]].map(p=>dot(p[0],p[1],9,'#e2606c',RED)).join('')+ln('M46 40C26 20 40 14 70 12H452V40',RED,5,.35);
    o+=ln('M'+NP.map(p=>p.join(' ')).join('L'),'#c98a2b',22)+ln('M'+NP.map(p=>p.join(' ')).join('L'),'#fff7dc',17);
    s.P.forEach(p=>o+=`<g opacity="${n(p.o?1-p.o:1)}">${dot(p.x,p.y,p.k==='x'?6:5,col[p.k])}</g>`);
    o+=T(62,122,'糸球体',{s:16})+T(62,142,'血液をこす',{s:16,c:RED})+T(172,64,'近位尿細管',{s:16})+T(300,64,'遠位尿細管',{s:16})+T(223,318,'ヘンレループ',{s:16})+T(344,226,'集合管',{s:16,a:'end'});
    const h=cl(s.U/6*62,4,62);o+=`<path d="M322 336H390V396H322Z" fill="#fff" stroke="${INK}" stroke-width="2.5"/><rect x="324" y="${n(394-h*.9)}" width="64" height="${n(h*.9)}" fill="${ur}"/>`;
    o+=box(392,96,84,128,'#fff')+T(434,120,'1日の尿',{s:16})+T(434,152,'約'+(s.U<1?s.U.toFixed(1):s.U.toFixed(1))+'L',{s:22,c:s.U<.45?RED:s.U>3?BLU:INK})+T(434,180,s.U<.45?'少なすぎ':s.U>3?'多すぎ':'ふつう',{s:16})+T(434,206,c>.62?'こい尿':c<.35?'うすい尿':'ふつうの色',{s:16});
    [['水','w'],['糖','s'],['老廃物','x']].forEach(([a,k],i)=>o+=dot(18,186+i*26,6,col[k])+T(32,192+i*26,a,{a:'start',s:16}));
    return o+T(148,352,'上へのぼる粒は、血液にもどるものです',{s:16})+T(148,376,'数字は、おおまかなイメージです',{s:16})}};

/* 3. 神経の伝わり方 */
LABS.nerve={title:'神経に刺激をあたえて、筋肉を動かしてみよう',h:384,
  init:()=>({st:60,my:0,mg:0,run:-1,ok:0,A:[],c:0,t:0}),
  hello:'刺激の強さを決めて、「刺激する」を押してください。電気が神経を走り、最後は伝達物質が筋肉へ合図をわたします',
  ctl:[{r:'刺激の強さ',k:'st',f:s=>s.st>=45?'閾値をこえています。「刺激する」を押してみましょう':'閾値より弱い刺激です。押しても、電気は起こりません'},
    {l:'⚡ 刺激する',f:s=>{s.run=0;s.ok=s.st>=45;s.A=[];s.rel=0;return !s.ok?'刺激が閾値にとどかないので、何も起こりません。神経は「起こるか、起こらないか」の2つに1つです':s.mg===1?'電気はふつうに走り、アセチルコリンも出ます。でも受容体が抗体でふさがれているので、筋肉は弱くしか縮みません':s.mg===2?'薬がアセチルコリンの分解をおさえます。長く残るので、少ない受容体でも合図がとどき、筋肉が縮みやすくなります':s.my?'髄鞘がこわれているので、電気はゆっくりしか進めません。多発性硬化症やギラン・バレー症候群では、こうして伝わりにくくなります':'ナトリウムが細胞に入って電気が起こり、髄鞘のすきまを飛びとびに進みます。端につくとアセチルコリンが出て、筋肉が縮みます'}},
    {g:'髄鞘（電気を通しにくいカバー）',o:['ある（速い）','こわれている（遅い）'],k:'my',f:s=>s.my?'カバーがないと、電気は少しずつしか進めません。もう一度刺激して、速さをくらべましょう':'カバーがあると、すきまからすきまへ飛ぶように進みます。跳躍伝導といいます'},
    {g:'筋肉のうけとり口（受容体）',o:['ふつう','重症筋無力症','重症筋無力症＋薬'],k:'mg',f:s=>['受容体がそろっています。アセチルコリンがつくと、筋肉が縮みます','重症筋無力症では、抗体が受容体をふさぎます。刺激して、縮み方をくらべましょう','抗コリンエステラーゼ薬を使った状態です。アセチルコリンが分解されにくくなります'][s.mg]}],
  tick(s,d){s.t+=d;if(s.run>=0){s.run+=d;if(s.ok){const arrv=s.my?4.2:1.6;if(s.run>arrv&&!s.rel){s.rel=1;for(let i=0;i<14;i++)s.A.push({x:300+(i%7)*18+Math.random()*6,y:262,v:26+Math.random()*16,u:0,s:i%7})}}else if(s.run>1)s.run=-1}
    let on=0;s.A.forEach(a=>{if(a.y<312)a.y+=a.v*d;else{a.u+=d;const free=!s.mg||a.s%3===1;if(free)on++}});s.A=s.A.filter(a=>a.u<(s.mg===2?3.4:1.5));
    const g=s.mg===1?cl(on/14,0,.3):s.mg===2?cl(on/4.5,0,.85):cl(on/8,0,1);s.c+=(g-s.c)*Math.min(1,d*6);if(s.rel&&!s.A.length&&s.c<.02&&s.run>2)s.run=-1},
  draw(s){let o='';const y=70,x0=112,x1=452,arrv=s.my?4.2:1.6,p=s.ok&&s.run>=0?cl(s.run/arrv,0,1):-1;
    o+=ln(`M60 70L22 34M60 70L16 72M60 70L26 108`,'#8d74c4',7)+ln(`M60 ${y}H${x1}`,'#8d74c4',12)+dot(62,y,30,'#d9c8f2','#7a5bb8')+dot(62,y,10,'#7a5bb8')+T(66,124,'神経細胞',{s:16});
    for(let i=0;i<6;i++){const x=x0+i*56;if(!s.my)o+=`<rect x="${x}" y="${y-15}" width="46" height="30" rx="14" fill="#fdebc8" stroke="#c98a2b" stroke-width="2"/>`;else o+=`<rect x="${x+8}" y="${y-13}" width="18" height="8" rx="4" fill="#f1dfc0" stroke="#c98a2b" stroke-dasharray="3 3"/>`}
    if(p>=0&&p<1){let q=p;if(!s.my)q=Math.floor(p*7)/7+(Math.min(1,(p*7%1)*2.2)/7);const x=mix(96,x1,q);o+=`<text x="${n(x)}" y="${y+13}" text-anchor="middle" font-size="38">⚡</text>`+arr(x,26,x,46,RED,3)+T(x,20,'Na⁺',{s:16,c:RED})}
    if(s.run>=0&&!s.ok)o+=T(62,28,'…しーん',{s:17});
    o+=T(280,112,s.my?'髄鞘がこわれた神経':'髄鞘（カバー）のある神経',{s:16})+ln('M452 82C470 140 440 170 420 186','#8d74c4',3,.7)+T(300,148,'↓ 端を大きく見ると',{s:16});
    // 刺激メーター
    o+=T(24,166,'刺激',{a:'start',s:16})+box(24,176,30,170,'#fff')+`<rect x="26" y="${n(344-166*s.st/100)}" width="26" height="${n(166*s.st/100)}" rx="8" fill="${s.st>=45?RED:'#9bb8dd'}"/>`+ln(`M18 ${n(344-166*.45)}H62`,INK,3)+T(68,274,'閾値',{a:'start',s:16});
    // シナプス
    o+=`<path d="M262 160H466V236C466 262 446 262 430 262H298C282 262 262 262 262 236Z" fill="#e9dff7" stroke="#7a5bb8" stroke-width="3"/>`+T(364,184,'神経の端',{s:16});
    if(!s.rel||s.run<0)for(let i=0;i<7;i++)o+=dot(300+i*20,216+(i%2)*16,7,'#f6b04a','#a86a00');
    const k=s.c;for(let i=0;i<7;i++){const x=300+i*20,bl=s.mg&&i%3!==1;o+=`<path d="M${x-7} 318V326Q${x} 334 ${x+7} 326V318" fill="#fff" stroke="${bl?'#8a8794':BLU}" stroke-width="3"/>`+(bl?T(x,322,'✕',{s:16,c:RED}):'')}
    o+=`<rect x="${n(262+k*22)}" y="336" width="${n(204-k*44)}" height="${n(28+k*14)}" rx="14" fill="#e2606c" stroke="#9d1c2b" stroke-width="3"/>`+T(364,358+k*5,k>.6?'筋肉 ギュッ！':k>.12?'弱く縮む…':'筋肉',{s:17,c:'#fff'});
    s.A.forEach(a=>o+=dot(a.x,Math.min(a.y,312),6,'#f6b04a','#a86a00'));
    return o+T(250,290,'すきま',{a:'end',s:16})+T(250,328,'受容体',{a:'end',s:16,c:BLU})+T(250,222,'アセチル',{a:'end',s:16,c:'#9a5a00'})+T(250,242,'コリン',{a:'end',s:16,c:'#9a5a00'})}};

/* 4. 血糖 */
LABS.sugar={title:'食べたり動いたりして、血糖を動かしてみよう',h:360,
  init:()=>({G:100,ty:0,food:0,ex:0,inj:0,H:[],hc:0,ins:14,glu:20}),
  hello:'「食べる」や「運動する」を押すと、血糖の線が動きます。インスリンとグルカゴンの量にも注目してください',
  ctl:[{l:'🍙 食べる',f:s=>{s.food+=5;return ['血糖が上がると、膵臓のB細胞がインスリンを出します。糖が細胞に入り、血糖は元にもどります','1型ではインスリンが出ないので、血糖は上がったままです。注射でおぎなう必要があります','2型ではインスリンが効きにくいので、血糖がなかなか下がりません'][s.ty]}},
    {l:'🏃 運動する',f:s=>{s.ex=4;return '筋肉が糖を使うので、血糖が下がります。下がりすぎないように、A細胞がグルカゴンを出して、肝臓から糖を出します'}},
    {l:'💉 インスリン注射',f:s=>{s.inj=6;return s.ty?'注射したインスリンで、糖が細胞に入ります。食事をとらずに打つと、低血糖になることがあります':'血糖がふつうの人に打つと、下がりすぎて低血糖になります。冷汗やふるえが出たら、ブドウ糖をとります'}},
    {g:'からだのようす',o:['ふつう','1型糖尿病','2型糖尿病'],k:'ty',f:s=>['食後でも、血糖はすぐに元の範囲へもどります','インスリンを作るB細胞がこわれています。糖が血液に残り、血糖が高くなります','インスリンが足りないか、効きにくい状態です。血糖は、いつも少し高めです'][s.ty]}],
  tick(s,d){const G=s.G;s.ins=cl((G-90)*.9+10,2,100)*[1,0,1][s.ty]+(s.inj>0?55:0);s.glu=s.ty?Math.max(25,cl((95-G)*2+20,4,100)):cl((95-G)*2+20,4,100);
    let v=s.glu*.6+(s.food>0?16:0)-s.ins*.4*(G/100)*(s.ty===2?.28:1)-G*.03-(G>180?(G-180)*.05:0)-(s.ex>0?16:0);s.G=cl(G+v*d,38,420);
    s.food=Math.max(0,s.food-d);s.ex=Math.max(0,s.ex-d);s.inj=Math.max(0,s.inj-d);s.hc+=d;if(s.hc>.12){s.hc=0;s.H.push(s.G);if(s.H.length>130)s.H.shift()}
    if(s.G<70&&!s.low){s.low=1;s.say('低血糖です。冷汗、ふるえ、動悸が出ます。意識があれば、ブドウ糖をとります。「食べる」を押してみましょう')}if(s.G>85)s.low=0},
  draw(s){const Y=g=>250-(cl(g,40,400)-40)/360*216;let o=`<rect x="62" y="${n(Y(140))}" width="270" height="${n(Y(70)-Y(140))}" fill="#dff2e6"/><rect x="62" y="${n(Y(70))}" width="270" height="${n(250-Y(70))}" fill="#e3edfb"/>`;
    [70,140,200,300].forEach(g=>o+=ln(`M62 ${n(Y(g))}H332`,'#cfc8be',1)+T(56,Y(g)+6,g,{a:'end',s:16}));
    o+=ln('M62 24V250H332',INK,2)+T(66,22,'血糖（mg/dL）',{a:'start',s:16});if(s.H.length>1)o+=ln('M'+s.H.map((g,i)=>n(62+i*2.05)+' '+n(Y(g))).join('L'),s.G<70?BLU:s.G>200?RED:GRN,5);
    const x=62+(s.H.length-1)*2.05;o+=dot(Math.max(62,x),Y(s.G),8,s.G<70?BLU:s.G>200?RED:GRN)+T(406,52,'今の血糖',{s:16})+T(406,92,Math.round(s.G),{s:34,c:s.G<70?BLU:s.G>200?RED:GRN})+T(406,114,s.G<70?'低血糖':s.G>200?'高い':s.G>140?'少し高い':'ちょうどよい',{s:17})+T(406,164,s.G<70?'🥶':s.food>0?'😋':s.ex>0?'🏃':s.G>250?'🥵':'😊',{s:40});
    o+=T(20,290,'インスリン（下げる）',{a:'start',s:16,c:BLU})+bar(208,276,250,s.ins,BLU)+T(20,320,'グルカゴン（上げる）',{a:'start',s:16,c:ORG})+bar(208,306,250,s.glu,ORG);
    return o+T(240,350,'緑の帯が、ちょうどよい範囲のめやすです',{s:16})}};

/* 5. 酸塩基 */
LABS.ph={title:'CO₂とHCO₃⁻を動かして、pHを変えてみよう',h:330,
  init:()=>({c:40,b:24,cc:40,bb:24}),
  hello:'CO₂は酸、HCO₃⁻はアルカリです。2つの量を動かすと、血液のpHの針が動きます',
  ctl:[{g:'何が起こったかを選ぶ',o:['ふつう','息が十分にできない','過換気','下痢が続く','嘔吐が続く'],k:'sc',f:s=>{[[40,24],[65,25],[22,23],[40,14],[40,35]][s.sc||0].forEach((v,i)=>s[i?'b':'c']=v);
      return ['pHは7.4くらいで、ちょうどよい状態です','CO₂がはき出せず、たまります。酸がふえるので、呼吸性アシドーシスです','息をはきすぎて、CO₂がへります。酸がへるので、呼吸性アルカローシスです','アルカリの腸液が出て、HCO₃⁻がへります。代謝性アシドーシスです','酸である胃液を失うので、HCO₃⁻がふえます。代謝性アルカローシスです'][s.sc||0]}},
    {l:'🫁 からだに助けてもらう（代償）',f:s=>{const p=6.1+Math.log10(s.b/(.03*s.c));if(p>=7.35&&p<=7.45)return '今はちょうどよいので、助けはいりません';const resp=Math.abs(s.c-40)/40>Math.abs(s.b-24)/24;
      if(resp){s.b=cl(.03*s.c*Math.pow(10,(p<7.4?7.34:7.46)-6.1),8,45);return p<7.4?'腎臓がHCO₃⁻をふやして、酸を打ち消します。肺の問題は、腎臓が何日かかけて助けます':'腎臓がHCO₃⁻をへらして、つりあわせます。肺の問題は、腎臓が何日かかけて助けます'}
      s.c=cl(s.b/(.03*Math.pow(10,(p<7.4?7.34:7.46)-6.1)),15,80);return p<7.4?'肺が呼吸を深く速くして、CO₂をはき出します。代謝の問題は、肺がすぐに助けます':'肺が呼吸をへらして、CO₂をためます。代謝の問題は、肺がすぐに助けます'}},
    {r:'CO₂（酸）',k:'c',min:15,max:80,f:s=>s.c>45?'CO₂がふえました。酸がふえたので、pHは下がります':s.c<35?'CO₂がへりました。酸がへったので、pHは上がります':'CO₂は、ふつうの量です'},
    {r:'HCO₃⁻（アルカリ）',k:'b',min:8,max:45,f:s=>s.b>26?'HCO₃⁻がふえました。アルカリがふえたので、pHは上がります':s.b<22?'HCO₃⁻がへりました。アルカリがへったので、pHは下がります':'HCO₃⁻は、ふつうの量です'}],
  tick(s,d){s.cc+=(s.c-s.cc)*Math.min(1,d*4);s.bb+=(s.b-s.bb)*Math.min(1,d*4)},
  draw(s){const p=6.1+Math.log10(s.bb/(.03*s.cc)),X=v=>240+(cl(v,7,7.8)-7.4)*540,q=p<7.35?0:p>7.45?2:1;
    let o=`<rect x="24" y="66" width="${n(X(7.35)-24)}" height="40" fill="#f9c0c0"/><rect x="${n(X(7.35))}" y="66" width="54" height="40" fill="#a9dcbb"/><rect x="${n(X(7.45))}" y="66" width="${n(456-X(7.45))}" height="40" fill="#c4d9f5"/><rect x="24" y="66" width="432" height="40" fill="none" stroke="${INK}" stroke-width="2"/>`;
    o+=T(110,92,'酸性へ',{s:17})+T(370,92,'アルカリ性へ',{s:17})+T(X(7.35)-4,128,'7.35',{s:16,a:'end'})+T(X(7.45)+4,128,'7.45',{s:16,a:'start'})+`<path d="M${n(X(p))} 70l-12 -20h24Z" fill="${RED}" stroke="${INK}" stroke-width="2"/>`+T(cl(X(p),80,400),38,'pH '+p.toFixed(2),{s:24,c:[RED,GRN,BLU][q]});
    // てんびん
    const a=cl((7.4-p)*70,-16,16),r=a*Math.PI/180,dx=130*Math.cos(r),dy=130*Math.sin(r),L=[240-dx,216+dy],R=[240+dx,216-dy];
    o+=ln('M240 216V290M200 292H280',INK,6)+ln(`M${n(L[0])} ${n(L[1])}L${n(R[0])} ${n(R[1])}`,INK,6)+dot(240,216,8,'#fff');
    o+=dot(L[0],L[1]-20,12+s.cc*.26,'#f08a94')+T(L[0],L[1]-14,'CO₂',{s:17})+dot(R[0],R[1]-20,12+s.bb*.44,'#8db9ee')+T(R[0],R[1]-14,'HCO₃⁻',{s:16});
    return o+T(240,320,['アシドーシス（酸性にかたむく）','ちょうどよい','アルカローシス（アルカリ性にかたむく）'][q],{s:19,c:[RED,GRN,BLU][q]})}};

/* 6. 自律神経 */
LABS.auto={title:'交感神経と副交感神経を、切りかえてみよう',h:366,
  init:()=>({v:50,m:50,b:0,t:0}),
  hello:'「戦う」か「休む」を選んでください。目、心臓、気管支、胃、膀胱が、それぞれどう変わるかを見ます',
  ctl:[{l:'🐻 クマに出会った！（交感神経）',f:s=>{s.m=100;return '戦うか逃げるために、交感神経が働きます。瞳孔がひらき、脈は速く、気管支は広がります。消化と排尿は、あと回しです'}},
    {l:'🛋 ごはんのあと、ひと休み（副交感神経）',f:s=>{s.m=0;return '休むために、副交感神経が働きます。瞳孔は縮み、脈はゆっくりです。胃腸がよく動き、尿も出やすくなります'}},
    {r:'副交感 ←→ 交感',k:'m',f:s=>s.m>60?'交感神経が強くなりました。からだは活動の準備をします':s.m<40?'副交感神経が強くなりました。からだは休んで、エネルギーをためます':'2つの神経が、ほどよくつりあっています'}],
  tick(s,d){s.v+=(s.m-s.v)*Math.min(1,d*3);s.t+=d;s.b+=d*mix(.8,2.4,s.v/100);s.g=(s.g||0)+d*mix(3,.1,s.v/100)},
  draw(s){const k=s.v/100,C=k>.6?RED:k<.4?BLU:GRN,be=.5+.5*Math.cos((s.b%1)*6.28),cell=(x,y,t,u)=>`<rect x="${x}" y="${y}" width="148" height="150" rx="16" fill="#fff" stroke="${C}" stroke-width="3"/>`+T(x+74,y+24,t,{s:17})+T(x+74,y+138,u,{s:17,c:C});
    const w=(a,b,c)=>k>.6?a:k<.4?b:c||'ふつう';let o=`<rect width="480" height="366" rx="16" fill="${k>.6?'#fdecec':k<.4?'#eaf2fc':'#eef7f0'}"/>`;
    o+=cell(10,10,'瞳孔',w('ひらく','縮む'))+`<ellipse cx="84" cy="78" rx="56" ry="32" fill="#fff" stroke="${INK}" stroke-width="3"/>`+dot(84,78,28,'#9a6a3a')+dot(84,78,mix(6,22,k),'#111');
    o+=cell(166,10,'心臓','脈 '+Math.round(mix(52,125,k)))+`<path transform="translate(240 80) scale(${n(1+.25*be)})" d="M0 -14C-20 -34 -46 -8 0 28C46 -8 20 -34 0 -14Z" fill="#e2384a" stroke="${INK}" stroke-width="2"/>`;
    o+=cell(322,10,'気管支',w('広がる','せまくなる'))+dot(396,78,38,'#f6b8c0')+dot(396,78,mix(11,29,k),'#fff');
    const q=k<.6?Math.sin(s.g*2)*5*(1-k):0;o+=cell(88,186,'胃腸',w('止まりぎみ','よく動く'))+`<path d="M150 222C150 240 132 246 130 268C130 294 170 302 188 284C204 268 200 ${n(236+q)} 178 ${n(238-q)}C168 240 166 232 166 222Z" fill="#f0929a" stroke="${INK}" stroke-width="3"/>`+(k<.4?T(210,262,'〜',{s:28,c:C}):'');
    o+=cell(244,186,'膀胱',w('ためる','出す'))+`<path d="M282 236C282 224 354 224 354 236C358 270 334 284 324 288V${n(k<.4?306:292)}M282 236C278 270 302 284 312 288V${n(k<.4?306:292)}" fill="none" stroke="${INK}" stroke-width="3"/><path d="M286 250H350C348 272 332 282 318 284C304 282 288 272 286 250Z" fill="#fbe08a"/>`+(k<.4?ln(`M318 290V${n(300+4*Math.sin(s.t*9))}`,'#e0b000',6):ln('M308 290H328',C,5));
    return o+T(240,358,k>.6?'交感神経（戦う・逃げる）':k<.4?'副交感神経（休む・食べる）':'つりあっている',{s:18,c:C})}};

/* 7. 薬の血中濃度 */
LABS.conc={title:'薬の量と間隔を変えて、血液の濃さを見てみよう',h:372,
  init:()=>({dose:50,gap:8,gi:1,kid:0,t:0,C:0,D:0,nx:.01,H:[],hc:0,st:0}),
  hello:'ピンクの帯より上は中毒、水色の帯より下は効かない濃さです。真ん中の緑の帯に入るように、量と間隔を選んでください',
  ctl:[{r:'1回の量',k:'dose',min:20,max:100,f:s=>s.dose>70?'1回の量をふやしました。濃さの山が高くなり、中毒の帯に入りやすくなります':s.dose<35?'1回の量をへらしました。緑の帯にとどかず、効かないことがあります':'ちょうどよいくらいの量です'},
    {g:'飲む間隔',o:['4時間ごと','8時間ごと','12時間ごと'],k:'gi',f:s=>{s.gap=[4,8,12][s.gi||0];s.nx=Math.min(s.nx,s.t+s.gap);return ['間隔が短いと、前の薬が残っているうちに次が加わり、どんどんたまります','次の薬を、濃さが下がりきる前に飲むと、よい濃さが続きます','間隔が長いと、次に飲む前に濃さが下がり、効き目が切れやすくなります'][s.gi||0]}},
    {g:'腎臓のはたらき',o:['ふつう','弱っている'],k:'kid',f:s=>s.kid?'薬を尿に出せないので、同じ量でもたまっていきます。量をへらすか、間隔をあける必要があります':'薬は、少しずつ尿に出ていきます'},
    {l:'💉 静脈内注射を1回',f:s=>{s.C+=s.dose*.55;return '注射は直接血液に入るので、濃さが一気に上がります。飲み薬は、ゆっくり山になります'}}],
  tick(s,d){const h=d*2.4;s.t+=h;if(s.t>=s.nx){s.D+=s.dose;s.nx=s.t+s.gap;s.pill=1}s.pill=Math.max(0,(s.pill||0)-d);const a=s.D*(1-Math.exp(-h*.8));s.D-=a;s.C+=a*.72;s.C*=Math.exp(-h*(s.kid?.045:.13));s.C=Math.min(s.C,170);
    s.hc+=d;if(s.hc>.1){s.hc=0;s.H.push(s.C);if(s.H.length>150)s.H.shift()}
    const z=s.C>80?2:s.C<25?0:1;if(z===2&&s.z!==2)s.say('中毒の帯に入りました。量をへらすか、間隔をあけましょう');s.z=z},
  draw(s){const Y=c=>280-Math.min(c,125)*2;let o=box(56,30,300,90,'#fbd5da')+box(56,120,300,110,'#dff2e6')+box(56,230,300,50,'#dcebfb')+T(206,52,'中毒が起こる濃さ',{s:16,c:RED})+T(206,142,'ちょうどよい濃さ',{s:16,c:GRN})+T(206,270,'効かない濃さ',{s:16,c:BLU});
    if(s.H.length>1)o+=ln('M'+s.H.map((c,i)=>n(58+i*1.97)+' '+n(Y(c))).join('L'),INK,4);const x=58+Math.max(0,s.H.length-1)*1.97;o+=dot(x,Y(s.C),8,s.C>80?RED:s.C<25?BLU:GRN);
    o+=T(28,160,'濃',{s:17})+T(28,182,'さ',{s:17})+T(206,306,'時間が進む →',{s:16});
    o+=T(418,70,s.C>80?'🤢':s.C<25?'😣':'😊',{s:44})+T(418,112,s.C>80?'中毒':s.C<25?'効かない':'効いている',{s:17,c:s.C>80?RED:s.C<25?BLU:GRN})+T(418,170,'💊',{s:s.pill>0?44:24})+T(418,206,s.pill>0?'飲みました':'次を待つ',{s:16})+T(418,244,'およそ',{s:16})+T(418,266,Math.floor(s.t/24)+1+'日目',{s:17});
    return o+T(240,340,'線の形は、おおまかなイメージです。',{s:16})+T(240,362,'本当の量は、薬ごとに医師が決めます',{s:16})}};

/* 8. 点滴の滴下 */
LABS.drip={title:'点滴の速さを、計算して合わせよう',h:392,
  init:()=>({ml:500,hr:5,mi:1,hi:1,set:0,r:20,t:0,k:0,y:-1,cnt:0}),
  hello:'量、時間、セットを選ぶと、1分の滴の数が計算されます。下のつまみを動かして、落ちる速さを合わせてください',
  ctl:[{g:'入れる量',o:['200mL','500mL','1000mL'],k:'mi',f:s=>{s.ml=[200,500,1000][s.mi||0];return '量が多いほど、同じ時間で入れるには速く落とす必要があります'}},
    {g:'入れる時間',o:['2時間','5時間','10時間'],k:'hi',f:s=>{s.hr=[2,5,10][s.hi||0];return '時間は、必ず分に直して計算します。1時間は60分です'}},
    {g:'点滴のセット',o:['20滴で1mL','60滴で1mL'],k:'set',f:s=>s.set?'小児用や微量用のセットです。1滴が小さいので、滴の数は3倍になります':'成人用のセットです'},
    {r:'落ちる速さ（1分の滴の数）',k:'r',min:5,max:200,f:s=>{const w=s.w,v=s.r;return Math.abs(v-w)<=Math.max(1,w*.06)?'ぴったりです。1分に約'+Math.round(w)+'滴です':v>w?'速すぎます。心臓に負担がかかることがあります。もう少しゆっくりにします':'おそすぎます。時間内に入りきりません。もう少し速くします'}}],
  tick(s,d){s.w=s.ml*(s.set?60:20)/(s.hr*60);s.t+=d;s.k+=d*s.r/60;if(s.k>=1){s.k%=1;s.y=0;s.cnt++}if(s.y>=0){s.y+=d*3.2;if(s.y>1)s.y=-1}},
  draw(s){const w=s.w||s.ml*20/(s.hr*60),ok=Math.abs(s.r-w)<=Math.max(1,w*.06),c=ok?GRN:s.r>w?RED:BLU,g=s.set?60:20;let o=box(40,14,90,96,'#e3f2fd')+`<rect x="42" y="44" width="86" height="64" rx="8" fill="#9fd3f5"/>`+T(85,82,s.ml+'mL',{s:17});
    o+=ln('M85 110V134',INK,5)+`<path d="M58 136H112V216Q85 236 58 216Z" fill="#fff" stroke="${INK}" stroke-width="2.5"/><path d="M60 190H110V215Q85 233 60 215Z" fill="#9fd3f5"/>`+ln('M85 134V146',INK,4);
    if(s.y>=0)o+=`<path transform="translate(85 ${n(150+s.y*36)}) scale(${s.set?.7:1.1})" d="M0 -10C6 0 7 4 0 7C-7 4 -6 0 0 -10Z" fill="#2a8fd0"/>`;
    o+=ln('M85 226V300C85 330 130 330 170 330',INK,3)+box(66,252,38,30,c)+T(85,360,ok?'😊':s.r>w?'🥵':'😪',{s:34})+T(170,356,'患者さんへ',{s:16});
    o+=box(170,14,296,150,'#fff7ec')+T(318,40,'1分の滴の数',{s:18})+T(318,70,`${s.ml}mL × ${g}滴 ÷ ${s.hr*60}分`,{s:18})+T(318,108,'＝ 約'+Math.round(w)+'滴',{s:26,c:RED})+T(318,144,`${s.hr}時間 × 60 ＝ ${s.hr*60}分`,{s:16});
    o+=box(170,178,296,108,ok?'#dff2e6':'#fff')+T(318,204,'今の速さ',{s:17})+T(318,238,'1分に '+Math.round(s.r)+'滴',{s:24,c})+T(318,268,ok?'ぴったりです':s.r>w?'速すぎます':'おそすぎます',{s:18,c});
    return o+T(330,316,ok?'10秒では、約'+Math.round(w/6*10)/10+'滴です':'つまみで合わせましょう',{s:16})}};

/* 9. START法トリアージ */
const TG=['黒','赤','黄','緑'],TC=['#3a3a42','#d6273a','#f2c230','#2f9f5b'],TW=['救命がむずかしい','すぐに治療','待てる重症','軽い'];
LABS.triage={title:'START法で、色のタグを決めてみよう',h:400,
  init:()=>({w:0,b:0,r:0,p:0,m:0,t:0}),
  hello:'災害のとき、治療の順番を決める方法です。けがをした人のようすを選ぶと、上から順に進み、タグの色が決まります',
  ctl:[{g:'歩けますか',o:['歩けない','歩ける'],k:'w',f:s=>s.w?'歩ける人は、まず緑です。あとで、もう一度くわしく見ます':'歩けない人は、次に呼吸を見ます'},
    {g:'呼吸のようす',o:['1分に10〜29回','1分に30回以上など','気道を開くと、もどる','気道を開いても、ない'],k:'b',f:s=>['呼吸は落ち着いています。次に、血液の流れを見ます','速すぎる、または遅すぎる呼吸は、赤です','気道を開いて息がもどったら、赤です','気道を開いても息がなければ、黒です'][s.b]},
    {g:'血液の流れ',o:['手首の脈がふれる','手首の脈がふれない'],k:'p',f:s=>s.p?'血液が十分に流れていません。赤です':'流れています。最後に、意識を見ます'},
    {g:'「手をにぎって」',o:['できる','できない'],k:'m',f:s=>s.m?'言葉に従えないので、赤です':'言葉に従えます。歩けないけれど待てるので、黄です'}],
  tick(s,d){s.t+=d},
  draw(s){const P=[];let c=-1;P.push(['歩ける？',s.w?'はい':'いいえ',s.w?3:-1]);if(s.w)c=3;
    if(c<0){const v=[-1,1,1,0][s.b];P.push(['呼吸は？',['落ち着く','速い・遅い','もどった','ない'][s.b],v]);c=v}
    if(c<0){P.push(['脈は？',s.p?'ふれない':'ふれる',s.p?1:-1]);if(s.p)c=1}
    if(c<0){P.push(['指示に従う？',s.m?'できない':'できる',s.m?1:2]);c=s.m?1:2}
    let o='';['歩ける？','呼吸は？','脈は？','指示に従う？'].forEach((q,i)=>{const y=16+i*84,a=P[i];o+=box(16,y,150,56,a?'#fff7ec':'#f1efec',a?INK:'#cfc8be')+T(91,y+35,q,{s:18,c:a?INK:'#77727c'});
      if(i<3)o+=arr(91,y+58,91,y+80,P[i+1]?INK:'#d8d2ca',P[i+1]?5:3);if(a){o+=T(230,y+24,a[1],{s:17});if(a[2]>=0)o+=arr(172,y+38,292,y+38,TC[a[2]],6)}});
    const q=1+.03*Math.sin(s.t*5);o+=`<g transform="translate(384 150) scale(${n(q*10)/10})">`+`<rect x="-78" y="-120" width="156" height="240" rx="14" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="0" cy="-98" r="8" fill="#fff" stroke="${INK}" stroke-width="2"/><rect x="-66" y="-74" width="132" height="110" rx="10" fill="${TC[c]}"/></g>`;
    o+=T(384,150,TG[c],{s:46,c:c===2?INK:'#fff'})+T(384,218,TW[c],{s:17})+T(384,246,['区分0','区分Ⅰ','区分Ⅱ','区分Ⅲ'][c],{s:17});
    return o+T(384,306,'治療の順番',{s:16})+T(384,332,'赤 → 黄 → 緑 → 黒',{s:17})+T(240,372,'タグは右の手首につけます。何回もくり返して見ます',{s:16})}};

/* 10. 子どもの成長 */
const GR=[[0,3,50,'👶','口に入ったものを吸う','泣いて知らせる'],[3,6,61,'👶','首がすわりはじめる','「あーうー」と言う'],[5,7.3,65,'👶','寝返りをする','あやすと笑う'],[7,8,69,'👶','支えなしで座る','人見知りをする'],[9,8.6,71,'🧒','つかまり立ちをする','まねをする'],[12,9,75,'🧒','指先で小さい物をつまむ','意味のある言葉（ママ）'],[18,10.5,81,'🧒','じょうずに歩く','「ワンワン」など、言葉がふえる'],[24,12,87,'🧒','ボールをける・階段をのぼる','2つの言葉をつなげる'],[36,14,95,'🧒','三輪車に乗る','名前と年を言う'],[48,16,102,'🧒','片足でケンケンする','4つくらいの色がわかる'],[60,18,108,'🧒','スキップをする','じゃんけんの勝ち負けがわかる']];
LABS.grow={title:'つまみを動かして、子どもを育ててみよう',h:352,
  init:()=>({a:0,t:0}),
  hello:'生まれてから5歳までの成長です。つまみを右へ動かすと、体重、身長、できることが変わります',
  ctl:[{r:'年齢（0歳から5歳）',k:'a',min:0,max:60,f:s=>{const g=GR.filter(x=>x[0]<=s.a).pop();return (g[0]<1?'生まれたばかりです':g[0]<12?'生後'+g[0]+'か月ごろです':g[0]===18?'1歳6か月ごろです':g[0]/12+'歳ごろです')+'。からだでは「'+g[4]+'」、言葉や心では「'+g[5]+'」がめやすです'}},
    {l:'🎯 1歳を見る',f:s=>{s.a=12;return '1歳では、体重は生まれたときの約3倍の9キログラム、身長は約1.5倍の75センチメートルです'}},{l:'🎯 4歳を見る',f:s=>{s.a=48;return '4歳では、身長は生まれたときの約2倍の100センチメートルになります'}}],
  tick(s,d){s.t+=d},
  draw(s){let i=0;while(i<GR.length-1&&GR[i+1][0]<=s.a)i++;const A=GR[i],B=GR[i+1]||A,k=B===A?0:(s.a-A[0])/(B[0]-A[0]),W=mix(A[1],B[1],k),H=mix(A[2],B[2],k),h=H*2.0,m=Math.round(s.a),g=A;
    let o=ln('M36 262H190',INK,3)+ln('M44 262V40',INK,2);[50,75,100].forEach(v=>o+=ln(`M38 ${262-v*2}H50`,INK,2)+T(60,268-v*2,v,{a:'start',s:16}));
    const x=140,hd=mix(h/4,h/5.6,s.a/60),y=262-h;o+=`<ellipse cx="${x}" cy="${n(y+hd/2)}" rx="${n(hd*.46)}" ry="${n(hd/2)}" fill="#fde2d3" stroke="${INK}" stroke-width="2"/>`+dot(x-hd*.16,y+hd*.52,2.2,INK)+dot(x+hd*.16,y+hd*.52,2.2,INK)+ln(`M${n(x-hd*.12)} ${n(y+hd*.72)}Q${x} ${n(y+hd*.84)} ${n(x+hd*.12)} ${n(y+hd*.72)}`,INK,2)+`<rect x="${n(x-hd*.42)}" y="${n(y+hd)}" width="${n(hd*.84)}" height="${n(h*.42)}" rx="${n(hd*.25)}" fill="#8fd0a8" stroke="${INK}" stroke-width="2"/>`+ln(`M${n(x-hd*.2)} ${n(y+hd+h*.42)}V258M${n(x+hd*.2)} ${n(y+hd+h*.42)}V258`,INK,5)+ln(`M${n(x-hd*.42)} ${n(y+hd+8)}L${n(x-hd*.8)} ${n(y+hd+h*.24)}M${n(x+hd*.42)} ${n(y+hd+8)}L${n(x+hd*.8)} ${n(y+hd+h*.24)}`,INK,5);
    o+=T(46,30,'身長（cm）',{a:'start',s:16})+T(120,290,m<12?'生後'+m+'か月':Math.floor(m/12)+'歳'+(m%12?m%12+'か月':''),{s:20,c:RED});
    o+=box(212,20,254,84,'#fff7ec')+T(276,46,'体重',{s:16})+T(276,78,W.toFixed(1)+'kg',{s:22})+T(404,46,'身長',{s:16})+T(404,78,Math.round(H)+'cm',{s:22})+T(276,97,'約'+(W/3).toFixed(1)+'倍',{s:16,c:BLU})+T(404,97,'約'+(H/50).toFixed(1)+'倍',{s:16,c:BLU});
    o+=box(212,116,254,72,'#dff2e6')+T(339,140,'からだ',{s:16,c:GRN})+T(339,168,g[4],{s:16})+box(212,200,254,72,'#e3edfb')+T(339,224,'言葉・心',{s:16,c:BLU})+T(339,252,g[5],{s:16});
    return o+T(240,322,'倍は、生まれたとき（3kg・50cm）と比べた数です',{s:16})+T(240,344,'育つ速さは、一人ひとりちがいます',{s:16})}};

/* 共通の枠と、めたんの説明 */
let voice=true;try{voice=localStorage.getItem('kango-lab-voice')!=='0'}catch(e){}
const V=[];
function talk(t){if(window.VO)VO.stop();if(window.speechSynthesis)speechSynthesis.cancel();if(!voice)return;const y=window.yomi?yomi(t):t;window.VO?VO.play(y,null,()=>tts(y)):tts(y)}
function tts(t){if(!window.speechSynthesis)return;const u=new SpeechSynthesisUtterance(t);u.lang='ja-JP';u.rate=.95;u.pitch=1.15;speechSynthesis.speak(u)}
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
document.querySelectorAll('.lab').forEach(r=>{
  const D=LABS[r.dataset.lab];if(!D)return;const s=D.init();
  r.append(el('div','lab-h','🖐 '+D.title));const st=el('div','lab-s');st.innerHTML=`<svg viewBox="0 0 480 ${D.h}" role="img" aria-label="${D.title}" font-family="Zen Maru Gothic,Hiragino Maru Gothic ProN,Noto Sans JP,sans-serif" font-weight="700"></svg>`;const g=st.firstChild;r.append(st);
  const b=el('div','lab-m');b.setAttribute('aria-live','polite');const p=el('p');b.append(el('b','','🎀 めたん'),p);
  const vb=el('button','lab-v');vb.type='button';const vl=()=>{vb.textContent=voice?'🔊 声あり':'🔇 声なし';vb.setAttribute('aria-pressed',voice)};vb.onclick=()=>{voice=!voice;try{localStorage.setItem('kango-lab-voice',voice?1:0)}catch(e){}V.forEach(f=>f());talk(p.textContent)};V.push(vl);vl();b.append(vb);r.append(b);
  const say=(t,q)=>{if(!t)return;p.textContent=t+'。';if(!q)talk(t+'。')};s.say=say;say(D.hello,1);
  const C=el('div','lab-c'),upd=[],sync=()=>upd.forEach(f=>f());
  D.ctl.forEach(c=>{
    if(c.l){const x=el('button','lab-b',c.l);x.type='button';x.onclick=()=>{say(c.f(s));sync()};C.append(x)}
    else if(c.o){const w=el('div','lab-g');w.setAttribute('role','group');w.setAttribute('aria-label',c.g);w.append(el('span','',c.g));c.o.forEach((o,i)=>{const x=el('button','lab-o',o);x.type='button';x.onclick=()=>{s[c.k]=i;say(c.f(s));sync()};upd.push(()=>x.setAttribute('aria-pressed',(s[c.k]||0)===i));w.append(x)});C.append(w)}
    else{const w=el('label','lab-r');w.append(el('span','',c.r));const x=el('input');x.type='range';x.min=c.min||0;x.max=c.max||100;x.value=s[c.k];x.oninput=()=>{s[c.k]=+x.value;s.to=null;p.textContent=c.f(s)+'。';sync()};x.onchange=()=>say(c.f(s));upd.push(()=>{if(document.activeElement!==x||s.to)x.value=s[c.k]});w.append(x);C.append(w);s.live=(s.live||[]).concat(()=>{if(s.to)x.value=s[c.k]})}
  });
  const z=el('button','lab-o','↺ はじめから');z.type='button';z.onclick=()=>{const L=s.live;Object.keys(s).forEach(k=>delete s[k]);Object.assign(s,D.init(),{say,live:L});say(D.hello);sync();document.activeElement.blur();D.ctl.forEach((c,i)=>{if(c.r)r.querySelectorAll('input')[D.ctl.filter(q=>q.r).indexOf(c)].value=s[c.k]})};C.append(z);
  r.append(C);sync();D.tick(s,.016);g.innerHTML=D.draw(s);
  let on=false,last=0;const f=t=>{if(!on)return;const d=Math.min(.05,(t-last)/1000||.016);last=t;D.tick(s,d);(s.live||[]).forEach(x=>x());g.innerHTML=D.draw(s);requestAnimationFrame(f)};
  new IntersectionObserver(e=>{const v=e[e.length-1].isIntersecting;if(v&&!on){on=true;last=performance.now();requestAnimationFrame(f)}else if(!v)on=false}).observe(st);
  r.lab={s,D,g}});
})();
