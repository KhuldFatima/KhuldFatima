// ===== Day / Night Alpine Theme Toggle =====
const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');
const themeLabel = document.getElementById('themeLabel');
const html = document.documentElement;

const savedTheme = localStorage.getItem('kf_mountain_theme') || 'snow';
applyTheme(savedTheme);

themeToggle.addEventListener('click', () => {
  const next = html.getAttribute('data-theme') === 'snow' ? 'night' : 'snow';
  applyTheme(next);
  localStorage.setItem('kf_mountain_theme', next);
});

function applyTheme(theme) {
  html.setAttribute('data-theme', theme);
  if (theme === 'night') {
    themeIcon.textContent = '☀';
    themeLabel.textContent = 'Day';
  } else {
    themeIcon.textContent = '☾';
    themeLabel.textContent = 'Night';
  }
}

// ===== Mobile Menu =====
const nav = document.getElementById('nav');
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');

navToggle.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', open);
});

navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    navToggle.setAttribute('aria-expanded', false);
  });
});

// ===== Subtle Mountain Parallax & Nav Shadow =====
const layerFar = document.querySelector('.layer-far');
const layerMid = document.querySelector('.layer-mid');
const layerNear = document.querySelector('.layer-near');

window.addEventListener('scroll', () => {
  const y = window.scrollY;
  nav.classList.toggle('scrolled', y > 24);
  if (y < window.innerHeight) {
    if (layerFar) layerFar.style.transform = `translateY(${y * 0.14}px)`;
    if (layerMid) layerMid.style.transform = `translateY(${y * 0.08}px)`;
    if (layerNear) layerNear.style.transform = `translateY(${y * 0.03}px)`;
  }
}, { passive: true });

// ===== Scroll Reveal & Active Nav Link =====
const revealEls = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
revealEls.forEach(el => revealObserver.observe(el));

const sections = document.querySelectorAll('main section[id]');
const navAnchors = document.querySelectorAll('.nav-links a');
const navObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.id;
      navAnchors.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${id}`));
    }
  });
}, { rootMargin: '-35% 0px -55% 0px' });
sections.forEach(s => navObserver.observe(s));

// ===== Gentle Falling Snowflakes =====
const canvas = document.getElementById('snowCanvas');
const ctx = canvas.getContext('2d');
let width, height, flakes = [];

function resize() {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

const FLAKE_COUNT = 42;
for (let i = 0; i < FLAKE_COUNT; i++) {
  flakes.push({
    x: Math.random() * width,
    y: Math.random() * height,
    r: Math.random() * 2.2 + 0.8,
    speedY: Math.random() * 0.45 + 0.2,
    drift: Math.random() * 0.35 - 0.175,
    alpha: Math.random() * 0.5 + 0.25
  });
}

function drawSnow() {
  ctx.clearRect(0, 0, width, height);
  const isNight = html.getAttribute('data-theme') === 'night';
  const baseColor = isNight ? '220, 238, 255' : '255, 255, 255';

  flakes.forEach(f => {
    f.y += f.speedY;
    f.x += f.drift + Math.sin(f.y * 0.01) * 0.15;

    if (f.y > height + 6) { f.y = -6; f.x = Math.random() * width; }
    if (f.x > width + 6) f.x = -6;
    if (f.x < -6) f.x = width + 6;

    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${baseColor}, ${f.alpha})`;
    ctx.fill();
  });

  requestAnimationFrame(drawSnow);
}
drawSnow();