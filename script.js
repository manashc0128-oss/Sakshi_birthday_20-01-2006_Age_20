/* ================= STARRY BACKDROP INIT ================= */
(function buildStars() {
  const layer = document.getElementById('starry-layer');
  for (let i = 0; i < 65; i++) {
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
  for (let i = 0; i < 16; i++) {
    const g = document.createElement('div');
    g.className = 'gold-spark';
    const sz = 6 + Math.random() * 12;
    g.style.width = sz + 'px';
    g.style.height = sz + 'px';
    g.style.left = Math.random() * 100 + '%';
    g.style.top = Math.random() * 100 + '%';
    g.style.setProperty('--ft', (5 + Math.random() * 5) + 's');
    layer.appendChild(g);
  }
})();

/* ================= CONFETTI ENGINE ================= */
const confCanvas = document.getElementById('confetti-canvas');
const confCtx = confCanvas.getContext('2d');
let confettiPieces = [];

function resizeConfetti() {
  confCanvas.width = window.innerWidth;
  confCanvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeConfetti);
resizeConfetti();

function spawnConfetti(x, y, count = 45) {
  const colors = ['#ff5c8a', '#ffd166', '#ff9ebb', '#a663cc', '#74c0fc', '#ffffff'];
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 2.5 + Math.random() * 6.5;
    confettiPieces.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 2.5,
      size: 4 + Math.random() * 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI,
      vrot: (Math.random() - 0.5) * 0.25,
      life: 1
    });
  }
}

function updateConfetti() {
  confCtx.clearRect(0, 0, confCanvas.width, confCanvas.height);
  confettiPieces = confettiPieces.filter(p => p.life > 0);
  for (const p of confettiPieces) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.14;
    p.rot += p.vrot;
    p.life -= 0.015;
    confCtx.save();
    confCtx.globalAlpha = Math.max(0, p.life);
    confCtx.translate(p.x, p.y);
    confCtx.rotate(p.rot);
    confCtx.fillStyle = p.color;
    confCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
    confCtx.restore();
  }
  requestAnimationFrame(updateConfetti);
}
updateConfetti();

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

  if (id === 'stage-tree') drawHeartTree();
  if (id === 'stage-cake') startCakeAnimation();
  if (id === 'stage-memories') renderDeck();
  if (id === 'stage-finale') {
    spawnConfetti(window.innerWidth * 0.3, window.innerHeight * 0.4, 50);
    spawnConfetti(window.innerWidth * 0.7, window.innerHeight * 0.4, 50);
  }
}

/* ================= STAGE 0: CUPID'S BOW GAME ================= */
const bowCanvas = document.getElementById('bow-canvas');
const bCtx = bowCanvas.getContext('2d');
let bowW, bowH, bowPos, heartPos;
let isDragging = false;
let pullVec = { x: 0, y: 0 };
let arrow = null;
let bowUnlocked = false;
let heartPulse = 0;

function initBowMetrics() {
  bowW = bowCanvas.width = window.innerWidth;
  bowH = bowCanvas.height = window.innerHeight;
  bowPos = { x: Math.max(85, bowW * 0.22), y: bowH * 0.72 };
  heartPos = { x: bowW * 0.66, y: bowH * 0.33, r: 38 };
}
window.addEventListener('resize', initBowMetrics);
initBowMetrics();

function draw3DHeart(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  const grad = ctx.createRadialGradient(-size * 0.25, -size * 0.25, size * 0.1, 0, 0, size * 1.4);
  grad.addColorStop(0, '#ff9ebb');
  grad.addColorStop(0.5, '#ff4d6d');
  grad.addColorStop(1, '#b81d48');
  ctx.fillStyle = grad;
  ctx.shadowColor = 'rgba(255, 77, 109, 0.45)';
  ctx.shadowBlur = 24;
  ctx.beginPath();
  ctx.moveTo(0, size * 0.45);
  ctx.bezierCurveTo(-size * 1.25, -size * 0.35, -size * 0.75, -size * 1.35, 0, -size * 0.45);
  ctx.bezierCurveTo(size * 0.75, -size * 1.35, size * 1.25, -size * 0.35, 0, size * 0.45);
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
  spawnConfetti(heartPos.x, heartPos.y, 70);
  setTimeout(() => goToStage('stage-banner'), 550);
}

function getPointer(e) {
  const rect = bowCanvas.getBoundingClientRect();
  return { x: e.clientX - rect.left, y: e.clientY - rect.top };
}

bowCanvas.addEventListener('pointerdown', e => {
  if (bowUnlocked) return;
  const p = getPointer(e);
  const dh = Math.hypot(p.x - heartPos.x, p.y - heartPos.y);
  if (dh < 65) {
    const dx = heartPos.x - bowPos.x;
    const dy = heartPos.y - bowPos.y;
    const mag = Math.hypot(dx, dy);
    launchArrow((dx / mag) * 18, (dy / mag) * 18);
    return;
  }
  isDragging = true;
  pullVec = {
    x: Math.max(-90, Math.min(20, p.x - bowPos.x)),
    y: Math.max(-20, Math.min(90, p.y - bowPos.y))
  };
});

bowCanvas.addEventListener('pointermove', e => {
  if (!isDragging || bowUnlocked) return;
  const p = getPointer(e);
  const dx = p.x - bowPos.x;
  const dy = p.y - bowPos.y;
  const dist = Math.hypot(dx, dy);
  const maxPull = 95;
  const scale = dist > maxPull ? maxPull / dist : 1;
  pullVec = { x: dx * scale, y: dy * scale };
});

function releaseBow() {
  if (!isDragging || bowUnlocked) return;
  isDragging = false;
  const dist = Math.hypot(pullVec.x, pullVec.y);
  if (dist > 18) {
    const shotVx = -pullVec.x * 0.24;
    const shotVy = -pullVec.y * 0.24;
    const toHeartX = heartPos.x - bowPos.x;
    const toHeartY = heartPos.y - bowPos.y;
    const mag = Math.hypot(toHeartX, toHeartY);
    launchArrow(shotVx * 0.45 + (toHeartX / mag) * 10, shotVy * 0.45 + (toHeartY / mag) * 10);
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
    heartPulse += 0.05;
    const hScale = 36 + Math.sin(heartPulse) * 3;
    draw3DHeart(bCtx, heartPos.x, heartPos.y, hScale);

    const aimAngle = isDragging
      ? Math.atan2(-pullVec.y, -pullVec.x)
      : Math.atan2(heartPos.y - bowPos.y, heartPos.x - bowPos.x);

    if (isDragging) {
      bCtx.save();
      bCtx.fillStyle = 'rgba(230, 57, 107, 0.35)';
      for (let i = 1; i <= 7; i++) {
        const tx = bowPos.x + Math.cos(aimAngle) * (i * 28);
        const ty = bowPos.y + Math.sin(aimAngle) * (i * 28);
        bCtx.beginPath();
        bCtx.arc(tx, ty, 3, 0, Math.PI * 2);
        bCtx.fill();
      }
      bCtx.restore();
    }

    bCtx.save();
    bCtx.translate(bowPos.x, bowPos.y);
    bCtx.rotate(aimAngle);
    const pullDist = isDragging ? Math.min(48, Math.hypot(pullVec.x, pullVec.y) * 0.55) : 0;

    bCtx.strokeStyle = '#c27d93';
    bCtx.lineWidth = 2;
    bCtx.beginPath();
    bCtx.moveTo(0, -44);
    bCtx.lineTo(-14 - pullDist, 0);
    bCtx.lineTo(0, 44);
    bCtx.stroke();

    bCtx.strokeStyle = '#8d4b32';
    bCtx.lineWidth = 6;
    bCtx.lineCap = 'round';
    bCtx.beginPath();
    bCtx.arc(-8, 0, 46, -Math.PI * 0.44, Math.PI * 0.44);
    bCtx.stroke();

    if (!arrow) {
      bCtx.strokeStyle = '#d97706';
      bCtx.lineWidth = 3;
      bCtx.beginPath();
      bCtx.moveTo(-14 - pullDist, 0);
      bCtx.lineTo(44 - pullDist, 0);
      bCtx.stroke();
      bCtx.fillStyle = '#ff4d6d';
      bCtx.beginPath();
      bCtx.moveTo(52 - pullDist, 0);
      bCtx.lineTo(40 - pullDist, -6);
      bCtx.lineTo(40 - pullDist, 6);
      bCtx.closePath();
      bCtx.fill();
    }
    bCtx.restore();

    if (arrow) {
      arrow.x += arrow.vx;
      arrow.y += arrow.vy;
      const aAng = Math.atan2(arrow.vy, arrow.vx);
      bCtx.save();
      bCtx.translate(arrow.x, arrow.y);
      bCtx.rotate(aAng);
      bCtx.strokeStyle = '#d97706';
      bCtx.lineWidth = 3.5;
      bCtx.beginPath();
      bCtx.moveTo(-28, 0);
      bCtx.lineTo(22, 0);
      bCtx.stroke();
      bCtx.fillStyle = '#ff4d6d';
      bCtx.beginPath();
      bCtx.moveTo(30, 0);
      bCtx.lineTo(18, -6);
      bCtx.lineTo(18, 6);
      bCtx.closePath();
      bCtx.fill();
      bCtx.restore();

      if (Math.hypot(arrow.x - heartPos.x, arrow.y - heartPos.y) < 50) {
        arrow = null;
        hitHeart();
      } else if (arrow.x > bowW + 60 || arrow.y < -60 || arrow.x < -60 || arrow.y > bowH + 60) {
        arrow = null;
      }
    }
  }
  requestAnimationFrame(renderBowLoop);
}
renderBowLoop();

/* ================= STAGE 2: BLOOMING HEART TREE ================= */
let treeDrawn = false;
function drawHeartTree() {
  if (treeDrawn) return;
  treeDrawn = true;
  const canvas = document.getElementById('tree-canvas');
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#6d4c41';
  ctx.lineCap = 'round';
  function branch(x, y, len, angle, w) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    const ex = x + len * Math.sin(angle);
    const ey = y - len * Math.cos(angle);
    ctx.lineWidth = w;
    ctx.lineTo(ex, ey);
    ctx.stroke();
    if (len < 15) return;
    branch(ex, ey, len * 0.74, angle - 0.36, w * 0.7);
    branch(ex, ey, len * 0.74, angle + 0.36, w * 0.7);
  }
  branch(170, 260, 58, 0, 8.5);

  const palette = ['#ff4d6d', '#ff758f', '#ff8fa3', '#ffb3c1', '#ffd166', '#e6396b'];
  const leaves = [];
  for (let i = 0; i < 175; i++) {
    const t = Math.random() * Math.PI * 2;
    const r = Math.sqrt(Math.random()) * 6.8;
    const hx = 16 * Math.pow(Math.sin(t), 3);
    const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    leaves.push({
      x: 170 + hx * r,
      y: 112 + hy * r,
      s: 4.8 + Math.random() * 5.8,
      c: palette[Math.floor(Math.random() * palette.length)],
      rot: (Math.random() - 0.5) * 0.8
    });
  }

  let idx = 0;
  function bloomStep() {
    for (let k = 0; k < 5 && idx < leaves.length; k++, idx++) {
      const l = leaves[idx];
      ctx.save();
      ctx.translate(l.x, l.y);
      ctx.rotate(l.rot);
      ctx.fillStyle = l.c;
      ctx.beginPath();
      ctx.moveTo(0, l.s * 0.3);
      ctx.bezierCurveTo(-l.s, -l.s * 0.5, -l.s * 0.5, -l.s * 1.2, 0, -l.s * 0.4);
      ctx.bezierCurveTo(l.s * 0.5, -l.s * 1.2, l.s, -l.s * 0.5, 0, l.s * 0.3);
      ctx.fill();
      ctx.restore();
    }
    if (idx < leaves.length) requestAnimationFrame(bloomStep);
  }
  bloomStep();
}

/* ================= STAGE 3: CAKE LIGHTING ================= */
let cakeState = 0;
function startCakeAnimation() {
  if (cakeState > 0) return;
  setTimeout(() => document.getElementById('tier1').classList.add('in'), 350);
  setTimeout(() => document.getElementById('tier2').classList.add('in'), 850);
  setTimeout(() => document.getElementById('tier3').classList.add('in'), 1350);
  setTimeout(() => {
    document.getElementById('candleStick').classList.add('in');
    document.getElementById('cakeHeading').textContent = 'Happy Birthday, Sakshi!';
    document.getElementById('cakePrompt').textContent = 'Tap the cake to light the candle 🕯️';
    cakeState = 1;
  }, 1900);
}

function interactCake() {
  if (cakeState === 1) {
    document.getElementById('candleFlame').classList.add('lit');
    document.getElementById('cakePrompt').textContent = 'Make a wish 🕯️ & tap to blow it out';
    cakeState = 2;
  } else if (cakeState === 2) {
    document.getElementById('candleFlame').classList.remove('lit');
    document.getElementById('cakePrompt').textContent = 'May every wish come true, Sakshi! 🎉';
    spawnConfetti(window.innerWidth / 2, window.innerHeight * 0.45, 55);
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
  spawnConfetti(rect.left + rect.width / 2, rect.top + rect.height / 2, 22);

  document.getElementById('rbox-' + idx).classList.add('show');
  poppedTotal++;

  if (poppedTotal === 5) {
    setTimeout(() => {
      document.getElementById('thousandMore').style.display = 'block';
      document.getElementById('balloonsNextBtn').classList.remove('btn-hidden');
    }, 420);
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
