const cursor = document.getElementById('cursor');
document.addEventListener('mousemove', e => {
  cursor.style.left = e.clientX + 'px';
  cursor.style.top  = e.clientY + 'px';
});

const bgC   = document.getElementById('bgCanvas');
const bgCtx = bgC.getContext('2d');
let bW, bH;
const stars  = [];
const floats = [];

function resizeBg() {
  bW = bgC.width  = window.innerWidth;
  bH = bgC.height = window.innerHeight;
}
resizeBg();
window.addEventListener('resize', resizeBg);

for (let i = 0; i < 160; i++) {
  stars.push({
    x: Math.random(), y: Math.random(),
    r: Math.random() * 1.4 + 0.3,
    a: Math.random(),
    speed: 0.002 + Math.random() * 0.004,
    phase: Math.random() * Math.PI * 2
  });
}

for (let i = 0; i < 22; i++) {
  floats.push({
    x: Math.random(), y: Math.random(),
    r: Math.random() * 2.5 + 1,
    vx: (Math.random() - 0.5) * 0.0003,
    vy: -(Math.random() * 0.0003 + 0.0001),
    a: Math.random() * 0.5 + 0.1,
    hue: 330 + Math.random() * 30
  });
}

function drawBg(t) {
  bgCtx.clearRect(0, 0, bW, bH);
  for (const s of stars) {
    const alpha = s.a * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
    bgCtx.beginPath();
    bgCtx.arc(s.x * bW, s.y * bH, s.r, 0, Math.PI * 2);
    bgCtx.fillStyle = `rgba(255,200,215,${alpha})`;
    bgCtx.fill();
  }
  for (const f of floats) {
    f.x += f.vx; f.y += f.vy;
    if (f.y < -0.05) { f.y = 1.05; f.x = Math.random(); }
    const grd = bgCtx.createRadialGradient(f.x*bW, f.y*bH, 0, f.x*bW, f.y*bH, f.r * 18);
    grd.addColorStop(0, `hsla(${f.hue},80%,60%,${f.a * 0.7})`);
    grd.addColorStop(1, 'transparent');
    bgCtx.beginPath();
    bgCtx.arc(f.x*bW, f.y*bH, f.r * 18, 0, Math.PI * 2);
    bgCtx.fillStyle = grd;
    bgCtx.fill();
  }
}

const hCanvas = document.getElementById('heartCanvas');
const hCtx    = hCanvas.getContext('2d');
const HEART_SIZE = Math.min(window.innerWidth, window.innerHeight) * 0.38;
hCanvas.width  = HEART_SIZE * 2.2;
hCanvas.height = HEART_SIZE * 2.0;
const HCX = hCanvas.width  / 2;
const HCY = hCanvas.height / 2 + HEART_SIZE * 0.06;
const HS  = HEART_SIZE / 17;

function heartPt(t) {
  const x =  16 * Math.pow(Math.sin(t), 3);
  const y = -(13*Math.cos(t) - 5*Math.cos(2*t) - 2*Math.cos(3*t) - Math.cos(4*t));
  return [HCX + x*HS, HCY + y*HS];
}

function heartPath(ctx, scale = 1) {
  ctx.beginPath();
  for (let i = 0; i <= 300; i++) {
    const t = (i / 300) * Math.PI * 2;
    const [x, y] = heartPt(t);
    const px = HCX + (x - HCX) * scale;
    const py = HCY + (y - HCY) * scale;
    i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
  }
  ctx.closePath();
}

const NPART = 120;
const hParticles = [];
for (let i = 0; i < NPART; i++) {
  hParticles.push({
    t: (i / NPART) * Math.PI * 2,
    speed: (0.004 + Math.random() * 0.006) * (Math.random() < 0.5 ? 1 : -1),
    r: Math.random() * 2.2 + 1,
    phase: Math.random() * Math.PI * 2,
    hue: 340 + Math.random() * 25,
    lit: 50 + Math.random() * 25,
  });
}

const sparkles = [];
for (let i = 0; i < 35; i++) {
  const ang = Math.random() * Math.PI * 2;
  const rad = Math.random() * 0.85;
  const hp  = heartPt(ang);
  sparkles.push({
    x: HCX + (hp[0] - HCX) * rad,
    y: HCY + (hp[1] - HCY) * rad,
    r: Math.random() * 1.8 + 0.5,
    phase: Math.random() * Math.PI * 2,
    speed: 0.02 + Math.random() * 0.03,
    hue: 330 + Math.random() * 30
  });
}

function drawHeart(t) {
  hCtx.clearRect(0, 0, hCanvas.width, hCanvas.height);
  const beat = heartbeatScale(t);

  for (let layer = 4; layer >= 1; layer--) {
    heartPath(hCtx, beat);
    hCtx.shadowBlur  = layer * 14 * beat;
    hCtx.shadowColor = `rgba(220,40,80,${0.12 * layer})`;
    hCtx.strokeStyle = `rgba(220,40,80,${0.08 * layer})`;
    hCtx.lineWidth   = layer * 5 * beat;
    hCtx.stroke();
  }

  heartPath(hCtx, beat);
  const grad = hCtx.createRadialGradient(HCX, HCY - HS*2, HS*2, HCX, HCY, HS*14*beat);
  grad.addColorStop(0,   'rgba(255,100,140,0.22)');
  grad.addColorStop(0.5, 'rgba(200,30,70,0.18)');
  grad.addColorStop(1,   'rgba(120,0,30,0.08)');
  hCtx.fillStyle = grad;
  hCtx.fill();

  heartPath(hCtx, beat);
  const stroke = hCtx.createLinearGradient(HCX - HS*16, HCY - HS*14, HCX + HS*16, HCY + HS*8);
  stroke.addColorStop(0,   '#ff6b95');
  stroke.addColorStop(0.3, '#e8405a');
  stroke.addColorStop(0.7, '#c0203a');
  stroke.addColorStop(1,   '#ff8faa');
  hCtx.strokeStyle = stroke;
  hCtx.lineWidth   = 2.5 * beat;
  hCtx.shadowBlur  = 20 * beat;
  hCtx.shadowColor = 'rgba(255,80,120,0.8)';
  hCtx.stroke();

  for (const p of hParticles) {
    p.t += p.speed * 0.016;
    const [px, py] = heartPt(p.t);
    const bpx   = HCX + (px - HCX) * beat;
    const bpy   = HCY + (py - HCY) * beat;
    const alpha = 0.6 + 0.4 * Math.sin(t * 0.003 * p.speed * 60 + p.phase);
    const size  = p.r * (0.8 + 0.4 * Math.sin(t * 0.002 + p.phase));
    hCtx.beginPath();
    hCtx.arc(bpx, bpy, size, 0, Math.PI * 2);
    hCtx.shadowBlur  = 10;
    hCtx.shadowColor = `hsl(${p.hue},90%,${p.lit}%)`;
    hCtx.fillStyle   = `hsla(${p.hue},90%,${p.lit}%,${alpha})`;
    hCtx.fill();
  }

  for (const s of sparkles) {
    const alpha = 0.3 + 0.7 * Math.abs(Math.sin(t * s.speed + s.phase));
    const size  = s.r * beat * (0.7 + 0.5 * alpha);
    hCtx.beginPath();
    hCtx.arc(HCX + (s.x - HCX) * beat, HCY + (s.y - HCY) * beat, size, 0, Math.PI * 2);
    hCtx.shadowBlur  = 8;
    hCtx.shadowColor = `hsl(${s.hue},80%,70%)`;
    hCtx.fillStyle   = `hsla(${s.hue},80%,70%,${alpha * 0.6})`;
    hCtx.fill();
  }
}

const HB_PERIOD = 1300;
function ease(t) { return t < .5 ? 2*t*t : -1+(4-2*t)*t; }
function heartbeatScale(ms) {
  const p = (ms % HB_PERIOD) / HB_PERIOD;
  if      (p < 0.10) return 1     + 0.055 * ease(p / 0.10);
  else if (p < 0.20) return 1.055 - 0.065 * ease((p - 0.10) / 0.10);
  else if (p < 0.30) return 0.99  + 0.05  * ease((p - 0.20) / 0.10);
  else if (p < 0.40) return 1.04  - 0.04  * ease((p - 0.30) / 0.10);
  return 1.0;
}

function spawnPetal() {
  const el   = document.createElement('div');
  el.className = 'petal';
  const size = 5 + Math.random() * 9;
  const dur  = 7 + Math.random() * 8;
  const hue  = 330 + Math.random() * 30;
  const lit  = 55  + Math.random() * 20;
  el.style.cssText = `
    left:${Math.random()*100}vw; top:-20px;
    width:${size}px; height:${size * 0.7}px;
    background:hsla(${hue},80%,${lit}%,0.7);
    animation-duration:${dur}s;
    animation-delay:${Math.random()*6}s;
    transform:rotate(${Math.random()*360}deg);
  `;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), (dur + 7) * 1000);
}
for (let i = 0; i < 30; i++) spawnPetal();
setInterval(spawnPetal, 1400);

document.addEventListener('click', e => {
  for (let i = 0; i < 8; i++) {
    const h = document.createElement('div');
    h.textContent = '❤';
    h.style.cssText = `
      position:fixed;
      left:${e.clientX}px; top:${e.clientY}px;
      font-size:${12 + Math.random()*18}px;
      color:hsl(${340 + Math.random()*20},80%,${55 + Math.random()*20}%);
      pointer-events:none; z-index:9999;
      transition: transform 1s ease, opacity 1s ease;
      text-shadow: 0 0 8px rgba(255,80,120,0.8);
    `;
    document.body.appendChild(h);
    requestAnimationFrame(() => {
      const angle = (Math.random() - 0.5) * 180 * (Math.PI / 180);
      const dist  = 60 + Math.random() * 80;
      h.style.transform = `translate(${Math.sin(angle)*dist}px,${-Math.cos(angle)*dist - 30}px) scale(0)`;
      h.style.opacity = '0';
    });
    setTimeout(() => h.remove(), 1100);
  }
});

function loop(ts) {
  drawBg(ts);
  drawHeart(ts);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);