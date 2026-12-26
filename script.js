const $ = s => document.querySelector(s);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Short intro counter, skipped for reduced motion.
if (!calm) {
  const root = document.documentElement, out = $('#loader span');
  root.classList.add('js-loading');
  let n = 0;
  const timer = setInterval(() => {
    n = Math.min(100, n + 9);
    out.textContent = n + '%';
    if (n === 100) { clearInterval(timer); root.classList.remove('js-loading'); }
  }, 60);
}

const menu = $('#menu'), nav = $('#nav');
const setMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', String(open)); };
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });

document.querySelectorAll('.filters button').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('.filters button').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
  const f = button.dataset.f;
  document.querySelectorAll('.card').forEach(c => { c.hidden = f !== 'all' && !c.dataset.cat.split(' ').includes(f); });
}));

// Replace the built-in repo list with the live one from GitHub. If that fails, the built-in list stays.
fetch('https://api.github.com/users/shauryaaamulik/repos?per_page=100&sort=pushed')
  .then(r => r.ok ? r.json() : Promise.reject(r.status))
  .then(repos => {
    if (!repos.length) return;
    const list = $('#repos');
    const known = new Map([...list.querySelectorAll('a')].map(a => [a.querySelector('b').textContent, a.querySelector('span').textContent]));
    const el = (tag, text) => { const node = document.createElement(tag); node.textContent = text; return node; };
    const items = repos.map(repo => {
      const li = el('li', ''), a = el('a', '');
      a.href = repo.html_url; a.target = '_blank'; a.rel = 'noopener';
      const about = repo.description || known.get(repo.name) || (repo.fork ? 'Fork' : '');
      a.append(el('b', repo.name), el('span', about), el('em', repo.language || ''), el('i', '↗'));
      li.append(a); return li;
    });
    items.slice(8).forEach(li => { li.hidden = true; });
    list.replaceChildren(...items);
    $('#repo-note').textContent = repos.length + ' public repositories, most recently updated first.';
    if (items.length > 8) {
      const more = el('button', 'Show all ' + items.length);
      more.className = 'btn';
      more.addEventListener('click', () => { items.forEach(li => { li.hidden = false; }); more.remove(); });
      list.after(more);
    }
  })
  .catch(() => {});

// Rotating wireframe torus knot.
const canvas = $('#knot'), ctx = canvas.getContext('2d');
function draw(time) {
  const w = canvas.clientWidth, h = canvas.clientHeight, d = Math.min(devicePixelRatio || 1, 2);
  if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) { canvas.width = w * d; canvas.height = h * d; }
  ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, w, h);
  const turn = time * .00025, scale = Math.min(w / 6, h / 5);
  const point = (t, v) => {
    const r = 1.6 + .5 * Math.cos(3 * t), tube = .42;
    const x = (r + tube * Math.cos(v)) * Math.cos(2 * t), y = (r + tube * Math.cos(v)) * Math.sin(2 * t), z = .5 * Math.sin(3 * t) + tube * Math.sin(v);
    const x2 = x * Math.cos(turn) + z * Math.sin(turn), z2 = z * Math.cos(turn) - x * Math.sin(turn);
    const y2 = y * .86 - z2 * .5, p = 7 / (7 + y * .5 + z2 * .86);
    return [w / 2 + x2 * scale * p, h / 2 + y2 * scale * p];
  };
  const line = (n, f) => { ctx.beginPath(); for (let i = 0; i <= n; i++) ctx.lineTo(...f(i / n * Math.PI * 2)); ctx.stroke(); };
  ctx.lineWidth = .8; ctx.strokeStyle = '#0b4fd1';
  for (let j = 0; j < 9; j++) line(220, t => point(t, j / 9 * Math.PI * 2));
  for (let i = 0; i < 90; i++) line(12, v => point(i / 90 * Math.PI * 2, v));
}
if (calm) { draw(0); addEventListener('resize', () => draw(0)); }
else {
  let visible = true;
  new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(canvas);
  (function loop(t) { if (visible) draw(t); requestAnimationFrame(loop); })(0);
}
