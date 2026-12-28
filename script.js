/* ================= HIGH-DPI HELPER ================= */
function setupHiDPI(canvas, cssW, cssH) {
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  canvas.width = Math.floor(cssW * dpr);
  canvas.height = Math.floor(cssH * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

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

  // Stage 0 Bow Ambient Bokeh & Floating Hearts
  const bowAmb = document.getElementById('bowAmbient');
  for (let i = 0; i < 12; i++) {
    const b = document.createElement('div');
    b.className = 'ambient-bokeh';
    const sz = 36 + Math.random() * 72;
    b.style.width = sz + 'px';
    b.style.height = sz + 'px';
    b.style.left = Math.random() * 100 + '%';
    b.style.top = Math.random() * 100 + '%';
    b.style.setProperty('--d', (6 + Math.random() * 6) + 's');
    bowAmb.appendChild(b);
  }
  for (let i = 0; i < 10; i++) {
    const h = document.createElement('div');
    h.className = 'ambient-heart';
    h.textContent = '♥';
    h.style.left = (5 + Math.random() * 90) + '%';
    h.style.setProperty('--sz', (12 + Math.random() * 14) + 'px');
    h.style.setProperty('--d', (8 + Math.random() * 7) + 's');
    h.style.animationDelay = (-Math.random() * 10) + 's';
    bowAmb.appendChild(h);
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
    const sz = 40 + Math.random() * 64;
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

  if (id === 'stage-tree') startHeartTree();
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

/* ================= STAGE 0: HIGH-DPI LUXURY CUPID'S BOW ================= */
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
  bowPos = { x: Math.max(82, bowW * 0.23), y: bowH * 0.73 };
  heartPos = { x: bowW * 0.66, y: bowH * 0.34, r: 42 };
}
window.addEventListener('resize', initBowMetrics);
initBowMetrics();

function drawCrystalHeart(ctx, x, y, size, time) {
  ctx.save();
  ctx.translate(x, y);

  // Pulsing concentric halo rings
  for (let i = 0; i < 2; i++) {
    const phase = ((time * 0.65 + i * 0.5) % 1);
    ctx.beginPath();
    ctx.arc(0, -size * 0.1, size * (1.1 + phase * 1.15), 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255, 92, 138, ${(1 - phase) * 0.35})`;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Orbiting golden sparkles
  for (let i = 0; i < 6; i++) {
    const a = time * 0.9 + (i * Math.PI * 2) / 6;
    const ox = Math.cos(a) * (size * 1.45);
    const oy = Math.sin(a) * (size * 1.15) - size * 0.1;
    const sp = 2.2 + Math.sin(time * 3 + i) * 1.1;
    ctx.fillStyle = i % 2 === 0 ? '#ffd166' : '#ff8fab';
    ctx.beginPath();
    ctx.arc(ox, oy, sp, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft outer glow
  ctx.shadowColor = 'rgba(230, 35, 95, 0.5)';
  ctx.shadowBlur = 30;

  // Main 3D ruby-pink heart body
  const grad = ctx.createRadialGradient(-size * 0.32, -size * 0.42, size * 0.08, 0, 0, size * 1.45);
  grad.addColorStop(0, '#ffd6e5');
  grad.addColorStop(0.28, '#ff6b98');
  grad.addColorStop(0.68, '#e62259');
  grad.addColorStop(1, '#8f0b36');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, size * 0.6);
  ctx.bezierCurveTo(-size * 1.32, -size * 0.25, -size * 0.85, -size * 1.38, 0, -size * 0.48);
  ctx.bezierCurveTo(size * 0.85, -size * 1.38, size * 1.32, -size * 0.25, 0, size * 0.6);
  ctx.closePath();
  ctx.fill();

  // Golden rim stroke
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(255, 232, 163, 0.65)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Glossy specular glass highlight on left lobe
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.beginPath();
  ctx.ellipse(-size * 0.36, -size * 0.44, size * 0.22, size * 0.12, -0.55, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.beginPath();
  ctx.arc(-size * 0.54, -size * 0.2, size * 0.06, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawOrnateArrow(ctx, x1, x2) {
  // Shaft with rose-gold gradient
  const shaftGrad = ctx.createLinearGradient(x1, 0, x2, 0);
  shaftGrad.addColorStop(0, '#c88a2e');
  shaftGrad.addColorStop(0.5, '#ffe599');
  shaftGrad.addColorStop(1, '#d97706');
  ctx.strokeStyle = shaftGrad;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, 0);
  ctx.lineTo(x2, 0);
  ctx.stroke();

  // Feathered fletching at back
  ctx.fillStyle = '#ff758f';
  ctx.beginPath();
  ctx.moveTo(x1 + 2, 0);
  ctx.lineTo(x1 - 10, -8);
  ctx.lineTo(x1 + 8, -7);
  ctx.lineTo(x1 + 14, 0);
  ctx.lineTo(x1 + 8, 7);
  ctx.lineTo(x1 - 10, 8);
  ctx.closePath();
  ctx.fill();

  // Heart-shaped ruby arrowhead
  ctx.save();
  ctx.translate(x2 + 4, 0);
  ctx.fillStyle = '#ff2a68';
  ctx.shadowColor = 'rgba(255, 42, 104, 0.5)';
  ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.moveTo(11, 0);
  ctx.bezierCurveTo(3, -8, -4, -9, -4, -3);
  ctx.bezierCurveTo(-4, 0, -1, 0, -4, 3);
  ctx.bezierCurveTo(-4, 9, 3, 8, 11, 0);
  ctx.fill();
  ctx.restore();
}

function drawLuxuryBow(ctx, x, y, aimAngle, pullDist) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(aimAngle);

  // Glowing golden bowstring
  ctx.strokeStyle = 'rgba(255, 209, 102, 0.92)';
  ctx.lineWidth = 2;
  ctx.shadowColor = 'rgba(255, 209, 102, 0.7)';
  ctx.shadowBlur = 6;
  ctx.beginPath();
  ctx.moveTo(-6, -54);
  ctx.lineTo(-16 - pullDist, 0);
  ctx.lineTo(-6, 54);
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Ornate Rose-Gold Recurve Bow Limbs
  const bowGrad = ctx.createLinearGradient(-15, -56, 28, 56);
  bowGrad.addColorStop(0, '#c88a2e');
  bowGrad.addColorStop(0.28, '#ffe7a3');
  bowGrad.addColorStop(0.5, '#e898a8');
  bowGrad.addColorStop(0.75, '#ffe7a3');
  bowGrad.addColorStop(1, '#a86b1d');

  ctx.strokeStyle = bowGrad;
  ctx.lineWidth = 7.5;
  ctx.lineCap = 'round';
  ctx.shadowColor = 'rgba(130, 50, 70, 0.3)';
  ctx.shadowBlur = 10;

  ctx.beginPath();
  // Upper recurve limb
  ctx.moveTo(-6, -54);
  ctx.bezierCurveTo(18, -50, 32, -24, 18, 0);
  // Lower recurve limb
  ctx.bezierCurveTo(32, 24, 18, 50, -6, 54);
  ctx.stroke();

  // Inner metallic highlight line
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-4, -50);
  ctx.bezierCurveTo(16, -46, 28, -22, 16, 0);
  ctx.bezierCurveTo(28, 22, 16, 46, -4, 50);
  ctx.stroke();

  // Velvet Ruby Center Grip Wrap
  ctx.fillStyle = '#c92a5e';
  ctx.beginPath();
  ctx.roundRect(13, -10, 9, 20, 4);
  ctx.fill();

  // Pearl end-caps on bow tips
  ctx.fillStyle = '#fff8e7';
  ctx.beginPath();
  ctx.arc(-6, -54, 4.5, 0, Math.PI * 2);
  ctx.arc(-6, 54, 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Ready Arrow
  if (!arrow) {
    drawOrnateArrow(ctx, -16 - pullDist, 48 - pullDist);
  }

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
  spawnConfetti(heartPos.x, heartPos.y, 80);
  setTimeout(() => goToStage('stage-banner'), 580);
}

function getPointer(e) {
  const rect = bowCanvas.getBoundingClientRect();
  return { x: e.clientX - rect.left, y: e.clientY - rect.top };
}

bowCanvas.addEventListener('pointerdown', e => {
  if (bowUnlocked) return;
  const p = getPointer(e);
  if (Math.hypot(p.x - heartPos.x, p.y - heartPos.y) < 70) {
    const dx = heartPos.x - bowPos.x;
    const dy = heartPos.y - bowPos.y;
    const mag = Math.hypot(dx, dy);
    launchArrow((dx / mag) * 19, (dy / mag) * 19);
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
    launchArrow(shotVx * 0.42 + (toHeartX / mag) * 11, shotVy * 0.42 + (toHeartY / mag) * 11);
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
    bowTime += 0.035;

    const hScale = 40 + Math.sin(bowTime * 1.8) * 3.5;
    drawCrystalHeart(bCtx, heartPos.x, heartPos.y, hScale, bowTime);

    const aimAngle = isDragging
      ? Math.atan2(-pullVec.y, -pullVec.x)
      : Math.atan2(heartPos.y - bowPos.y, heartPos.x - bowPos.x);

    // Glowing aim dots while pulling
    if (isDragging) {
      bCtx.save();
      for (let i = 1; i <= 8; i++) {
        const tx = bowPos.x + Math.cos(aimAngle) * (i * 30);
        const ty = bowPos.y + Math.sin(aimAngle) * (i * 30);
        bCtx.fillStyle = `rgba(255, 77, 109, ${0.55 - i * 0.05})`;
        bCtx.beginPath();
        bCtx.arc(tx, ty, 3.6 - i * 0.22, 0, Math.PI * 2);
        bCtx.fill();
      }
      bCtx.restore();
    }

    const pullDist = isDragging ? Math.min(46, Math.hypot(pullVec.x, pullVec.y) * 0.52) : 0;
    drawLuxuryBow(bCtx, bowPos.x, bowPos.y, aimAngle, pullDist);

    // Flying ornate arrow
    if (arrow) {
      arrow.x += arrow.vx;
      arrow.y += arrow.vy;
      const aAng = Math.atan2(arrow.vy, arrow.vx);
      bCtx.save();
      bCtx.translate(arrow.x, arrow.y);
      bCtx.rotate(aAng);
      drawOrnateArrow(bCtx, -32, 24);
      bCtx.restore();

      if (Math.hypot(arrow.x - heartPos.x, arrow.y - heartPos.y) < 54) {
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

/* ================= STAGE 2: HIGH-DPI LUSH BLOOMING HEART TREE ================= */
let treeStarted = false;
let treeLeaves = [];
let fallingPetals = [];
let revealedLeaves = 0;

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

function startHeartTree() {
  if (treeStarted) return;
  treeStarted = true;

  const canvas = document.getElementById('tree-canvas');
  const wrap = canvas.parentElement;
  const w = wrap.clientWidth || 340;
  const h = wrap.clientHeight || 295;
  const ctx = setupHiDPI(canvas, w, h);
  const cx = w / 2;
  const groundY = h - 22;

  // Generate 480 dense layered heart canopy leaves
  const backPalette = ['#b81d48', '#d9265d', '#e6396b'];
  const frontPalette = ['#ff4d6d', '#ff758f', '#ff9ebb', '#ffb3c6', '#ffd166', '#ff85a1'];
  treeLeaves = [];
  for (let i = 0; i < 480; i++) {
    const t = Math.random() * Math.PI * 2;
    const r = Math.pow(Math.random(), 0.55) * (Math.min(w, h) * 0.0255);
    const hx = 16 * Math.pow(Math.sin(t), 3);
    const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    const isBack = i < 150;
    treeLeaves.push({
      x: cx + hx * r,
      y: groundY - 155 + hy * r,
      s: isBack ? (6 + Math.random() * 6) : (4.5 + Math.random() * 5.8),
      c: isBack
        ? backPalette[Math.floor(Math.random() * backPalette.length)]
        : frontPalette[Math.floor(Math.random() * frontPalette.length)],
      rot: (Math.random() - 0.5) * 0.9
    });
  }

  function drawOrganicTrunk() {
    // Soft petal-covered ground mound
    const moundGrad = ctx.createRadialGradient(cx, groundY + 4, 8, cx, groundY + 4, 92);
    moundGrad.addColorStop(0, 'rgba(255, 130, 165, 0.45)');
    moundGrad.addColorStop(1, 'rgba(255, 180, 200, 0)');
    ctx.fillStyle = moundGrad;
    ctx.beginPath();
    ctx.ellipse(cx, groundY + 2, 92, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tapered curved wooden trunk with bark gradient
    const trunkGrad = ctx.createLinearGradient(cx - 18, 0, cx + 18, 0);
    trunkGrad.addColorStop(0, '#4a2c23');
    trunkGrad.addColorStop(0.45, '#7c4d3e');
    trunkGrad.addColorStop(1, '#3d221a');

    ctx.fillStyle = trunkGrad;
    ctx.beginPath();
    ctx.moveTo(cx - 16, groundY + 2);
    ctx.quadraticCurveTo(cx - 8, groundY - 45, cx - 7, groundY - 98);
    ctx.lineTo(cx + 7, groundY - 98);
    ctx.quadraticCurveTo(cx + 8, groundY - 45, cx + 16, groundY + 2);
    ctx.closePath();
    ctx.fill();

    // Organic Curved Main Branches
    ctx.strokeStyle = '#633c30';
    ctx.lineCap = 'round';
    const branches = [
      [cx - 3, groundY - 92, cx - 34, groundY - 135, cx - 56, groundY - 155, 7],
      [cx + 3, groundY - 92, cx + 34, groundY - 135, cx + 56, groundY - 155, 7],
      [cx, groundY - 94, cx - 10, groundY - 140, cx - 18, groundY - 168, 5.5],
      [cx, groundY - 94, cx + 14, groundY - 140, cx + 22, groundY - 166, 5.5],
      [cx - 28, groundY - 128, cx - 44, groundY - 122, cx - 64, groundY - 132, 4],
      [cx + 28, groundY - 128, cx + 44, groundY - 122, cx + 64, groundY - 132, 4]
    ];
    for (const [x0, y0, cpx, cpy, x1, y1, lw] of branches) {
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(cpx, cpy, x1, y1);
      ctx.stroke();
    }
  }

  function animateTree() {
    if (!document.getElementById('stage-tree').classList.contains('active')) {
      requestAnimationFrame(animateTree);
      return;
    }

    ctx.clearRect(0, 0, w, h);
    drawOrganicTrunk();

    if (revealedLeaves < treeLeaves.length) {
      revealedLeaves = Math.min(treeLeaves.length, revealedLeaves + 14);
    }

    for (let i = 0; i < revealedLeaves; i++) {
      const l = treeLeaves[i];
      drawTinyHeart(ctx, l.x, l.y, l.s, l.c, l.rot, 0.96);
    }

    // Continuous gently falling heart petals once canopy is mostly bloomed
    if (revealedLeaves > 260 && Math.random() < 0.14 && fallingPetals.length < 22) {
      const src = treeLeaves[Math.floor(Math.random() * revealedLeaves)];
      fallingPetals.push({
        x: src.x,
        y: src.y,
        vx: (Math.random() - 0.5) * 0.7,
        vy: 0.55 + Math.random() * 0.7,
        s: 4 + Math.random() * 3.5,
        c: src.c,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.05,
        life: 1
      });
    }

    fallingPetals = fallingPetals.filter(p => p.y < groundY + 10 && p.life > 0);
    for (const p of fallingPetals) {
      p.x += p.vx + Math.sin(p.y * 0.04) * 0.35;
      p.y += p.vy;
      p.rot += p.vrot;
      if (p.y > groundY - 12) p.life -= 0.05;
      drawTinyHeart(ctx, p.x, p.y, p.s, p.c, p.rot, Math.max(0, p.life));
    }

    requestAnimationFrame(animateTree);
  }
  animateTree();
}

/* ================= STAGE 3: DETAILED CAKE LIGHTING ================= */
let cakeState = 0;
function startCakeAnimation() {
  if (cakeState > 0) return;
  setTimeout(() => document.getElementById('cakeStand').classList.add('in'), 180);
  setTimeout(() => document.getElementById('tier1').classList.add('in'), 520);
  setTimeout(() => document.getElementById('tier2').classList.add('in'), 950);
  setTimeout(() => document.getElementById('tier3').classList.add('in'), 1380);
  setTimeout(() => {
    document.getElementById('candleStick').classList.add('in');
    document.getElementById('cakeHeading').textContent = 'Happy Birthday, Sakshi!';
    document.getElementById('cakePrompt').textContent = 'Tap the cake to light the candle 🕯️';
    cakeState = 1;
  }, 1880);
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
    spawnConfetti(window.innerWidth / 2, window.innerHeight * 0.42, 65);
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
