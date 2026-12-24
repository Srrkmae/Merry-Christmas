/* =====================================================
   CHRISTMAS GREETING — script.js
   ─────────────────────────────
   Flow:
   Page 1 → type name → sealed envelope
   Page 2 → tap envelope → letter (tap per sentence)
   Page 3 → all sentences done → tap footer → "But wait…"
   Page 4 → tap → full-screen video plays with sound
===================================================== */

/* ── 1. STARS ── */
(function () {
  const container = document.getElementById('stars');
  for (let i = 0; i < 150; i++) {
    const el = document.createElement('div');
    el.className = 'star';
    const size = 0.8 + Math.random() * 2.2;
    el.style.cssText = `
      left:${Math.random()*100}%; top:${Math.random()*88}%;
      width:${size}px; height:${size}px;
      --d:${(1.4+Math.random()*3.2).toFixed(2)}s;
      --dl:${(Math.random()*4).toFixed(2)}s;
    `;
    container.appendChild(el);
  }
})();

/* ── 2. SNOW ── */
(function () {
  const container = document.getElementById('snow');
  const chars = ['❄','❅','❆','✦','·','*'];
  for (let i = 0; i < 60; i++) {
    const el = document.createElement('div');
    el.className   = 'flake';
    el.textContent = chars[i % chars.length];
    el.style.cssText = `
      left:${Math.random()*100}%;
      --sz:${(0.6+Math.random()*1.4).toFixed(2)}rem;
      --spd:${(7+Math.random()*12).toFixed(1)}s;
      --dl2:-${(Math.random()*14).toFixed(1)}s;
    `;
    container.appendChild(el);
  }
})();

/* ── 3. GLITTER ── */
const Glitter = (() => {
  const canvas = document.getElementById('glitter');
  const ctx    = canvas.getContext('2d');
  let W, H;
  const pts  = [];
  let rainOn = false;

  const PALETTE = [
    '#ffe44d','#ff6b6b','#88ffaa','#66ccff',
    '#ffaadd','#ffffff','#f1c40f','#2ecc71',
    '#ff4757','#ffd700','#ff69b4','#aef6ff',
  ];

  function resize() { W = canvas.width = innerWidth; H = canvas.height = innerHeight; }
  resize();
  addEventListener('resize', resize);

  function burst(cx, cy, n) {
    for (let i = 0; i < n; i++) {
      const a  = Math.random() * Math.PI * 2;
      const sp = 2.5 + Math.random() * 7;
      pts.push({
        x: cx + (Math.random()-.5)*50, y: cy + (Math.random()-.5)*50,
        vx: Math.cos(a)*sp,            vy: Math.sin(a)*sp - 2.5,
        alpha: 1,
        r: 1.5 + Math.random()*3.5,
        c: PALETTE[0|(Math.random()*PALETTE.length)],
        star:  Math.random() < .45,
        angle: Math.random()*Math.PI*2,
        spin:  (Math.random()-.5)*.28,
        g:    .07 + Math.random()*.07,
        fade: .010 + Math.random()*.009,
      });
    }
  }

  function drawStar4(x, y, r, a) {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const th  = a + i * Math.PI / 4;
      const len = i % 2 ? r * .38 : r;
      i ? ctx.lineTo(x+len*Math.cos(th), y+len*Math.sin(th))
        : ctx.moveTo(x+len*Math.cos(th), y+len*Math.sin(th));
    }
    ctx.closePath();
  }

  (function loop() {
    ctx.clearRect(0, 0, W, H);
    for (let i = pts.length-1; i >= 0; i--) {
      const p = pts[i];
      p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= .99;
      p.alpha -= p.fade; p.angle += p.spin;
      if (p.alpha <= 0) { pts.splice(i, 1); continue; }
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle   = p.c;
      ctx.shadowColor = p.c;
      ctx.shadowBlur  = 7;
      if (p.star) { drawStar4(p.x, p.y, p.r, p.angle); ctx.fill(); }
      else        { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI*2); ctx.fill(); }
      ctx.restore();
    }
    requestAnimationFrame(loop);
  })();

  function rainLoop() {
    if (!rainOn) return;
    burst(Math.random()*W, -10, 1);
    setTimeout(rainLoop, 150);
  }

  function celebrate(rect) {
    const cx = rect.left + rect.width/2;
    const cy = rect.top  + rect.height/2;
    burst(cx, cy, 60);
    [[-95,-50],[95,-50],[0,-95]].forEach(([dx,dy], i) =>
      setTimeout(() => burst(cx+dx, cy+dy, 30), 300 + i*180));
    for (let t = 150; t < 2300; t += 190)
      setTimeout(() => burst(cx+(Math.random()-.5)*250, cy+(Math.random()-.5)*190, 10), t);
    setTimeout(() => { rainOn = true;  rainLoop(); }, 220);
    setTimeout(() => { rainOn = false; },            3000);
  }

  return { celebrate };
})();

/* ── 4. NAME FORM → ENVELOPE ── */
const nameInput  = document.getElementById('nameInput');
const nameBtn    = document.getElementById('nameBtn');
const nameError  = document.getElementById('nameError');
const nameForm   = document.getElementById('nameForm');
const envCard    = document.getElementById('envCard');
const envTagName = document.getElementById('envTagName');

function sealEnvelope() {
  const name = nameInput.value.trim();
  if (!name) {
    nameError.classList.remove('hidden');
    nameInput.focus();
    nameError.style.animation = 'none';
    requestAnimationFrame(() => { nameError.style.animation = ''; });
    return;
  }
  nameError.classList.add('hidden');
  envTagName.textContent = name;

  nameForm.style.transition = 'opacity .35s, transform .35s';
  nameForm.style.opacity    = '0';
  nameForm.style.transform  = 'translateY(-16px)';
  setTimeout(() => {
    nameForm.classList.add('hidden');
    envCard.classList.remove('hidden');
  }, 340);
}

nameBtn.addEventListener('click', sealEnvelope);
nameInput.addEventListener('keydown', e => { if (e.key === 'Enter') sealEnvelope(); });

/* ── 5. ENVELOPE → LETTER ── */
const pageEnvelope = document.getElementById('pageEnvelope');
const pageLetter   = document.getElementById('pageLetter');
const pageButWait  = document.getElementById('pageButWait');
const pageVideo    = document.getElementById('pageVideo');
const letterTitle  = document.getElementById('letterTitle');
const letterBody   = document.getElementById('letterBody');
const tapHint      = document.getElementById('tapHint');
const letterFooter = document.getElementById('letterFooter');
const letter       = document.getElementById('letter');
const bgVideo      = document.getElementById('bgVideo');
const muteBtn      = document.getElementById('muteBtn');
const letterAudio  = document.getElementById('letterAudio');

const LINES = [
  'Have yourself a merry little Christmas.',
  'Let your heart be light.',
  'From now on your troubles will be out of sight.',
  'Wishing you joy, warmth, and all the magic of this season. 🎁',
];

let lineIndex = 0;

function buildLetterLines(name) {
  letterBody.innerHTML = '';
  lineIndex = 0;
  letterTitle.textContent = `Merry Christmas, ${name}!`;
  LINES.forEach(text => {
    const p = document.createElement('p');
    p.className   = 'letter-line';
    p.textContent = text;
    letterBody.appendChild(p);
  });
}

function revealNextLine() {
  const lines = letterBody.querySelectorAll('.letter-line');
  if (lineIndex < lines.length) {
    lines[lineIndex].classList.add('visible');
    lineIndex++;
  }

  /* all lines shown — show footer with tap hint */
  if (lineIndex >= lines.length) {
    tapHint.style.opacity    = '0';
    tapHint.style.transition = 'opacity .4s';
    setTimeout(() => tapHint.classList.add('hidden'), 400);

    letterFooter.classList.remove('hidden');
    letter.removeEventListener('click', revealNextLine);

    /* next tap on the footer goes to "But wait" */
    letterFooter.addEventListener('click', goToButWait, { once: true });
  }
}

function openCard() {
  const name = nameInput.value.trim();
  Glitter.celebrate(envCard.getBoundingClientRect());

  setTimeout(() => {
    pageEnvelope.classList.add('hidden');
    pageLetter.classList.remove('hidden');
    buildLetterLines(name);

    /* start background music for the letter */
    letterAudio.currentTime = 0;
    letterAudio.play().catch(() => {});  /* silently ignore if blocked */

    letter.style.animation = 'none';
    requestAnimationFrame(() => requestAnimationFrame(() => {
      letter.style.animation = '';
      letterFooter.classList.add('hidden');
      tapHint.classList.remove('hidden');
      tapHint.style.opacity    = '';
      tapHint.style.transition = '';

      revealNextLine();
      letter.addEventListener('click', revealNextLine);
    }));
  }, 130);
}

envCard.addEventListener('click', openCard);
envCard.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') openCard(); });

/* ── 6. LETTER FOOTER → "BUT WAIT" ── */
function goToButWait() {
  pageLetter.classList.add('hidden');
  pageButWait.classList.remove('hidden');

  /* tap anywhere on the "but wait" page to go to video */
  pageButWait.addEventListener('click', goToVideo, { once: true });
}

/* ── 7. "BUT WAIT" → VIDEO ── */
function goToVideo() {
  pageButWait.classList.add('hidden');
  pageVideo.classList.remove('hidden');

  /* stop letter music */
  letterAudio.pause();
  letterAudio.currentTime = 0;

  /* play video with sound (user has already interacted multiple times) */
  bgVideo.muted = false;
  bgVideo.play()
    .then(() => {
      muteBtn.classList.remove('hidden');
    })
    .catch(() => {
      /* fallback: muted if browser still blocks */
      bgVideo.muted = true;
      bgVideo.play().then(() => {
        muteBtn.textContent = '🔇';
        muteBtn.classList.remove('hidden');
      });
    });
}

muteBtn.addEventListener('click', () => {
  bgVideo.muted   = !bgVideo.muted;
  muteBtn.textContent = bgVideo.muted ? '🔇' : '🔊';
});
