const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#main-nav');
menuButton.addEventListener('click', () => {
  const open = navigation.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
});
navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  navigation.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
}));

// Project a parametric torus knot onto the canvas.
const canvas = document.querySelector('#orb');
const context = canvas.getContext('2d');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let width = 0, height = 0, frame = 0, visible = true;
function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  width = rect.width; height = rect.height;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  draw(0);
}
function point(t, v, angle) {
  const r = 1.55 + .48 * Math.cos(3 * t);
  const x = r * Math.cos(2 * t), y = r * Math.sin(2 * t), z = .48 * Math.sin(3 * t);
  const dt = .001;
  const rr = 1.55 + .48 * Math.cos(3 * (t + dt));
  const tx = rr * Math.cos(2 * (t + dt)) - x;
  const ty = rr * Math.sin(2 * (t + dt)) - y;
  const len = Math.hypot(tx, ty) || 1;
  const nx = -ty / len, ny = tx / len;
  const radius = .34;
  let px = x + radius * Math.cos(v) * nx;
  let py = y + radius * Math.cos(v) * ny;
  let pz = z + radius * Math.sin(v);
  const a = px * Math.cos(angle) + pz * Math.sin(angle);
  pz = -px * Math.sin(angle) + pz * Math.cos(angle);
  px = a;
  const tilt = .47;
  const b = py * Math.cos(tilt) - pz * Math.sin(tilt);
  pz = py * Math.sin(tilt) + pz * Math.cos(tilt);
  const scale = Math.min(width, height) / 5.7;
  const perspective = 5.8 / (5.8 + pz);
  return [width / 2 + px * scale * perspective, height / 2 + b * scale * perspective, pz];
}
function draw(time) {
  if (!width || !height) return;
  context.clearRect(0, 0, width, height);
  const angle = .18 + Math.sin(time * .00022) * .28;
  const segments = [];
  const count = 260, rings = 12;
  function segment(a, b) { segments.push([a, b, (a[2] + b[2]) / 2]); }
  for (let i = 0; i < count; i++) {
    const t = i / count * Math.PI * 2, next = (i + 1) / count * Math.PI * 2;
    for (let j = 0; j < rings; j++) {
      const v = j / rings * Math.PI * 2;
      const p = point(t, v, angle);
      segment(p, point(next, v, angle));
      if (i % 3 === 0) segment(p, point(t, (j + 1) / rings * Math.PI * 2, angle));
    }
  }
  segments.sort((a, b) => b[2] - a[2]);
  context.lineWidth = .85;
  for (const [a, b, depth] of segments) {
    const light = Math.max(0, Math.min(1, .58 - depth * .19));
    context.strokeStyle = 'rgba(' + Math.round(85 + light * 100) + ',' + Math.round(140 + light * 90) + ',255,' + (.28 + light * .68) + ')';
    context.beginPath(); context.moveTo(a[0], a[1]); context.lineTo(b[0], b[1]); context.stroke();
  }
}
let last = 0;
function animate(time) {
  if (visible && !reducedMotion.matches && time - last > 32) { draw(time); last = time; }
  frame = requestAnimationFrame(animate);
}
new ResizeObserver(resizeCanvas).observe(canvas);
new IntersectionObserver(entries => { visible = entries[0].isIntersecting; }).observe(canvas);
resizeCanvas();
frame = requestAnimationFrame(animate);
