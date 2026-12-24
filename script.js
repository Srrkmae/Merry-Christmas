/* =====================================================
   CHRISTMAS GREETING — script.js
   ─────────────────────────────
   Flow:
   Page 1 → type name → sealed envelope
   Page 2 → tap envelope → letter (tap per sentence)
   Page 3 → all sentences done → tap footer → "But wait…"
   Page 4 → tap → full-screen video plays with sound
===================================================== */

/* ── TAP SPARKLE ── */
(function () {
  const COLORS = ['#ffe44d','#ff6b6b','#88ffaa','#ffffff','#ffd700','#ff69b4','#aef6ff'];

  function spawnSparkles(x, y) {
    const count = 10;
    for (let i = 0; i < count; i++) {
      const el = document.createElement('div');
      el.className = 'tap-sparkle';

      const angle = (i / count) * 360;
      const dist  = 30 + Math.random() * 40;
      const size  = 4 + Math.random() * 5;
      const color = COLORS[0 | (Math.random() * COLORS.length)];
      const dur   = 400 + Math.random() * 300;

      el.style.cssText = `
        left: ${x}px;
        top:  ${y}px;
        width:  ${size}px;
        height: ${size}px;
        background: ${color};
        box-shadow: 0 0 6px 2px ${color};
        --dx: ${Math.cos(angle * Math.PI / 180) * dist}px;
        --dy: ${Math.sin(angle * Math.PI / 180) * dist}px;
        animation: sparkleOut ${dur}ms ease-out forwards;
      `;

      document.body.appendChild(el);
      setTimeout(() => el.remove(), dur + 50);
    }
  }

  document.addEventListener('click',      e => spawnSparkles(e.clientX, e.clientY));
  document.addEventListener('touchstart', e => {
    const t = e.touches[0];
    spawnSparkles(t.clientX, t.clientY);
  }, { passive: true });
})();

/* ── FIREWORKS ── */
(function () {
  const canvas  = document.createElement('canvas');
  canvas.id     = 'fireworks';
  canvas.style.cssText = `
    position:fixed; inset:0; z-index:3;
    pointer-events:none; width:100%; height:100%;
  `;
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  let W, H;

  function resize() { W = canvas.width = innerWidth; H = canvas.height = innerHeight; }
  resize();
  addEventListener('resize', resize);

  const COLORS = [
    '#ff4757','#ffd700','#2ed573','#1e90ff',
    '#ff6b81','#ffffff','#ff6348','#eccc68',
    '#7bed9f','#70a1ff','#ff4757','#ffe44d',
  ];

  /* ── Rocket ── */
  class Rocket {
    constructor() { this.reset(); }
    reset() {
      this.x    = W * (0.15 + Math.random() * 0.7);
      this.y    = H + 10;
      this.tx   = W * (0.1  + Math.random() * 0.8);
      this.ty   = H * (0.1  + Math.random() * 0.4);
      const dx  = this.tx - this.x;
      const dy  = this.ty - this.y;
      const spd = 6 + Math.random() * 4;
      const len = Math.hypot(dx, dy);
      this.vx   = (dx / len) * spd;
      this.vy   = (dy / len) * spd;
      this.done = false;
      this.trail = [];
    }
    update() {
      this.trail.push({ x: this.x, y: this.y });
      if (this.trail.length > 10) this.trail.shift();
      this.x += this.vx;
      this.y += this.vy;
      /* explode when near target */
      if (Math.hypot(this.x - this.tx, this.y - this.ty) < 10) {
        explode(this.x, this.y);
        this.done = true;
      }
    }
    draw() {
      this.trail.forEach((p, i) => {
        const a = (i / this.trail.length) * 0.6;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = '#fff8cc';
        ctx.shadowColor = '#ffe88a';
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    }
  }

  /* ── Particle ── */
  class Particle {
    constructor(x, y, color) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.5 + Math.random() * 4.5;
      this.x     = x;
      this.y     = y;
      this.vx    = Math.cos(angle) * speed;
      this.vy    = Math.sin(angle) * speed;
      this.alpha = 1;
      this.color = color;
      this.size  = 1.5 + Math.random() * 2;
      this.gravity = 0.06;
      this.fade    = 0.014 + Math.random() * 0.01;
      /* some particles are "tails" (longer streaks) */
      this.streak = Math.random() < 0.3;
    }
    update() {
      this.x     += this.vx;
      this.y     += this.vy;
      this.vy    += this.gravity;
      this.vx    *= 0.98;
      this.alpha -= this.fade;
    }
    draw() {
      if (this.alpha <= 0) return;
      ctx.save();
      ctx.globalAlpha = this.alpha;
      ctx.fillStyle   = this.color;
      ctx.shadowColor = this.color;
      ctx.shadowBlur  = 8;
      if (this.streak) {
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x - this.vx * 3, this.y - this.vy * 3);
        ctx.strokeStyle = this.color;
        ctx.lineWidth   = this.size * 0.6;
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    get dead() { return this.alpha <= 0; }
  }

  function explode(x, y) {
    const color = COLORS[0 | (Math.random() * COLORS.length)];
    const color2 = COLORS[0 | (Math.random() * COLORS.length)];
    const count = 55 + 0 | (Math.random() * 30);
    for (let i = 0; i < count; i++) {
      particles.push(new Particle(x, y, Math.random() < 0.5 ? color : color2));
    }
  }

  const rockets   = [];
  const particles = [];

  /* launch a rocket every 1.4–2.8s */
  function launchRocket() {
    rockets.push(new Rocket());
    setTimeout(launchRocket, 1400 + Math.random() * 1400);
  }
  launchRocket();

  /* animation loop */
  (function loop() {
    ctx.clearRect(0, 0, W, H);

    /* rockets */
    for (let i = rockets.length - 1; i >= 0; i--) {
      rockets[i].update();
      rockets[i].draw();
      if (rockets[i].done) rockets.splice(i, 1);
    }

    /* particles */
    for (let i = particles.length - 1; i >= 0; i--) {
      particles[i].update();
      particles[i].draw();
      if (particles[i].dead) particles.splice(i, 1);
    }

    requestAnimationFrame(loop);
  })();
})();

/* ── 1. STARS ── */
(function () {
  const COLORS = ['#ffe44d','#ff6b6b','#88ffaa','#ffffff','#ffd700','#ff69b4','#aef6ff'];

  function spawnSparkles(x, y) {
    const count = 10;
    for (let i = 0; i < count; i++) {
      const el = document.createElement('div');
      el.className = 'tap-sparkle';

      const angle = (i / count) * 360;
      const dist  = 30 + Math.random() * 40;
      const size  = 4 + Math.random() * 5;
      const color = COLORS[0 | (Math.random() * COLORS.length)];
      const dur   = 400 + Math.random() * 300;

      el.style.cssText = `
        left: ${x}px;
        top:  ${y}px;
        width:  ${size}px;
        height: ${size}px;
        background: ${color};
        box-shadow: 0 0 6px 2px ${color};
        --dx: ${Math.cos(angle * Math.PI / 180) * dist}px;
        --dy: ${Math.sin(angle * Math.PI / 180) * dist}px;
        animation: sparkleOut ${dur}ms ease-out forwards;
      `;

      document.body.appendChild(el);
      setTimeout(() => el.remove(), dur + 50);
    }
  }

  document.addEventListener('click',      e => spawnSparkles(e.clientX, e.clientY));
  document.addEventListener('touchstart', e => {
    const t = e.touches[0];
    spawnSparkles(t.clientX, t.clientY);
  }, { passive: true });
})();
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
  'Wishing you joy, warmth and all the magic of this season.',
];

let lineIndex = 0;

function buildLetterLines(name) {
  letterBody.innerHTML = '';
  lineIndex = 0;
  letterTitle.textContent = `Merry Merry Christmas, ${name}!`;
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

      /* wait 15 seconds before showing the message */
      tapHint.textContent          = 'Wait for it...';
      letter.style.pointerEvents   = 'none';

      setTimeout(() => {
        tapHint.textContent        = 'Tap anywhere to continue…';
        letter.style.pointerEvents = '';
        revealNextLine();
        letter.addEventListener('click', revealNextLine);
      }, 15000);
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

  /* build bouquet flowers */
  buildBouquet();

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

/* ── BOUQUET BUILDER ── */
function buildBouquet() {
  const container = document.getElementById('bouquet');
  container.innerHTML = '';

  const PETAL_PALETTES = [
    { petals: ['#ff4757','#ff6b81'],   glow: 'rgba(255,70,80,.5)'   },
    { petals: ['#ffd700','#ffec6e'],   glow: 'rgba(255,210,0,.5)'   },
    { petals: ['#ff6b6b','#ff8e8e'],   glow: 'rgba(255,100,100,.5)' },
    { petals: ['#ff69b4','#ffaad4'],   glow: 'rgba(255,100,180,.5)' },
    { petals: ['#ffffff','#e8f5e9'],   glow: 'rgba(255,255,255,.4)' },
    { petals: ['#ff4500','#ff7043'],   glow: 'rgba(255,80,30,.5)'   },
  ];

  /* positions: corners + sides so they frame the video */
  const positions = [
    { left: '2%',   bottom: '2%',   size: 70,  stem: 80,  petalCount: 6, delay: 0.2  },
    { left: '10%',  bottom: '0%',   size: 55,  stem: 65,  petalCount: 5, delay: 0.4  },
    { left: '18%',  bottom: '1%',   size: 65,  stem: 75,  petalCount: 6, delay: 0.6  },
    { right: '2%',  bottom: '2%',   size: 70,  stem: 80,  petalCount: 6, delay: 0.2  },
    { right: '10%', bottom: '0%',   size: 55,  stem: 65,  petalCount: 5, delay: 0.5  },
    { right: '18%', bottom: '1%',   size: 60,  stem: 70,  petalCount: 6, delay: 0.7  },
    { left: '0%',   bottom: '18%',  size: 50,  stem: 55,  petalCount: 5, delay: 0.9  },
    { right: '0%',  bottom: '18%',  size: 50,  stem: 55,  petalCount: 5, delay: 1.0  },
    { left: '5%',   bottom: '8%',   size: 45,  stem: 50,  petalCount: 5, delay: 1.1  },
    { right: '5%',  bottom: '8%',   size: 45,  stem: 50,  petalCount: 5, delay: 1.2  },
    { left: '25%',  bottom: '0%',   size: 40,  stem: 45,  petalCount: 5, delay: 1.3  },
    { right: '25%', bottom: '0%',   size: 40,  stem: 45,  petalCount: 5, delay: 1.4  },
  ];

  positions.forEach((pos, i) => {
    const palette   = PETAL_PALETTES[i % PETAL_PALETTES.length];
    const flower    = document.createElement('div');
    flower.className = 'flower';

    /* position */
    if (pos.left   !== undefined) flower.style.left   = pos.left;
    if (pos.right  !== undefined) flower.style.right  = pos.right;
    if (pos.bottom !== undefined) flower.style.bottom = pos.bottom;

    const bloomDelay = pos.delay;
    const growDur    = 0.8 + Math.random() * 0.4;

    flower.style.cssText += `
      --grow-dur:   ${growDur}s;
      --grow-delay: ${bloomDelay}s;
      --stem-h:     ${pos.stem}px;
      --head-size:  ${pos.size}px;
    `;

    /* stem */
    const stem = document.createElement('div');
    stem.className = 'flower-stem';

    /* leaves */
    const leafL = document.createElement('div');
    leafL.className = 'flower-leaf flower-leaf--l';
    leafL.style.setProperty('--leaf-b', `${pos.stem * 0.35}px`);

    const leafR = document.createElement('div');
    leafR.className = 'flower-leaf flower-leaf--r';
    leafR.style.setProperty('--leaf-b', `${pos.stem * 0.6}px`);

    /* head */
    const head = document.createElement('div');
    head.className = 'flower-head';

    /* petals */
    for (let p = 0; p < pos.petalCount; p++) {
      const petal = document.createElement('div');
      petal.className = 'flower-petal';
      const rot   = (p / pos.petalCount) * 360;
      const color = palette.petals[p % palette.petals.length];
      petal.style.cssText = `
        --petal-rot:   ${rot}deg;
        --petal-color: ${color};
        --petal-glow:  ${palette.glow};
        --bloom-dur:   ${0.5 + Math.random() * 0.3}s;
        --bloom-delay: ${bloomDelay + 0.1 + (p * 0.04)}s;
      `;
      head.appendChild(petal);
    }

    /* centre */
    const centre = document.createElement('div');
    centre.className = 'flower-centre';
    centre.style.cssText = `
      --bloom-dur:   0.4s;
      --bloom-delay: ${bloomDelay + 0.3}s;
    `;
    head.appendChild(centre);

    flower.appendChild(stem);
    flower.appendChild(leafL);
    flower.appendChild(leafR);
    flower.appendChild(head);
    container.appendChild(flower);
  });
}

muteBtn.addEventListener('click', () => {
  bgVideo.muted   = !bgVideo.muted;
  muteBtn.textContent = bgVideo.muted ? '🔇' : '🔊';
});
