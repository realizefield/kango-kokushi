/* COPDの動く解説。絵と台本。声は mov/copd/番号.mp3。 f は [声の長さに対する割合, 進み具合]。v は声だけの読み方（koe.py が使う） */
(()=>{
const {INK,RED,BLUE,GREEN,PURPLE,GRAY,mix,n,ease,clamp,seg,bg,g,text,tag,head,line,arrow}=MOV_AN;
const D=MOV_DRAW,PK="#fbd5da",PKL="#c56a78",WALL="#c23a4b",SKY="#6aa9d8",YEL="#ffd34d";
/* 顔。m: 1=にっこり 0=ふつう -1=つらい 2=ねむい */
const face=(x,y,r,m)=>[-1,1].map(d=>m===2?line(`M${n(x+d*r*.34-r*.13)} ${n(y-r*.05)}q${n(r*.13)} ${n(r*.12)} ${n(r*.26)} 0`,INK,3):`<circle cx="${n(x+d*r*.34)}" cy="${n(y-r*.05)}" r="${n(r*.09)}" fill="${INK}"/>`).join("")+
  `<circle cx="${n(x-r*.56)}" cy="${n(y+r*.2)}" r="${n(r*.12)}" fill="#f58ca0" opacity=".6"/><circle cx="${n(x+r*.56)}" cy="${n(y+r*.2)}" r="${n(r*.12)}" fill="#f58ca0" opacity=".6"/>`+
  line(`M${n(x-r*.2)} ${n(y+r*(m<0?.4:.26))}Q${n(x)} ${n(y+r*(m>0&&m<2?.5:m<0?.2:.28))} ${n(x+r*.2)} ${n(y+r*(m<0?.4:.26))}`,INK,3);
const puff=(x,y,r,o,c="#dcecf7")=>g(o,`<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${c}" stroke="${SKY}" stroke-width="2"/>`);
/* ことばのカード　s 0→4：1枚ずつめくれる　o.all：つながる */
D.cp_word=(t,s,o)=>{
  const L=[["C","クロニック","長く続く","慢性",RED],["O","オブストラクティブ","通りにくい","閉塞性",BLUE],["P","パルモナリー","肺の","肺",GREEN],["D","ディジーズ","病気","疾患",PURPLE]];
  let x=bg("#fff6e8")+head(o.cap,o.c);
  L.forEach(([a,k,j,z,c],i)=>{const X=66+i*116,m=seg(s,i),y=62+(m<=0?10*Math.abs(Math.sin(t*3+i*.7)):0),b=m>0&&m<1?1+.14*Math.sin(m*Math.PI):1;
    x+=`<g transform="translate(${X} ${n(y)}) scale(${b.toFixed(3)})"><rect x="-54" y="0" width="108" height="${o.all?206:206}" rx="18" fill="#fff" stroke="${c}" stroke-width="4"/>${text(0,66,a,{s:62,c})}${g(m,text(0,98,k,{s:k.length>7?10.5:15,c:GRAY})+text(0,136,j,{s:20})+`<rect x="-42" y="154" width="84" height="36" rx="10" fill="${c}"/>`+text(0,179,z,{s:20,c:"#fff"}))}${m<=0?text(0,140,"？",{s:40,c:"#c9c4bd"}):""}</g>`});
  if(o.all)x+=g(seg(s,4),tag(240,304,"長く続く、空気が通りにくい肺の病気",RED,20));
  return x};
/* 階段のBさん　s 0→1：のぼって止まる　o.q：考えるふきだし */
D.cp_stairs=(t,s,o)=>{
  const k=seg(s,0),step=k*3,X=mix(96,246,k),fl=Math.floor(step+.001),Y=272-Math.min(3,step)*24,bob=k>0&&k<1?6*Math.abs(Math.sin(t*7)):2*Math.sin(t*6);
  let x=bg("#eef6fd")+head(o.cap,o.c);
  x+=[0,1,2,3,4,5,6].map(i=>`<rect x="${60+i*60}" y="${296-i*24}" width="430" height="${60+i*24}" fill="${i%2?"#e6d3b8":"#f0e0c8"}" stroke="#b79a70" stroke-width="2"/>`).join("");
  const y=Y-40+bob;
  x+=line(`M${n(X-10)} ${n(y+42)}V${n(y+60)}M${n(X+10)} ${n(y+42)}V${n(y+60)}`,INK,7)+`<rect x="${n(X-24)}" y="${n(y-10)}" width="48" height="56" rx="16" fill="#7fb7a2" stroke="${INK}" stroke-width="3"/>`+
    `<circle cx="${n(X)}" cy="${n(y-36)}" r="30" fill="#fde3cc" stroke="${INK}" stroke-width="3"/>`+line(`M${n(X-27)} ${n(y-48)}Q${n(X)} ${n(y-78)} ${n(X+27)} ${n(y-48)}`,"#8b8b92",9)+face(X,y-34,28,k>=1?-1:0);
  if(k>=1)for(let i=0;i<3;i++){const u=(t*.7+i/3)%1;x+=puff(X+38+u*50,y-26-u*12,5+u*7,(1-u)*.9)}
  if(k>=1&&!o.q)x+=text(X+72,y-66+3*Math.sin(t*5),"ハァ、ハァ",{s:22,c:RED});
  if(o.q){const a=seg(s,1);x+=g(1-a,tag(112,120,"吸えない？",GRAY,22))+g(a,tag(112,120,"はききれない！",RED,22))}
  return x};
/* 肺胞と空気の道。s 0→1：はく。o.st: ok/copd/lip　o.rope：ひもを光らせる　o.smoke：s 0→1 で壁がこわれる */
D.cp_tube=(t,s,o)=>{
  const st=o.st||"ok",k=o.loop?(1-Math.cos(t*2.2))/2:seg(s,0),br=o.smoke?seg(s,0):st==="ok"?0:1,e=o.smoke?0:k;
  const r=o.smoke?84:mix(88,st==="ok"?52:st==="copd"?80:62,e),cx=206-r+8,pin=st==="copd"?e:st==="lip"?e*.28:0;
  let x=bg("#fff8f4")+head(o.cap,o.c);
  x+=`<circle cx="${n(cx)}" cy="188" r="${n(r)}" fill="${PK}" stroke="${PKL}" stroke-width="4"/>`+face(cx,184,Math.min(r,64),o.smoke?(br>.5?-1:0):st==="copd"?-1:st==="lip"?1:1);
  x+=`<rect x="204" y="162" width="190" height="52" fill="#e3f1fa"/>`;
  const Y=mix(0,23,pin),b=`Q299 ${n(164+Y*2)} 354 164`;
  [[-60,-1],[0,-1],[60,-1],[-60,1],[0,1],[60,1]].forEach(([d,v],i)=>{const X=299+d*.7,y0=188+v*28,y1=188+v*78,w=o.rope?9:5,c=o.rope?YEL:PKL;
    if(br<1)x+=g(1-br,(o.rope?line(`M${n(X)} ${y0}L${n(X+d*.3)} ${n(y1+v*3*Math.sin(t*5+i))}`,"#8a5200",13):"")+line(`M${n(X)} ${y0}L${n(X+d*.3)} ${n(y1+v*3*Math.sin(t*5+i))}`,c,w));
    if(br>0)x+=g(br,line(`M${n(X)} ${y0}l${n(d*.08+4*Math.sin(t*3+i))} ${v*15}`,PKL,5))});
  x+=`<path d="M244 162Q299 ${n(162+Y*2)} 354 162Z" fill="${WALL}"/><path d="M244 214Q299 ${n(214-Y*2)} 354 214Z" fill="${WALL}"/>`+line("M206 160H394M206 216H394",WALL,9);
  if(st==="lip")x+=`<ellipse cx="402" cy="172" rx="13" ry="16" fill="#e88291" stroke="#a01c2c" stroke-width="2.5"/><ellipse cx="402" cy="204" rx="13" ry="16" fill="#e88291" stroke="#a01c2c" stroke-width="2.5"/>`+g(k,arrow(299,184,299,170,BLUE,4)+arrow(299,192,299,206,BLUE,4));
  if(!o.smoke&&e>.02&&e<.99){const N=st==="ok"?6:st==="lip"?4:2;for(let i=0;i<N;i++){const u=(t*(st==="ok"?1:st==="lip"?.55:.35)+i/N)%1;x+=puff(mix(214,466,u),188+(st==="ok"?7:1)*Math.sin(i*2+t*3),st==="ok"?8:st==="lip"?6:3.5,1)}}
  if(o.smoke)for(let i=0;i<7;i++){const u=(t*.35+i/7)%1;x+=g(.75*(1-u*.6),`<circle cx="${n(mix(470,190,u))}" cy="${n(188+16*Math.sin(u*9+i))}" r="${n(9+u*8)}" fill="#8f8a86"/>`)}
  const lab=o.smoke?[br>.5?"壁がこわれた！":"けむりが来た",RED]:o.rope?["ひものように、引っぱっている","#8a5200"]:st==="ok"?["すーっと出る",BLUE]:st==="copd"?["道がつぶれる！",RED]:["つぶれにくい！",GREEN];
  x+=g(o.smoke||o.rope?1:clamp(k*2-.6)||(o.loop?1:0),tag(300,304,lab[0],lab[1],20));
  if(!o.smoke&&!o.rope&&st!=="ok")x+=g(clamp(k*2-1),tag(100,304,st==="copd"?"空気が残る":"前より出た",st==="copd"?RED:GREEN,19));
  return x+tag(100,70,"肺胞",PKL,18)+tag(400,120,st==="lip"?"口":"空気の道",WALL,18)};
/* 胸の中。s 0→1：肺がふくらみ、横隔膜が平らになる　o.stom：胃 */
D.cp_chest=(t,s,o)=>{
  const k=seg(s,0),w=mix(118,146,k),h=mix(78,96,k),b=2*Math.sin(t*3),yb=mix(196,238,k);
  let x=bg("#fdf3ee")+head(o.cap,o.c);
  x+=`<path d="M${n(240-w)} 330V${n(118)}Q${n(240-w)} 66 ${n(240-w*.5)} 58H${n(240+w*.5)}Q${n(240+w)} 66 ${n(240+w)} 118V330Z" fill="#fde3cc" stroke="#b98a63" stroke-width="4"/>`+line("M240 60V104M240 104L212 124M240 104L268 124",WALL,8);
  [-1,1].forEach(d=>{const cx=240+d*w*.47,ry=h*.86;x+=`<ellipse cx="${n(cx)}" cy="${n(156+k*4)}" rx="${n(w*.36+b*.5)}" ry="${n(ry+b*.6)}" fill="${PK}" stroke="${PKL}" stroke-width="4"/>`+face(cx,152,30,k>.5?-1:1)});
  x+=line(`M${n(240-w+8)} ${n(262)}Q240 ${n(mix(184,258,k))} ${n(240+w-8)} 262`,"#b85c0e",9);
  if(o.stom){const q=mix(1,.72,k);x+=`<ellipse cx="256" cy="${n(mix(292,300,k))}" rx="${n(44)}" ry="${n(26*q)}" fill="#ffe48a" stroke="#94690a" stroke-width="4"/>`+face(256,mix(290,298,k),20*q+4,k>.5?-1:1)+tag(150,302,"胃","#94690a",18)}
  else x+=tag(240,302,k>.5?"横隔膜が、平らに":"横隔膜は、ドームの形","#b85c0e",19);
  if(o.barrel)x+=g(k,arrow(240-w-10,170,240-w-52,170,RED,5)+arrow(240+w+10,170,240+w+52,170,RED,5)+`<g transform="translate(436 268)"><path d="M-26 -34Q-40 0 -26 34H26Q40 0 26 -34Z" fill="#c99257" stroke="#7a4f22" stroke-width="3"/>${line("M-33 -12H33M-33 12H33","#7a4f22",4)}</g>`+text(436,326,"たる",{s:18,c:"#7a4f22"}));
  if(o.stom)x+=g(seg(s,1),[0,1,2,3,4].map(i=>`<g transform="translate(${436} ${84+i*48}) scale(${(.9+.08*Math.sin(t*4+i)).toFixed(2)})"><path d="M-20 0H20Q18 18 0 18Q-18 18 -20 0Z" fill="#fff" stroke="${BLUE}" stroke-width="3"/><path d="M-17 -1Q0 -19 17 -1Z" fill="#fff" stroke="${INK}" stroke-width="2.5"/></g>`).join("")+text(436,322,"分けて",{s:18,c:BLUE}));
  return x};
/* 1秒率　s 0→1：1秒ではく　1→2：割合が出る */
D.cp_meter=(t,s,o)=>{
  const k=seg(s,0),m=seg(s,1);let x=bg("#f2f7fd")+head(o.cap,o.c);
  const T=(X,v,c,name,l)=>`<rect x="${X}" y="72" width="96" height="190" rx="14" fill="#fff" stroke="${INK}" stroke-width="4"/><rect x="${X+6}" y="${n(256-178*v)}" width="84" height="${n(178*v)}" rx="8" fill="${c}"/>`+text(X+48,292,name,{s:18})+text(X+48,316,l,{s:20,c:BLUE});
  x+=T(38,1,"#b9dcf3","全部で","3.0L")+T(176,.5*k,SKY,"はじめの1秒","1.5L");
  if(k<1)x+=`<circle cx="372" cy="150" r="52" fill="#fff" stroke="${INK}" stroke-width="5"/>`+line(`M372 150L${n(372+38*Math.sin(k*6.28))} ${n(150-38*Math.cos(k*6.28))}`,RED,6)+text(372,240,"1秒！",{s:26,c:RED});
  else x+=g(m,text(376,150,o.lim?"70％":"50％",{s:62,c:RED})+text(376,192,o.lim?"これより低い":"1.5 ÷ 3.0",{s:22})+tag(376,238,o.lim?"薬を吸ったあとも":"1秒率",RED,20));
  return x};
/* 酸素　s 0→1：酸素が足りて元気になる　1→2：CO₂がたまる　o.sleep：うとうと */
D.cp_o2=(t,s,o)=>{
  const a=seg(s,0),b=o.sleep?1:seg(s,1);let x=bg(b>.5?"#f1eef6":"#eef8f1")+head(o.cap,o.c);
  const nod=b>.5?5*Math.sin(t*2):0;
  x+=`<rect x="30" y="238" width="260" height="70" rx="18" fill="#fff" stroke="${GRAY}" stroke-width="4"/><rect x="44" y="186" width="96" height="60" rx="18" fill="#dfe8f5" stroke="${GRAY}" stroke-width="3"/>`+
    `<circle cx="160" cy="${n(176+nod)}" r="50" fill="${b>.5?"#f7d3cf":a>.5?"#fde3cc":"#d7dbe8"}" stroke="${INK}" stroke-width="4"/>`+line(`M115 ${n(156+nod)}Q160 ${n(106+nod)} 205 ${n(156+nod)}`,"#8b8b92",13)+face(160,180+nod,46,b>.5?2:a>.5?1:-1)+line(`M150 ${n(194+nod)}H170M172 ${n(194+nod)}Q250 ${n(190)} 286 130`,GREEN,5);
  x+=`<rect x="312" y="66" width="144" height="100" rx="16" fill="#1f2a36"/>`+text(384,94,"SpO₂",{s:18,c:"#9fe3b4"})+text(384,142,(b>0?98:Math.round(mix(82,90,a)))+"％",{s:42,c:"#9fe3b4"});
  for(let i=0;i<9;i++){const q=clamp(b*9-i);x+=g(q,`<g transform="translate(${n(330+(i%3)*54)} ${n(198+Math.floor(i/3)*42+3*Math.sin(t*3+i))})"><circle r="21" fill="#7a6a94"/>${text(0,6,"CO₂",{s:16,c:"#fff"})}</g>`)}
  if(b>.5)x+=text(222,112+4*Math.sin(t*2),"z z z",{s:26,c:PURPLE});
  if(o.sleep)x+=g(seg(s,0),tag(180,322,"数字がよくても、すぐ報告！",RED,20));
  return x};
/* まとめ　s 0→5：上から1つずつ */
D.cp_sum=(t,s,o)=>bg("#eef8f1")+head(o.cap,GREEN)+[["壁がこわれる",RED],["道がつぶれる",WALL],["空気が残る",BLUE],["動くと苦しい",PURPLE]].map(([a,c],i)=>{const m=seg(s,i),y=78+i*68;return g(m,(i?arrow(240,y-22,240,y-6,INK,4):"")+`<g transform="translate(240 ${y+20}) scale(${(1+.12*Math.sin(m*Math.PI)).toFixed(3)})"><rect x="-130" y="-22" width="260" height="44" rx="22" fill="${c}"/>${text(0,8,a,{s:24,c:"#fff"})}</g>`)}).join("");

const DUR=[6.264000,7.920000,3.888000,6.120000,5.184000,7.056000,5.664000,6.336000,6.456000,5.712000,7.824000,5.568000,6.192000,7.536000,9.864000,6.840000,6.576000,8.712000,6.984000,8.328000];
const L=[
 {t:"COPD。この4文字、いきなり暗記しようとすると、つらいですよね。",v:"シーオーピーディー。この、よん文字、いきなり暗記しようとすると、つらいですよね。",sc:"cp_word",o:{cap:"COPDって、なに？"}},
 {t:"1文字ずつ、ほどいてみましょう。[[クロニック]]は、長く続く。[[オブストラクティブ]]は、ふさがって通りにくい。",v:"ひと文字ずつ、ほどいてみましょう。クロニックは、長く続く。オブストラクティブは、ふさがって、とおりにくい。",sc:"cp_word",f:[[.28,0],[.4,1],[.55,1],[.68,2]],o:{cap:"1文字ずつ、ほどきます"}},
 {t:"[[パルモナリー]]は、肺の。[[ディジーズ]]は、病気です。",v:"パルモナリーは、肺の。ディジーズは、病気です。",sc:"cp_word",f:[[.02,2],[.25,3],[.5,3],[.72,4]],o:{cap:"1文字ずつ、ほどきます"}},
 {t:"つなげると、空気の道が通りにくい状態が、長く続く、肺の病気です。",v:"つなげると、空気のミチが、とおりにくい状態が、長く続く、肺の病気です。",sc:"cp_word",f:[[0,4],[.3,5]],hold:900,o:{cap:"つなげると",all:1,c:RED}},
 {t:"Bさんは、階段をのぼると、息が切れて、とちゅうで止まってしまいます。",v:"ビーさんは、階段をのぼると、息が切れて、トチュウで止まってしまいます。",sc:"cp_stairs",f:[[.15,0],[.7,1]],hold:600,o:{cap:"駅の階段で"}},
 {t:"吸えないから苦しい、と思いますよね。でも、はじまりは、息を[[はききれない]]ことなのです。",v:"吸えないから苦しい、と思いますよね。でも、はじまりは、息を、はききれないことなのです。",sc:"cp_stairs",f:[[0,1],[.5,1],[.75,2]],hold:900,o:{cap:"なぜ、苦しいのでしょう",q:1}},
 {t:"健康な肺では、[[肺胞]]がゴム風船のようにちぢんで、空気を出します。",v:"健康な肺では、肺胞が、ゴム風船のようにちぢんで、空気を出します。",sc:"cp_tube",o:{cap:"健康な肺",st:"ok",loop:1}},
 {t:"肺胞の壁は、テントのひものように、空気の道を引っぱって、開いたままにしています。",v:"肺胞の壁は、テントのひものように、空気のミチを引っぱって、ひらいたままにしています。",sc:"cp_tube",hold:500,o:{cap:"テントのひもの役目",st:"ok",rope:1}},
 {t:"ところが、たばこの煙などを長い間吸うと、肺胞の壁が[[こわれて]]しまいます。",v:"ところが、たばこの煙などを、長いアイダ吸うと、肺胞の壁が、こわれてしまいます。",sc:"cp_tube",f:[[.5,0],[.85,1]],hold:700,o:{cap:"壁が、こわれると…",smoke:1,c:RED}},
 {t:"すると、はくときに道がつぶれます。空気が、[[肺に残って]]しまうのです。",v:"すると、はくときに、ミチがつぶれます。空気が、肺に残ってしまうのです。",sc:"cp_tube",f:[[.15,0],[.65,1]],hold:900,o:{cap:"COPDの肺",st:"copd",c:RED}},
 {t:"残った空気で、肺はパンパンです。下の[[横隔膜]]も平らになり、次の息を、大きく吸えません。",v:"残った空気で、肺はパンパンです。下のオーカクマクも、平らになり、次の息を、大きく吸えません。",sc:"cp_chest",f:[[.05,0],[.55,1]],hold:600,o:{cap:"胸の中では"}},
 {t:"胸が、たるのように丸く見えることもあります。これが[[樽状胸]]です。",v:"胸が、タルのように、丸く見えることもあります。これが、タルジョウキョウです。",sc:"cp_chest",f:[[0,1]],hold:800,o:{cap:"たるのような胸 ＝ 樽状胸",barrel:1,c:RED}},
 {t:"そこで、[[口すぼめ呼吸]]です。鼻から吸って、口をすぼめて、ゆっくりはきます。",v:"そこで、クチスボメ呼吸です。鼻から吸って、クチをすぼめて、ゆっくりはきます。",sc:"cp_tube",f:[[.6,0],[1,.6]],hold:100,o:{cap:"口すぼめ呼吸",st:"lip",c:GREEN}},
 {t:"道の中に圧力がかかって、つぶれにくくなります。よくはけると、次の息が楽に吸えます。",v:"ミチの中に、圧力がかかって、つぶれにくくなります。よくはけると、次の息が、ラクに吸えます。",sc:"cp_tube",f:[[0,.6],[.4,1]],hold:800,o:{cap:"だから、口をすぼめます",st:"lip",c:GREEN}},
 {t:"検査では、[[1秒率]]を見ます。全部で3リットルはける人が、はじめの1秒で1.5リットルなら、50パーセントです。",v:"検査では、1秒率を見ます。全部で、サンリットルはける人が、はじめの1秒で、イッテンゴリットルなら、ゴジュッパーセントです。",sc:"cp_meter",f:[[.45,0],[.75,1],[.8,1],[.9,2]],hold:800,o:{cap:"1秒で、どれだけはけたか"}},
 {t:"気管支を広げる薬を吸っても、[[70パーセント未満]]なら、COPDをうたがいます。",v:"気管支を広げる薬を吸っても、ナナジュッパーセント未満なら、シーオーピーディーを、うたがいます。",sc:"cp_meter",f:[[0,2]],hold:900,o:{cap:"目安は、70％",lim:1,c:RED}},
 {t:"ふくらんだ肺に、胃もおされます。だから食事は、少しずつ、[[回数を分けて]]食べます。",v:"ふくらんだ肺に、イもおされます。だから食事は、少しずつ、カイスウを分けて食べます。",sc:"cp_chest",f:[[.05,0],[.35,1],[.6,1],[.85,2]],hold:800,o:{cap:"すぐ、おなかがいっぱいに",stom:1}},
 {t:"酸素が足りないときは、ためらわずに使います。でも、濃い酸素を急に入れると、[[二酸化炭素]]がたまることがあります。",v:"酸素が足りないときは、ためらわずに使います。でも、こい酸素を急に入れると、二酸化炭素が、たまることがあります。",sc:"cp_o2",f:[[.1,0],[.35,1],[.65,1],[.95,2]],hold:600,o:{cap:"酸素の使い方"}},
 {t:"うとうとしていたら、[[CO₂ナルコーシス]]かもしれません。数字がよくても、すぐに報告します。",v:"うとうとしていたら、シーオーツー・ナルコーシスかもしれません。数字がよくても、すぐに報告します。",sc:"cp_o2",f:[[.6,0],[.75,1]],hold:1000,o:{cap:"うとうとは、危険のサイン",sleep:1,c:RED}},
 {t:"まとめます。壁がこわれる。道がつぶれる。空気が残る。動くと苦しい。この順番で、覚えましょう。",v:"まとめます。壁がこわれる。ミチがつぶれる。空気が残る。動くと苦しい。この順番で、覚えましょう。",sc:"cp_sum",f:[[.13,0],[.2,1],[.3,1],[.36,2],[.44,2],[.5,3],[.58,3],[.65,4]],hold:2500,o:{cap:"この順番で、覚えましょう"}}
];
L.forEach((x,i)=>{if(x.f)x.k=x.f.map(([a,b])=>[a*(DUR[i]||5),b])});
MOV.copd={title:"COPDは、はききれない病気",lines:L,
 sum:[["COPD","空気の道が通りにくい状態が、長く続く肺の病気です。"],["なぜ苦しいか","肺胞の壁がこわれ、はくときに道がつぶれて、空気が残るからです。"],["樽状胸","残った空気で、胸がたるのように丸く見えることです。"],["口すぼめ呼吸","道の中に圧力をかけて、つぶれにくくします。"],["1秒率","気管支を広げる薬を吸ったあとも、70％未満です。"],["食事","少しずつ、回数を分けます。"],["CO₂ナルコーシス","うとうと、頭痛、手のふるえは、危険のサインです。"]]};
})();
MOV.copd.vk=["5de98d90", "5ee98f23", "5fe990b6", "60e99249", "61e993dc", "62e9956f", "63e99702", "64e99895", "65e99a28", "66e99bbb", "7cac3ae9", "7bac3956", "7aac37c3", "79ac3630", "80ac4135", "7fac3fa2", "7eac3e0f", "7dac3c7c", "84ac4781", "83ac45ee"];
