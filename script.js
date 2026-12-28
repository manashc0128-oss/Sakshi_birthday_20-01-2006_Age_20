/* ================= HIGH-DPI HELPER ================= */
function setupHiDPI(canvas, cssW, cssH) {
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  canvas.width = Math.floor(cssW * dpr);
  canvas.height = Math.floor(cssH * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

/* ================= PRELOAD HD ARTWORK FOR STAGE 0 ================= */
const heartImg = new Image();
let heartImgReady = false;
heartImg.onload = () => { heartImgReady = true; };
heartImg.src = 'Images/heart.png';

const bowImg = new Image();
let bowImgReady = false;
bowImg.onload = () => { bowImgReady = true; };
bowImg.src = 'Images/bow.png';

/* ================= AMBIENT DECORATIONS INIT ================= */
(function buildAmbientDecor() {
  // Starry Night Layer (Stages 3-7)
  const layer = document.getElementById('starry-layer');
  for (let i = 0; i < 70; i++) {
    const s = document.createElement('div');
    s.className = 'star-dot';
    const sz = 1.4 + Math.random() * 2.4;
    s.style.width = sz + 'px';
    s.style.height = sz + 'px';
    s.style.left = Math.random() * 100 + '%';
    s.style.top = Math.random() * 100 + '%';
    s.style.setProperty('--t', (2 + Math.random() * 3.5) + 's');
    layer.appendChild(s);
  }
  for (let i = 0; i < 18; i++) {
    const g = document.createElement('div');
    g.className = 'gold-spark';
    const sz = 7 + Math.random() * 14;
    g.style.width = sz + 'px';
    g.style.height = sz + 'px';
    g.style.left = Math.random() * 100 + '%';
    g.style.top = Math.random() * 100 + '%';
    g.style.setProperty('--ft', (5 + Math.random() * 5) + 's');
    layer.appendChild(g);
  }

  // Stage 0 Bow Ambient Bokeh (clean soft light circles, no smudgy glyphs)
  const bowAmb = document.getElementById('bowAmbient');
  for (let i = 0; i < 14; i++) {
    const b = document.createElement('div');
    b.className = 'ambient-bokeh';
    const sz = 42 + Math.random() * 78;
    b.style.width = sz + 'px';
    b.style.height = sz + 'px';
    b.style.left = Math.random() * 100 + '%';
    b.style.top = Math.random() * 100 + '%';
    b.style.setProperty('--d', (6 + Math.random() * 6) + 's');
    bowAmb.appendChild(b);
  }

  // Stage 1 Crimson Banner Confetti Ribbons
  const bannerP = document.getElementById('bannerParticles');
  const ribColors = ['#ffd166', '#fff0f6', '#ffb3c6', '#ffe082', '#ffffff'];
  for (let i = 0; i < 26; i++) {
    const r = document.createElement('div');
    r.className = 'banner-ribbon';
    r.style.width = (5 + Math.random() * 6) + 'px';
    r.style.height = (10 + Math.random() * 10) + 'px';
    r.style.background = ribColors[i % ribColors.length];
    r.style.left = Math.random() * 100 + '%';
    r.style.setProperty('--fd', (4.5 + Math.random() * 5) + 's');
    r.style.animationDelay = (-Math.random() * 6) + 's';
    bannerP.appendChild(r);
  }

  // Stage 2 Tree Bokeh
  const treeB = document.getElementById('treeBokeh');
  for (let i = 0; i < 10; i++) {
    const b = document.createElement('div');
    b.className = 'ambient-bokeh';
    const sz = 42 + Math.random() * 68;
    b.style.width = sz + 'px';
    b.style.height = sz + 'px';
    b.style.left = Math.random() * 100 + '%';
    b.style.top = Math.random() * 100 + '%';
    b.style.setProperty('--d', (7 + Math.random() * 6) + 's');
    treeB.appendChild(b);
  }

  // Stage 7 Floating Finale Balloons
  const finB = document.getElementById('finaleBalloons');
  const bCols = ['#ff5c8a', '#ffd166', '#d896ff', '#74c0fc', '#ff9ebb'];
  for (let i = 0; i < 10; i++) {
    const bl = document.createElement('div');
    bl.className = 'float-balloon';
    bl.style.left = (4 + i * 9.5) + '%';
    bl.style.background = bCols[i % bCols.length];
    bl.style.setProperty('--bd', (9 + Math.random() * 6) + 's');
    bl.style.animationDelay = (-Math.random() * 10) + 's';
    finB.appendChild(bl);
  }
})();

/* ================= HIGH-DPI CONFETTI & FIREWORKS ENGINE ================= */
const fxCanvas = document.getElementById('fx-canvas');
let fxCtx = null;
let fxW = window.innerWidth;
let fxH = window.innerHeight;
let confettiPieces = [];
let fireworkSparks = [];
let fireworksTimer = null;

function resizeFx() {
  fxW = window.innerWidth;
  fxH = window.innerHeight;
  fxCtx = setupHiDPI(fxCanvas, fxW, fxH);
}
window.addEventListener('resize', resizeFx);
resizeFx();

function spawnConfetti(x, y, count = 48) {
  const colors = ['#ff5c8a', '#ffd166', '#ff9ebb', '#d896ff', '#74c0fc', '#ffffff'];
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 2.6 + Math.random() * 6.8;
    confettiPieces.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 2.6,
      size: 4 + Math.random() * 5.5,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI,
      vrot: (Math.random() - 0.5) * 0.25,
      life: 1
    });
  }
}

function launchFirework(x, y) {
  const palettes = [
    ['#ffd166', '#fff5cc', '#ff9f1c'],
    ['#ff5c8a', '#ffb3c6', '#ffffff'],
    ['#d896ff', '#74c0fc', '#ffffff']
  ];
  const pal = palettes[Math.floor(Math.random() * palettes.length)];
  const count = 44;
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
    const speed = 1.8 + Math.random() * 4.4;
    fireworkSparks.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      color: pal[i % pal.length],
      radius: 1.6 + Math.random() * 2,
      life: 1
    });
  }
}

function updateFx() {
  fxCtx.clearRect(0, 0, fxW, fxH);

  confettiPieces = confettiPieces.filter(p => p.life > 0);
  for (const p of confettiPieces) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.14;
    p.rot += p.vrot;
    p.life -= 0.015;
    fxCtx.save();
    fxCtx.globalAlpha = Math.max(0, p.life);
    fxCtx.translate(p.x, p.y);
    fxCtx.rotate(p.rot);
    fxCtx.fillStyle = p.color;
    fxCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
    fxCtx.restore();
  }

  fireworkSparks = fireworkSparks.filter(s => s.life > 0);
  for (const s of fireworkSparks) {
    s.x += s.vx;
    s.y += s.vy;
    s.vx *= 0.982;
    s.vy = s.vy * 0.982 + 0.045;
    s.life -= 0.016;
    fxCtx.save();
    fxCtx.globalAlpha = Math.max(0, s.life);
    fxCtx.fillStyle = s.color;
    fxCtx.shadowColor = s.color;
    fxCtx.shadowBlur = 8;
    fxCtx.beginPath();
    fxCtx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
    fxCtx.fill();
    fxCtx.restore();
  }

  requestAnimationFrame(updateFx);
}
updateFx();

/* ================= STAGE NAVIGATION ================= */
const starryStages = new Set(['stage-cake', 'stage-balloons', 'stage-memories', 'stage-letter', 'stage-finale']);

function goToStage(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');

  const starry = document.getElementById('starry-layer');
  if (starryStages.has(id)) {
    starry.classList.add('visible');
  } else {
    starry.classList.remove('visible');
  }

  if (fireworksTimer) {
    clearInterval(fireworksTimer);
    fireworksTimer = null;
  }

  if (id === 'stage-tree') startHeartTreeBloom();
  if (id === 'stage-cake') startCakeAnimation();
  if (id === 'stage-memories') renderDeck();
  if (id === 'stage-finale') {
    launchFirework(fxW * 0.25, fxH * 0.28);
    setTimeout(() => launchFirework(fxW * 0.75, fxH * 0.24), 350);
    setTimeout(() => launchFirework(fxW * 0.5, fxH * 0.2), 700);
    fireworksTimer = setInterval(() => {
      launchFirework(fxW * (0.18 + Math.random() * 0.64), fxH * (0.16 + Math.random() * 0.34));
    }, 1450);
  }
}

/* ================= STAGE 0: HD CUPID'S BOW & CRYSTAL HEART ================= */
const bowCanvas = document.getElementById('bow-canvas');
let bCtx = null;
let bowW = window.innerWidth;
let bowH = window.innerHeight;
let bowPos, heartPos;
let isDragging = false;
let pullVec = { x: 0, y: 0 };
let arrow = null;
let bowUnlocked = false;
let bowTime = 0;

function initBowMetrics() {
  bowW = window.innerWidth;
  bowH = window.innerHeight;
  bCtx = setupHiDPI(bowCanvas, bowW, bowH);
  bowPos = { x: Math.max(96, bowW * 0.25), y: bowH * 0.72 };
  heartPos = { x: bowW * 0.66, y: bowH * 0.35, r: 54 };
}
window.addEventListener('resize', initBowMetrics);
initBowMetrics();

function drawFlyingArrow(ctx) {
  const shaftGrad = ctx.createLinearGradient(-34, 0, 26, 0);
  shaftGrad.addColorStop(0, '#c88a2e');
  shaftGrad.addColorStop(0.5, '#ffe599');
  shaftGrad.addColorStop(1, '#d97706');
  ctx.strokeStyle = shaftGrad;
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.lineTo(24, 0);
  ctx.stroke();

  // Feathered fletching
  ctx.fillStyle = '#ff758f';
  ctx.beginPath();
  ctx.moveTo(-32, 0);
  ctx.lineTo(-42, -8);
  ctx.lineTo(-26, -7);
  ctx.lineTo(-20, 0);
  ctx.lineTo(-26, 7);
  ctx.lineTo(-42, 8);
  ctx.closePath();
  ctx.fill();

  // Ruby heart tip
  ctx.save();
  ctx.translate(28, 0);
  ctx.fillStyle = '#e62259';
  ctx.shadowColor = 'rgba(230, 34, 89, 0.55)';
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.moveTo(12, 0);
  ctx.bezierCurveTo(3, -8.5, -4, -9, -4, -3);
  ctx.bezierCurveTo(-4, 0, -1, 0, -4, 3);
  ctx.bezierCurveTo(-4, 9, 3, 8.5, 12, 0);
  ctx.fill();
  ctx.restore();
}

function launchArrow(vx, vy) {
  if (bowUnlocked) return;
  if (!isPlaying) toggleMusic();
  arrow = { x: bowPos.x, y: bowPos.y, vx, vy };
}

function hitHeart() {
  if (bowUnlocked) return;
  bowUnlocked = true;
  playPopSound();
  spawnConfetti(heartPos.x, heartPos.y, 85);
  setTimeout(() => goToStage('stage-banner'), 580);
}

function getPointer(e) {
  const rect = bowCanvas.getBoundingClientRect();
  return { x: e.clientX - rect.left, y: e.clientY - rect.top };
}

bowCanvas.addEventListener('pointerdown', e => {
  if (bowUnlocked) return;
  const p = getPointer(e);
  if (Math.hypot(p.x - heartPos.x, p.y - heartPos.y) < 76) {
    const dx = heartPos.x - bowPos.x;
    const dy = heartPos.y - bowPos.y;
    const mag = Math.hypot(dx, dy);
    launchArrow((dx / mag) * 20, (dy / mag) * 20);
    return;
  }
  isDragging = true;
  pullVec = {
    x: Math.max(-95, Math.min(20, p.x - bowPos.x)),
    y: Math.max(-20, Math.min(95, p.y - bowPos.y))
  };
});

bowCanvas.addEventListener('pointermove', e => {
  if (!isDragging || bowUnlocked) return;
  const p = getPointer(e);
  const dx = p.x - bowPos.x;
  const dy = p.y - bowPos.y;
  const dist = Math.hypot(dx, dy);
  const maxPull = 98;
  const scale = dist > maxPull ? maxPull / dist : 1;
  pullVec = { x: dx * scale, y: dy * scale };
});

function releaseBow() {
  if (!isDragging || bowUnlocked) return;
  isDragging = false;
  const dist = Math.hypot(pullVec.x, pullVec.y);
  if (dist > 16) {
    const shotVx = -pullVec.x * 0.24;
    const shotVy = -pullVec.y * 0.24;
    const toHeartX = heartPos.x - bowPos.x;
    const toHeartY = heartPos.y - bowPos.y;
    const mag = Math.hypot(toHeartX, toHeartY);
    launchArrow(shotVx * 0.4 + (toHeartX / mag) * 12, shotVy * 0.4 + (toHeartY / mag) * 12);
  }
  pullVec = { x: 0, y: 0 };
}

window.addEventListener('pointerup', releaseBow);
window.addEventListener('pointercancel', () => {
  isDragging = false;
  pullVec = { x: 0, y: 0 };
});

function renderBowLoop() {
  if (document.getElementById('stage-bow').classList.contains('active')) {
    bCtx.clearRect(0, 0, bowW, bowH);
    bowTime += 0.032;

    // 1. Halo Rings & Orbiting Sparkles around HD Crystal Heart
    bCtx.save();
    bCtx.translate(heartPos.x, heartPos.y);
    for (let i = 0; i < 2; i++) {
      const phase = ((bowTime * 0.55 + i * 0.5) % 1);
      bCtx.beginPath();
      bCtx.arc(0, 0, 52 + phase * 48, 0, Math.PI * 2);
      bCtx.strokeStyle = `rgba(255, 92, 138, ${(1 - phase) * 0.38})`;
      bCtx.lineWidth = 2;
      bCtx.stroke();
    }
    for (let i = 0; i < 6; i++) {
      const a = bowTime * 0.85 + (i * Math.PI * 2) / 6;
      const ox = Math.cos(a) * 68;
      const oy = Math.sin(a) * 58;
      const sp = 2.2 + Math.sin(bowTime * 3 + i) * 1.1;
      bCtx.fillStyle = i % 2 === 0 ? '#ffd166' : '#ff758f';
      bCtx.beginPath();
      bCtx.arc(ox, oy, sp, 0, Math.PI * 2);
      bCtx.fill();
    }

    // Draw HD Crystal Heart Image
    const heartDrawSz = 118 + Math.sin(bowTime * 2) * 7;
    bCtx.shadowColor = 'rgba(220, 30, 85, 0.35)';
    bCtx.shadowBlur = 24;
    if (heartImgReady) {
      bCtx.drawImage(heartImg, -heartDrawSz / 2, -heartDrawSz / 2, heartDrawSz, heartDrawSz);
    } else {
      bCtx.fillStyle = '#ff4d6d';
      bCtx.beginPath();
      bCtx.arc(0, 0, 36, 0, Math.PI * 2);
      bCtx.fill();
    }
    bCtx.restore();

    // 2. Aiming Angle & Glowing Aim Dots
    const aimAngle = isDragging
      ? Math.atan2(-pullVec.y, -pullVec.x)
      : Math.atan2(heartPos.y - bowPos.y, heartPos.x - bowPos.x);

    if (isDragging) {
      bCtx.save();
      for (let i = 1; i <= 8; i++) {
        const tx = bowPos.x + Math.cos(aimAngle) * (i * 32);
        const ty = bowPos.y + Math.sin(aimAngle) * (i * 32);
        bCtx.fillStyle = `rgba(255, 77, 109, ${0.6 - i * 0.055})`;
        bCtx.beginPath();
        bCtx.arc(tx, ty, 3.8 - i * 0.25, 0, Math.PI * 2);
        bCtx.fill();
      }
      bCtx.restore();
    }

    // 3. Draw HD Ornate Cupid Bow Image (stretches subtly on pull)
    const pullAmt = isDragging ? Math.min(24, Math.hypot(pullVec.x, pullVec.y) * 0.26) : 0;
    bCtx.save();
    bCtx.translate(bowPos.x - Math.cos(aimAngle) * pullAmt, bowPos.y - Math.sin(aimAngle) * pullAmt);
    bCtx.rotate(aimAngle);
    const bowSz = 152;
    const stretchX = 1 + pullAmt * 0.006;
    const stretchY = 1 - pullAmt * 0.003;
    bCtx.scale(stretchX, stretchY);
    bCtx.shadowColor = 'rgba(130, 45, 70, 0.28)';
    bCtx.shadowBlur = 16;
    if (bowImgReady) {
      bCtx.drawImage(bowImg, -bowSz / 2, -bowSz / 2, bowSz, bowSz);
    }
    bCtx.restore();

    // 4. Flying Arrow
    if (arrow) {
      arrow.x += arrow.vx;
      arrow.y += arrow.vy;
      const aAng = Math.atan2(arrow.vy, arrow.vx);
      bCtx.save();
      bCtx.translate(arrow.x, arrow.y);
      bCtx.rotate(aAng);
      drawFlyingArrow(bCtx);
      bCtx.restore();

      if (Math.hypot(arrow.x - heartPos.x, arrow.y - heartPos.y) < 58) {
        arrow = null;
        hitHeart();
      } else if (arrow.x > bowW + 80 || arrow.y < -80 || arrow.x < -80 || arrow.y > bowH + 80) {
        arrow = null;
      }
    }
  }
  requestAnimationFrame(renderBowLoop);
}
renderBowLoop();

/* ================= STAGE 2: HD HEART TREE + FALLING PETALS ================= */
let treePetalsStarted = false;
let fallingPetals = [];

function drawTinyHeart(ctx, x, y, s, color, rot, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.35);
  ctx.bezierCurveTo(-s, -s * 0.45, -s * 0.55, -s * 1.2, 0, -s * 0.38);
  ctx.bezierCurveTo(s * 0.55, -s * 1.2, s, -s * 0.45, 0, s * 0.35);
  ctx.fill();
  ctx.restore();
}

function startHeartTreeBloom() {
  setTimeout(() => {
    document.getElementById('hdTreeImg').classList.add('bloomed');
  }, 120);

  if (treePetalsStarted) return;
  treePetalsStarted = true;

  const canvas = document.getElementById('tree-petals-canvas');
  const wrap = canvas.parentElement;
  const w = wrap.clientWidth || 310;
  const h = wrap.clientHeight || 300;
  const ctx = setupHiDPI(canvas, w, h);
  const colors = ['#ff4d6d', '#ff758f', '#ff9ebb', '#ffd166', '#e6396b'];

  function animatePetals() {
    if (!document.getElementById('stage-tree').classList.contains('active')) {
      requestAnimationFrame(animatePetals);
      return;
    }

    ctx.clearRect(0, 0, w, h);

    if (Math.random() < 0.14 && fallingPetals.length < 20) {
      fallingPetals.push({
        x: w * (0.18 + Math.random() * 0.64),
        y: h * (0.22 + Math.random() * 0.36),
        vx: (Math.random() - 0.5) * 0.65,
        vy: 0.55 + Math.random() * 0.75,
        s: 4 + Math.random() * 3.5,
        c: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.05,
        life: 1
      });
    }

    fallingPetals = fallingPetals.filter(p => p.y < h - 8 && p.life > 0);
    for (const p of fallingPetals) {
      p.x += p.vx + Math.sin(p.y * 0.04) * 0.35;
      p.y += p.vy;
      p.rot += p.vrot;
      if (p.y > h - 30) p.life -= 0.045;
      drawTinyHeart(ctx, p.x, p.y, p.s, p.c, p.rot, Math.max(0, p.life));
    }

    requestAnimationFrame(animatePetals);
  }
  animatePetals();
}

/* ================= STAGE 3: HD CAKE LIGHTING ================= */
let cakeState = 0;
function startCakeAnimation() {
  if (cakeState > 0) return;
  setTimeout(() => {
    document.getElementById('hdCakeImg').classList.add('in');
  }, 240);
  setTimeout(() => {
    document.getElementById('cakeHeading').textContent = 'Happy Birthday, Sakshi!';
    document.getElementById('cakePrompt').textContent = 'Tap the cake to light the candle 🕯️';
    cakeState = 1;
  }, 1150);
}

function interactCake() {
  if (cakeState === 1) {
    document.getElementById('candleFlame').classList.add('lit');
    document.getElementById('candleAmbientGlow').classList.add('lit');
    document.getElementById('cakePrompt').textContent = 'Make a wish 🕯️ & tap to blow it out';
    cakeState = 2;
  } else if (cakeState === 2) {
    document.getElementById('candleFlame').classList.remove('lit');
    document.getElementById('candleAmbientGlow').classList.remove('lit');
    document.getElementById('smokePuff').classList.add('rise');
    document.getElementById('cakePrompt').textContent = 'May every wish come true, Sakshi! 🎉';
    spawnConfetti(window.innerWidth / 2, window.innerHeight * 0.42, 70);
    document.getElementById('cakeNextBtn').classList.remove('btn-hidden');
    cakeState = 3;
  }
}

/* ================= STAGE 4: POP THE BALLOONS ================= */
let poppedTotal = 0;
function popBalloon(idx, el) {
  if (el.classList.contains('popped')) return;
  const rect = el.getBoundingClientRect();
  el.classList.add('popped');
  playPopSound();
  spawnConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2, 24);

  document.getElementById('rbox-' + idx).classList.add('show');
  poppedTotal++;

  if (poppedTotal === 5) {
    setTimeout(() => {
      document.getElementById('thousandMore').style.display = 'block';
      document.getElementById('balloonsNextBtn').classList.remove('btn-hidden');
    }, 380);
  }
}

/* ================= STAGE 5: POLAROID DECK (6 PHOTOS) ================= */
const cards = Array.from(document.querySelectorAll('.polaroid-card'));
const dotsWrap = document.getElementById('deckDots');
const tilts = [-4, 3, -2.5, 4.5, -3, 2];
let deckIndex = 0;

cards.forEach((_, i) => {
  const d = document.createElement('div');
  d.className = 'deck-dot' + (i === 0 ? ' active' : '');
  d.onclick = () => { deckIndex = i; renderDeck(); };
  dotsWrap.appendChild(d);
});

function renderDeck() {
  const total = cards.length;
  cards.forEach((card, i) => {
    const offset = (i - deckIndex + total) % total;
    card.style.zIndex = total - offset;
    if (offset === 0) {
      card.style.transform = 'rotate(0deg) translateY(0px) scale(1)';
      card.style.opacity = '1';
    } else {
      card.style.transform = `rotate(${tilts[i % tilts.length]}deg) translateY(${offset * 5}px) scale(${1 - offset * 0.035})`;
      card.style.opacity = offset > 3 ? '0' : '0.88';
    }
  });
  document.querySelectorAll('.deck-dot').forEach((dot, i) => {
    dot.classList.toggle('active', i === deckIndex);
  });
}

function nextPhoto() {
  deckIndex = (deckIndex + 1) % cards.length;
  renderDeck();
}

function prevPhoto() {
  deckIndex = (deckIndex - 1 + cards.length) % cards.length;
  renderDeck();
}

const deckEl = document.getElementById('polaroidDeck');
let touchStartX = 0;
let lastTouchTime = 0;

deckEl.addEventListener('touchstart', e => {
  touchStartX = e.touches[0].clientX;
}, { passive: true });

deckEl.addEventListener('touchend', e => {
  lastTouchTime = Date.now();
  const dx = e.changedTouches[0].clientX - touchStartX;
  if (Math.abs(dx) > 35) {
    dx < 0 ? nextPhoto() : prevPhoto();
  } else {
    nextPhoto();
  }
});

deckEl.addEventListener('click', () => {
  if (Date.now() - lastTouchTime < 450) return;
  nextPhoto();
});

/* ================= STAGE 6: TYPEWRITER LETTER ================= */
const letterContent = `Dear Sakshi... ♡

I never told you, but let me tell you now.

More than your hair, your gorgeous eyes, your lips, your warm hands, I love the person you are. I love the kind heart you have.

I love the kindness you have towards people, animals, nature and what not.

I love the magnificent brain you have. I even love your childish behaviour. Though sometimes it's annoying, but it's cute.

You know what, you are so pure that I'm afraid to come near you. I might not hurt you. This is my fear, not that I might love you.

I hope you have a happy day every day. Though I don't believe in God, but if something like God exists, then I pray to take all my happiness and give it to you. Because I love when I see you happy. I love when I see you smile...

Doesn't matter if I am the reason for your happiness or not. What matters is your smile, because when you smile, you look complete.

And finally, just wanna tell — happy birthday. ♡

You look complete. ♡`;

let letterStarted = false;
let letterDone = false;
let typeIdx = 0;
let typeTimer = null;

function openLetter() {
  if (letterStarted) return;
  letterStarted = true;
  document.getElementById('goldEnvelope').style.display = 'none';
  const pad = document.getElementById('notepadCard');
  const target = document.getElementById('notepadText');
  pad.style.display = 'block';

  function step() {
    if (typeIdx < letterContent.length) {
      target.textContent += letterContent.charAt(typeIdx++);
      pad.scrollTop = pad.scrollHeight;
      typeTimer = setTimeout(step, 26);
    } else {
      revealLetterEnd();
    }
  }
  step();
}

function finishTypingNow() {
  if (!letterStarted || letterDone) return;
  clearTimeout(typeTimer);
  document.getElementById('notepadText').textContent = letterContent;
  revealLetterEnd();
}

function revealLetterEnd() {
  letterDone = true;
  document.getElementById('notepadSign').style.opacity = '1';
  document.getElementById('letterNextBtn').classList.remove('btn-hidden');
}

/* ================= ROMANTIC MUSIC BOX AUDIO ================= */
let audioCtx = null;
let isPlaying = false;
let musicInterval = null;

const songNotes = [
  392.00, 493.88, 587.33, 783.99, 739.99, 659.25,
  587.33, 493.88, 523.25, 659.25, 783.99, 659.25,
  587.33, 440.00, 523.25, 493.88, 392.00, 587.33
];
let sIdx = 0;

function playChime(freq) {
  if (!audioCtx) return;
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.075, now + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.25);

  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + 1.3);
}

function playPopSound() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(280, now);
  osc.frequency.exponentialRampToValueAtTime(720, now + 0.08);
  gain.gain.setValueAtTime(0.12, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + 0.1);
}

function toggleMusic() {
  const btn = document.getElementById('musicBtn');
  const txt = document.getElementById('musicText');
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();

  if (!isPlaying) {
    isPlaying = true;
    btn.classList.add('playing');
    txt.textContent = '♫ Playing';
    playChime(songNotes[sIdx++ % songNotes.length]);
    musicInterval = setInterval(() => {
      playChime(songNotes[sIdx++ % songNotes.length]);
    }, 520);
  } else {
    isPlaying = false;
    btn.classList.remove('playing');
    txt.textContent = '♫ Play Melody';
    clearInterval(musicInterval);
  }
}
