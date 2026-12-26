const miniState={},miniScore={},miniTotal={},miniDone={};
const CALM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const Store={key:'kango-ippo-v1',all(){try{return JSON.parse(localStorage.getItem(this.key))||{}}catch(e){return {}}},
  set(k,v){try{const a=this.all();a[k]=v;localStorage.setItem(this.key,JSON.stringify(a))}catch(e){}}};
// ============================================================
// Toggle mini section
// ============================================================
function toggleMini(secId) {
  const el = document.getElementById('mini_' + secId);
  el.classList.toggle('open');
}

// ============================================================
// Word bank: initialize
// ============================================================
function initMiniBank(secId, qNum, words, answers, freeGroups) {
  const key = secId + '_q' + qNum;
  miniState[key] = {
    words: [...words],
    answers: [...answers],
    filled: new Array(answers.length).fill(null),
    chipUsed: new Array(words.length).fill(false),
    freeGroups: freeGroups || []
  };
  // Build chips in shuffled order
  const container = document.getElementById('chips_' + key);
  if (!container) return;
  container.innerHTML = '';
  const order = [...Array(words.length).keys()];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  order.forEach(i => {
    const btn = document.createElement('button');
    btn.className = 'mchip';
    btn.id = 'chip_' + key + '_' + i;
    btn.textContent = words[i];
    btn.onclick = () => fillMDZ(secId, qNum, i);
    container.appendChild(btn);
  });
}

// ============================================================
// Fill blank
// ============================================================
function fillMDZ(secId, qNum, chipIdx) {
  const key = secId + '_q' + qNum;
  const st = miniState[key];
  if (!st || st.chipUsed[chipIdx]) return;
  // Find first empty blank
  const emptyIdx = st.filled.findIndex(v => v === null);
  if (emptyIdx < 0) return;
  st.filled[emptyIdx] = chipIdx;
  st.chipUsed[chipIdx] = true;
  document.getElementById('chip_' + key + '_' + chipIdx).classList.add('used');
  const mdz = document.getElementById('mdz_' + key + '_' + emptyIdx);
  if (mdz) { mdz.textContent = st.words[chipIdx]; mdz.classList.add('filled'); }
}

// ============================================================
// Return chip (click on filled blank)
// ============================================================
function returnChip(secId, qNum, blankIdx) {
  const key = secId + '_q' + qNum;
  const st = miniState[key];
  if (!st || st.filled[blankIdx] === null) return;
  const chipIdx = st.filled[blankIdx];
  st.filled[blankIdx] = null;
  st.chipUsed[chipIdx] = false;
  document.getElementById('chip_' + key + '_' + chipIdx).classList.remove('used');
  const mdz = document.getElementById('mdz_' + key + '_' + blankIdx);
  if (mdz) { mdz.textContent = '\u00a0'; mdz.className = 'mdz'; }
}

// ============================================================
// Check word bank answer
// ============================================================
function checkMiniBank(secId, qNum) {
  const key = secId + '_q' + qNum;
  const st = miniState[key];
  if (!st) return;
  // Pre-compute which blank indices belong to freeGroups and whether each group is satisfied
  const freeBlankSet = new Set();
  const freeBlankCorrect = {};
  (st.freeGroups || []).forEach(group => {
    const filledVals = group.map(bi => st.filled[bi] !== null ? st.words[st.filled[bi]].replace(/（.*?）/,'') : null);
    const correctVals = group.map(bi => st.answers[bi].replace(/（.*?）/,'')).slice().sort();
    const filledSorted = [...filledVals].sort();
    const groupOK = filledVals.every(v => v !== null) && filledSorted.every((v,i) => v === correctVals[i]);
    group.forEach(bi => { freeBlankSet.add(bi); freeBlankCorrect[bi] = groupOK; });
  });

  let allCorrect = true;
  st.filled.forEach((chipIdx, bi) => {
    const mdz = document.getElementById('mdz_' + key + '_' + bi);
    if (!mdz) return;
    if (chipIdx === null) { allCorrect = false; return; }
    let isCorrect;
    if (freeBlankSet.has(bi)) {
      isCorrect = freeBlankCorrect[bi];
    } else {
      const word = st.words[chipIdx];
      const correct = st.answers[bi];
      isCorrect = (word === correct || word.replace(/（.*?）/,'') === correct.replace(/（.*?）/,''));
    }
    if (isCorrect) {
      mdz.classList.remove('wrong'); mdz.classList.add('correct');
    } else {
      mdz.classList.remove('correct'); mdz.classList.add('wrong');
      allCorrect = false;
    }
  });
  const fb = document.getElementById('fb_' + key);
  if (allCorrect) {
    if (fb) fb.textContent = '✅ 正解！すばらしい！';
    markPass(secId, qNum - 1);
    flowerPetals();
  } else {
    if (fb) fb.textContent = '❌ もう一度確認しよう！';
  }
}

// ============================================================
// Show sample answer
// ============================================================
function showSample(secId, qNum) {
  const key = secId + '_q' + qNum;
  const el = document.getElementById('samp_' + key);
  if (el) el.classList.toggle('show');
}

// ============================================================
// 4-choice picker
// ============================================================
function pick4(secId, qNum, chosen, correct, qid) {
  const btns = document.querySelectorAll('#choices_' + qid + ' .choice-btn');
  btns.forEach(b => b.disabled = true);
  const fb = document.getElementById('fb_' + qid);
  if (chosen === correct) {
    btns[chosen].classList.add('correct');
    if (fb) fb.textContent = '✅ 正解！';
    markPass(secId, qNum - 1);
    flowerPetals();
  } else {
    btns[chosen].classList.add('wrong');
    btns[correct].classList.add('correct');
    if (fb) fb.textContent = '❌ おしい！緑のボタンが正解です。下の説明を読んで、もう一度やってみましょう。';
  }
  document.getElementById('samp_' + qid).classList.add('show');
  addRetry(qid);
}

// ============================================================
// Mark pass & check unit completion
// ============================================================
function markPass(secId, qIdx, quiet) {
  if (miniDone[secId][qIdx]) return;
  miniDone[secId][qIdx] = true;
  miniScore[secId]++;
  Store.set(PAGE + secId, miniDone[secId].map(d => d ? 1 : 0));
  const pip = document.getElementById('pip_' + secId + '_' + (qIdx + 1));
  if (pip) pip.classList.add('pass');
  const badge = document.getElementById('mini-badge-' + secId);
  if (badge) badge.textContent = miniScore[secId] + ' / ' + miniTotal[secId];
  if (miniScore[secId] >= miniTotal[secId]) {
    const banner = document.getElementById('pass_' + secId);
    if (banner) banner.classList.add('show');
    if (!quiet) fireConfetti();
  }
}

// ============================================================
// Flower petals animation (single question correct)
// ============================================================
function flowerPetals() {
  if (CALM) return;
  const canvas = document.getElementById('confetti-canvas');
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth; canvas.height = window.innerHeight;
  const petals = [];
  const colors = ['#f472b6','#fb7185','#fbbf24','#34d399','#60a5fa','#a78bfa'];
  for (let i = 0; i < 60; i++) {
    petals.push({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * 200,
      r: 4 + Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      vx: (Math.random() - 0.5) * 3,
      vy: 2 + Math.random() * 3,
      rot: Math.random() * Math.PI * 2,
      rotV: (Math.random() - 0.5) * 0.15
    });
  }
  let frame = 0;
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    petals.forEach(p => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      p.x += p.vx; p.y += p.vy; p.rot += p.rotV;
    });
    frame++;
    if (frame < 80) requestAnimationFrame(draw);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  draw();
}

// ============================================================
// Confetti (unit complete)
// ============================================================
function fireConfetti() {
  if (CALM) return;
  const canvas = document.getElementById('confetti-canvas');
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth; canvas.height = window.innerHeight;
  const pieces = [];
  const colors = ['#f472b6','#fbbf24','#34d399','#60a5fa','#a78bfa','#fb7185','#fff'];
  for (let i = 0; i < 150; i++) {
    pieces.push({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * 300,
      w: 8 + Math.random() * 10,
      h: 4 + Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      vx: (Math.random() - 0.5) * 5,
      vy: 3 + Math.random() * 4,
      rot: Math.random() * Math.PI * 2,
      rotV: (Math.random() - 0.5) * 0.2
    });
  }
  let frame2 = 0;
  function draw2() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach(p => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w/2, -p.h/2, p.w, p.h);
      ctx.restore();
      p.x += p.vx; p.y += p.vy; p.rot += p.rotV;
    });
    frame2++;
    if (frame2 < 140) requestAnimationFrame(draw2);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  draw2();
}




// 4択をもう一度とけるようにする
function addRetry(qid){
  const box=document.getElementById('choices_'+qid);if(box.nextElementSibling.classList.contains('sample-btn'))return;
  const b=document.createElement('button');b.type='button';b.className='sample-btn';b.textContent='↻ もう一度';
  b.onclick=()=>{box.querySelectorAll('.choice-btn').forEach(x=>{x.disabled=false;x.classList.remove('correct','wrong')});
    document.getElementById('fb_'+qid).textContent='';document.getElementById('samp_'+qid).classList.remove('show');b.remove()};
  box.after(b);
}
// 単元の準備（問題数と、前に正解したところの復元）
function setupUnit(id,n){miniScore[id]=0;miniTotal[id]=n;miniDone[id]=Array(n).fill(false);
  (Store.all()[PAGE+id]||[]).forEach((d,i)=>{if(d&&i<n)markPass(id,i,true)})}
// 図：img/名前.png があるときだけ表示し、名称を重ねる（位置は labels.js）
document.querySelectorAll('.fig.pic').forEach(f=>{const im=f.querySelector('img'),alt=document.getElementById('alt_'+f.dataset.id);
  const ok=()=>{if(!im.naturalWidth||f.classList.contains('on'))return;f.classList.add('on');if(alt)alt.style.display='none';
    let ln='';((window.LABELS||{})[f.dataset.id]||[]).forEach(l=>{const b=document.createElement('b');b.textContent=l[0];b.style.left=l[1]+'%';b.style.top=l[2]+'%';f.appendChild(b);if(l.length>3)ln+=`<path d="M${l[1]} ${l[2]}L${l[3]} ${l[4]}" stroke="#fff" stroke-width="4"/><path d="M${l[1]} ${l[2]}L${l[3]} ${l[4]}" stroke="#d6273a" stroke-width="1.8"/>`});
    if(ln)im.insertAdjacentHTML('afterend',`<svg class="ldr" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${ln}</svg>`)};
  im.complete?ok():im.addEventListener('load',ok)});

// 重要ポイントと、その四択問題
function kpAll(m,on){document.querySelectorAll('#kp_'+m+' .gm-rs').forEach(e=>e.classList.toggle('open',!!on))}
function kOpen(b,m,g){b.setAttribute('aria-expanded',document.getElementById('ks_'+m+'_'+g).classList.toggle('open'))}
function kShow(m,g){const s=document.getElementById('ks_'+m+'_'+g),a=Store.all()[PAGE+m+g]||[],n=+s.dataset.n,d=a.filter(x=>x).length;
  document.getElementById('kbd_'+m+'_'+g).textContent=(d===n?'🎉 ':'')+d+' / '+n;return d===n}
function kpick(m,g,n,i,k){const q=m+'_'+g+n,L=[...document.getElementById('choices_'+q).children],f=document.getElementById('fb_'+q),ok=i===k;
  L.forEach((b,j)=>{b.disabled=true;if(j===k)b.classList.add('correct')});if(!ok)L[i].classList.add('wrong');
  f.textContent=ok?'⭕ 正解です！':'❌ おしい！緑のボタンが正解です。下の説明を読んで、もう一度やってみましょう。';f.className='fb-msg '+(ok?'ok':'ng');
  document.getElementById('samp_'+q).classList.add('show');addRetry(q);
  if(ok){const s=+document.getElementById('ks_'+m+'_'+g).dataset.n,a=Store.all()[PAGE+m+g]||[],was=a[n];for(let x=0;x<s;x++)a[x]=a[x]||0;a[n]=1;Store.set(PAGE+m+g,a);if(kShow(m,g)&&!was)fireConfetti()}}
document.querySelectorAll('.kq-sec').forEach(s=>{const [,m,g]=s.id.split('_');kShow(m,g)});
