// ===== Day / Night Theme Toggle =====
const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');
const themeLabel = document.getElementById('themeLabel');
const html = document.documentElement;

const saved = localStorage.getItem('kf_orbit_theme') || 'night';
applyTheme(saved);

themeToggle.addEventListener('click', () => {
  const next = html.getAttribute('data-theme') === 'snow' ? 'night' : 'snow';
  applyTheme(next);
  localStorage.setItem('kf_orbit_theme', next);
});

function applyTheme(t) {
  html.setAttribute('data-theme', t);
  themeIcon.textContent = t === 'night' ? '☀' : '☾';
  themeLabel.textContent = t === 'night' ? 'Day' : 'Night';
}

// ===== SCROLL-DRIVEN MOUNTAIN ORBIT (3D Camera Pan around Peak) =====
const mtnScene = document.getElementById('mtnScene');
const hudFill = document.getElementById('hudFill');
const hudAlt = document.getElementById('hudAlt');
const hudSection = document.getElementById('hudSection');
const orbitMarker = document.getElementById('orbitMarker');

let mouseX = 0, mouseY = 0;
window.addEventListener('mousemove', (e) => {
  mouseX = (e.clientX / window.innerWidth - 0.5) * 14;
  mouseY = (e.clientY / window.innerHeight - 0.5) * 10;
});

function updateOrbit() {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? Math.min(Math.max(window.scrollY / maxScroll, 0), 1) : 0;

  // Orbit angle goes 0 -> 360 degrees as user scrolls down
  const deg = Math.round(progress * 360);
  const rad = progress * Math.PI * 2;

  // Move camera smoothly around the mountain (rotateY, slight pitch & lateral pan)
  const rotY = Math.sin(rad) * 26 + mouseX;
  const rotX = 6 + Math.cos(rad) * 8 - mouseY * 0.5;
  const shiftX = Math.sin(rad) * 85;
  const shiftY = Math.cos(rad) * 20;
  const scale = 1 + Math.sin(progress * Math.PI) * 0.14;

  if (mtnScene) {
    mtnScene.style.transform = `translate3d(${shiftX}px, ${shiftY}px, 0) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(${scale})`;
  }

  // Update orbit HUD & marker dot
  if (hudFill) hudFill.style.height = `${progress * 100}%`;
  if (hudAlt) hudAlt.textContent = `${deg}°`;
  if (orbitMarker) {
    const mx = 50 + Math.cos(rad) * 50;
    const my = 50 + Math.sin(rad) * 50;
    orbitMarker.style.left = `${mx}%`;
    orbitMarker.style.top = `${my}%`;
  }

  requestAnimationFrame(updateOrbit);
}
requestAnimationFrame(updateOrbit);

// ===== Active Section Observer =====
const stops = document.querySelectorAll('.stop');
const navLinks = document.querySelectorAll('.nav-links a');

const obs = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      stops.forEach(s => s.classList.remove('in-view'));
      entry.target.classList.add('in-view');

      const label = entry.target.dataset.label;
      if (label && hudSection) hudSection.textContent = label;

      const id = entry.target.id;
      navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${id}`));
    }
  });
}, { threshold: 0.45 });

stops.forEach(s => obs.observe(s));

// ===== Falling Snow Canvas =====
const canvas = document.getElementById('snowCanvas');
const ctx = canvas.getContext('2d');
let w, h, flakes = [];

function resize() {
  w = canvas.width = window.innerWidth;
  h = canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

for (let i = 0; i < 48; i++) {
  flakes.push({
    x: Math.random() * w,
    y: Math.random() * h,
    r: Math.random() * 2 + 0.8,
    vy: Math.random() * 0.5 + 0.25,
    vx: Math.random() * 0.4 - 0.2,
    a: Math.random() * 0.5 + 0.25
  });
}

function drawSnow() {
  ctx.clearRect(0, 0, w, h);
  const isNight = html.getAttribute('data-theme') === 'night';
  const rgb = isNight ? '220,238,255' : '255,255,255';
  flakes.forEach(f => {
    f.y += f.vy;
    f.x += f.vx + Math.sin(f.y * 0.01) * 0.12;
    if (f.y > h) { f.y = -4; f.x = Math.random() * w; }
    if (f.x > w) f.x = 0;
    if (f.x < 0) f.x = w;
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${rgb},${f.a})`;
    ctx.fill();
  });
  requestAnimationFrame(drawSnow);
}
drawSnow();