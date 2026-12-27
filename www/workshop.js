(() => {
let W; // всё состояние мастерской
const KEY = 'dvor7-world', CFG = 'dvor7-ws';
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

function tex(base, kind, rx = 1, ry = 1) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 64, 64);
  for (let i = 0; i < 260; i++) { g.fillStyle = i % 2 ? '#0001' : '#fff2'; g.fillRect(Math.random() * 64, Math.random() * 64, 2, kind === 'grass' ? 5 : 2); }
  g.strokeStyle = '#0006'; g.lineWidth = 2;
  if (kind === 'brick') for (let r = 0; r < 4; r++) for (let x = (r % 2) * 16; x < 80; x += 32) g.strokeRect(x - 32, r * 16, 32, 16), g.strokeRect(x, r * 16, 32, 16);
  if (kind === 'wood') for (let x = 0; x <= 64; x += 16) g.strokeRect(x, -2, 16, 70);
  if (kind === 'tile') for (let x = 0; x < 64; x += 32) for (let y = 0; y < 64; y += 32) g.strokeRect(x, y, 32, 32);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t;
}
let M;
function materials() {
  const m = (c, k) => new THREE.MeshLambertMaterial({ map: tex(c, k) });
  return M = { brick: m('#b5654a', 'brick'), stone: m('#a9a498', 'brick'), plaster: m('#e3c48f'), wood: m('#9a6b3c', 'wood'),
    tile: m('#d8d8d0', 'tile'), roof: m('#9c4a32', 'brick'), blue: m('#4f7396'), dark: m('#33383d'), cloth: m('#b8433a'), white: m('#f0ece0'),
    glass: new THREE.MeshLambertMaterial({ color: 0x8fd0ee, transparent: true, opacity: .55 }) };
}
const B = (g, mat, w, h, d, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M[mat]); o.position.set(x, y + h / 2, z); g.add(o); return o; };
const group = (...f) => { const g = new THREE.Group(); f.forEach(fn => fn(g)); return g; };
const windowPart = (g, x, y, z) => { B(g, 'white', 1.1, 1.1, .18, x, y, z); B(g, 'glass', .9, .9, .22, x, y + .1, z); B(g, 'white', .08, .9, .26, x, y + .1, z); };
const doorPart = (g, x, z) => { B(g, 'wood', 1, 2.2, .2, x, 0, z); B(g, 'dark', .1, .1, .28, x + .3, 1.1, z); };
const wall = m => g => B(g, m, 2, 3, .25);
const winWall = (g, m) => { B(g, m, 2, 1, .25); B(g, m, 2, .9, .25, 0, 2.1); B(g, m, .45, 1.1, .25, -.775, 1); B(g, m, .45, 1.1, .25, .775, 1); windowPart(g, 0, 1, 0); };
const doorWall = (g, m) => { B(g, m, .5, 3, .25, -.75); B(g, m, .5, 3, .25, .75); B(g, m, 1, .8, .25, 0, 2.2); doorPart(g, 0, 0); };
const gable = (g, w, d, y) => { for (let i = 0; i < 6; i++) B(g, 'roof', w + .6, .35, d + .6 - i * d / 6, 0, y + i * .35); };
function house(m, floors, size) {
  return () => group(g => {
    const h = size / 2;
    B(g, 'wood', size, .08, size);
    for (let f = 0; f < floors; f++) for (let side = 0; side < 4; side++) {
      const s = new THREE.Group(); s.rotation.y = side * Math.PI / 2; s.position.y = f * 3; g.add(s);
      for (let i = 0; i < size / 2; i++) {
        const seg = new THREE.Group(); seg.position.set(-h + 1 + i * 2, 0, h); s.add(seg);
        if (!f && !side && i === 1) doorWall(seg, m); else winWall(seg, m);
      }
    }
    gable(g, size, size, floors * 3);
  });
}
const one = fn => () => group(fn);
const CATALOG = [
  ['Здания', 'Домик', '#e3c48f', house('plaster', 1, 6)],
  ['Здания', 'Кирпичный дом', '#b5654a', house('brick', 2, 6)],
  ['Здания', 'Каменный дом', '#a9a498', house('stone', 2, 8)],
  ...[['brick', 'Кирпич', '#b5654a'], ['stone', 'Камень', '#a9a498'], ['plaster', 'Штукатурка', '#e3c48f'], ['wood', 'Дерево', '#9a6b3c'], ['blue', 'Синяя', '#4f7396']]
    .map(([m, n, c]) => ['Стены', n, c, one(wall(m))]),
  ['Двери и окна', 'Стена с окном', '#8fd0ee', one(g => winWall(g, 'brick'))],
  ['Двери и окна', 'Стена с дверью', '#9a6b3c', one(g => doorWall(g, 'plaster'))],
  ['Двери и окна', 'Дверь', '#7a5030', one(g => doorPart(g, 0, 0))],
  ['Двери и окна', 'Окно', '#cfeeff', one(g => windowPart(g, 0, 0, 0))],
  ['Интерьер', 'Деревянный пол', '#9a6b3c', one(g => B(g, 'wood', 2, .1, 2))],
  ['Интерьер', 'Стол', '#8a5a2b', one(g => { B(g, 'wood', 1.4, .1, .8, 0, .75); for (const x of [-.6, .6]) for (const z of [-.3, .3]) B(g, 'wood', .1, .75, .1, x, 0, z); })],
  ['Интерьер', 'Стул', '#7a5030', one(g => { B(g, 'wood', .5, .08, .5, 0, .45); B(g, 'wood', .5, .6, .08, 0, .5, -.21); for (const x of [-.2, .2]) for (const z of [-.2, .2]) B(g, 'wood', .07, .45, .07, x, 0, z); })],
  ['Интерьер', 'Кровать', '#b8433a', one(g => { B(g, 'wood', 1.2, .35, 2.1); B(g, 'cloth', 1.1, .2, 1.6, 0, .35, .2); B(g, 'white', .9, .18, .4, 0, .35, -.75); })],
  ['Интерьер', 'Шкаф', '#5a3a1f', one(g => { B(g, 'wood', 1.2, 2.2, .6); B(g, 'dark', .04, 2, .02, 0, .1, .31); })],
  ['Строительные блоки', 'Коробка', '#a87438', one(g => B(g, 'wood', 1, 1, 1))],
  ['Строительные блоки', 'Куб кирпич', '#b5654a', one(g => B(g, 'brick', 2, 2, 2))],
  ['Строительные блоки', 'Куб камень', '#a9a498', one(g => B(g, 'stone', 2, 2, 2))],
  ['Строительные блоки', 'Плитка', '#d8d8d0', one(g => B(g, 'tile', 2, .1, 2))],
  ['Строительные блоки', 'Каменный пол', '#8d897f', one(g => B(g, 'stone', 2, .1, 2))],
  ['Строительные блоки', 'Крыша', '#9c4a32', one(g => gable(g, 2, 2, 0))],
];

const CSS = `#ws{position:fixed;inset:0;z-index:1000;background:#8fc4ea;touch-action:none;user-select:none;-webkit-user-select:none;font:600 13px system-ui,sans-serif;color:#fff}
#ws button{font:inherit;color:#fff;background:#1c2126cc;border:1px solid #fff5;border-radius:8px;min-width:46px;height:42px;padding:0 10px;touch-action:pan-x}
#ws button.on{background:#ffb000;color:#000}
#ws .top{position:absolute;top:calc(8px + env(safe-area-inset-top));left:calc(8px + env(safe-area-inset-left));right:calc(8px + env(safe-area-inset-right));display:flex;gap:6px;pointer-events:none}
#ws .top button{pointer-events:auto}#ws .gear{margin-left:auto;font-size:22px}
#ws .bottom{position:absolute;left:0;right:0;bottom:0;background:#1c2126d9;padding:4px 8px calc(4px + env(safe-area-inset-bottom))}
#ws .row{display:flex;gap:6px;overflow-x:auto;padding:3px 0;touch-action:pan-x}#ws .row button{flex:none;height:34px}
#ws .items button{height:var(--s,58px);width:calc(var(--s,58px) * 1.5);font-size:11px;white-space:normal;border-bottom:8px solid}
#ws .panel{position:absolute;right:8px;top:58px;background:#1c2126f2;padding:10px;border-radius:10px;display:grid;gap:6px}
#ws [hidden]{display:none}
#ws .pad{position:absolute;left:calc(20px + env(safe-area-inset-left));bottom:140px;width:100px;height:100px;border-radius:50%;border:2px solid #fff9;background:#0003}
#ws .pad i{position:absolute;left:30px;top:30px;width:40px;height:40px;border-radius:50%;background:#fffc;pointer-events:none}
#ws .fly{position:absolute;right:calc(10px + env(safe-area-inset-right));bottom:140px;display:grid;gap:8px}`;

function open() {
  const el = document.createElement('div'); el.id = 'ws';
  el.innerHTML = `<style>${CSS}</style><div class="top"><button data-a="exit">✕ Выход</button><button data-a="rot">⟳ Повернуть</button><button data-a="del">Удалять</button><button data-a="undo">Отменить</button><button class="gear" data-a="gear">⚙</button></div>
  <div class="panel" hidden><button data-a="tabs">По разделам</button><button data-a="all">Всё в одном списке</button><button data-a="size">Крупные / мелкие значки</button><button data-a="clear">Очистить мир</button></div>
  <div class="pad"><i></i></div><div class="fly"><button data-h="1">▲</button><button data-h="-1">▼</button></div>
  <div class="bottom"><div class="row tabs"></div><div class="row items"></div></div>`;
  document.body.append(el);
  const R = new THREE.WebGLRenderer({ antialias: true }); R.setPixelRatio(Math.min(devicePixelRatio, 1.5)); el.prepend(R.domElement);
  const S = new THREE.Scene(); S.background = new THREE.Color(0x8fc4ea); S.fog = new THREE.Fog(0x8fc4ea, 50, 160);
  const C = new THREE.PerspectiveCamera(70, 1, .1, 300); C.rotation.order = 'YXZ'; C.position.set(0, 3, 14);
  const sun = new THREE.DirectionalLight(0xffffff, .7); sun.position.set(5, 10, 7); S.add(sun, new THREE.HemisphereLight(0xffffff, 0x446633, .7));
  materials();
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshLambertMaterial({ map: tex('#5a9a3c', 'grass', 100, 100) }));
  ground.rotation.x = -Math.PI / 2; S.add(ground);
  const cfg = load(CFG, { view: 'tabs', big: true });
  const placed = [], history = [];
  W = { el, R, on: true };
  let item = 0, rot = 0, del = false, cat = CATALOG[0][0], yaw = 0, pitch = -.12, fly = 0, stick = null, look = null;
  const move = { x: 0, y: 0 }, keys = {};
  const persist = () => save(KEY, placed.map(o => o.userData.d));
  function add(d) {
    const e = CATALOG.find(c => c[1] === d[0]); if (!e) return;
    const o = e[3](); o.position.set(d[1], d[2], d[3]); o.rotation.y = d[4] * Math.PI / 2; o.userData.d = d; S.add(o); placed.push(o); return o;
  }
  load(KEY, []).forEach(add);
  const remove = o => { S.remove(o); placed.splice(placed.indexOf(o), 1); o.traverse(m => m.geometry && m.geometry.dispose()); };

  const $ = q => el.querySelector(q);
  function palette() {
    el.style.setProperty('--s', cfg.big ? '58px' : '42px');
    $('.tabs').hidden = cfg.view !== 'tabs';
    $('.tabs').innerHTML = [...new Set(CATALOG.map(c => c[0]))].map(c => `<button data-c="${c}" class="${c === cat ? 'on' : ''}">${c}</button>`).join('');
    $('.items').innerHTML = CATALOG.map((c, i) => cfg.view !== 'tabs' || c[0] === cat ? `<button data-i="${i}" class="${i === item ? 'on' : ''}" style="border-bottom-color:${c[2]}">${c[1]}</button>` : '').join('');
  }
  palette();

  const ray = new THREE.Raycaster();
  function tap(x, y) {
    ray.setFromCamera({ x: x / innerWidth * 2 - 1, y: 1 - y / innerHeight * 2 }, C);
    const hit = ray.intersectObjects([ground, ...placed], true)[0]; if (!hit || hit.distance > 80) return;
    let root = hit.object; while (root.parent !== S) root = root.parent;
    if (del) { if (root !== ground) { history.push(['del', root.userData.d]); remove(root); persist(); } return; }
    const n = hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
    const p = hit.point.clone().addScaledVector(n, .5);
    const h = n.y > .5 ? hit.point.y : root === ground ? 0 : root.position.y;
    const o = add([CATALOG[item][1], Math.round(p.x), Math.round(h * 10) / 10, Math.round(p.z), rot]);
    history.push(['add', o]); persist();
  }

  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const { a, c, i } = b.dataset;
    if (c) { cat = c; palette(); }
    if (i) { item = +i; del = false; $('[data-a=del]').classList.remove('on'); palette(); }
    if (a === 'exit') close();
    if (a === 'rot') rot = (rot + 1) % 4;
    if (a === 'del') { del = !del; b.classList.toggle('on', del); }
    if (a === 'undo') { const h = history.pop(); if (h) { if (h[0] === 'add') { if (placed.includes(h[1])) remove(h[1]); } else add(h[1]); persist(); } }
    if (a === 'gear') $('.panel').hidden = !$('.panel').hidden;
    if (a === 'tabs' || a === 'all') cfg.view = a;
    if (a === 'size') cfg.big = !cfg.big;
    if (a === 'tabs' || a === 'all' || a === 'size') { save(CFG, cfg); palette(); }
    if (a === 'clear') { if (b.dataset.sure) { [...placed].forEach(remove); history.length = 0; persist(); delete b.dataset.sure; b.textContent = 'Очистить мир'; } else { b.dataset.sure = 1; b.textContent = 'Нажми ещё раз'; } }
  });

  const pad = $('.pad'), knob = $('.pad i');
  const setStick = e => {
    let x = (e.clientX - stick.x) / 40, y = (e.clientY - stick.y) / 40; const l = Math.max(1, Math.hypot(x, y));
    move.x = x / l; move.y = y / l; knob.style.transform = `translate(${move.x * 30}px,${move.y * 30}px)`;
  };
  pad.onpointerdown = e => { pad.setPointerCapture(e.pointerId); const r = pad.getBoundingClientRect(); stick = { x: r.x + 50, y: r.y + 50 }; setStick(e); };
  pad.onpointermove = e => stick && setStick(e);
  pad.onpointerup = pad.onpointercancel = () => { stick = null; move.x = move.y = 0; knob.style.transform = ''; };
  el.querySelectorAll('[data-h]').forEach(b => {
    b.onpointerdown = () => fly = +b.dataset.h;
    b.onpointerup = b.onpointercancel = b.onpointerleave = () => fly = 0;
  });
  const cv = R.domElement;
  cv.onpointerdown = e => { if (look) return; cv.setPointerCapture(e.pointerId); look = { id: e.pointerId, x: e.clientX, y: e.clientY, len: 0 }; };
  cv.onpointermove = e => {
    if (!look || e.pointerId !== look.id) return;
    const dx = e.clientX - look.x, dy = e.clientY - look.y; look.x = e.clientX; look.y = e.clientY; look.len += Math.abs(dx) + Math.abs(dy);
    if (look.len > 10) { yaw -= dx * .005; pitch = Math.max(-1.4, Math.min(1.4, pitch - dy * .005)); }
  };
  cv.onpointerup = e => { if (look && e.pointerId === look.id) { if (look.len <= 10) tap(e.clientX, e.clientY); look = null; } };
  cv.onpointercancel = () => look = null;
  const kd = e => keys[e.code] = 1, ku = e => keys[e.code] = 0;
  const size = () => { R.setSize(innerWidth, innerHeight); C.aspect = innerWidth / innerHeight; C.updateProjectionMatrix(); };
  addEventListener('keydown', kd); addEventListener('keyup', ku); addEventListener('resize', size); size();
  W.dispose = () => { removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('resize', size); R.dispose(); R.forceContextLoss(); el.remove(); };

  let last = performance.now();
  (function loop(now) {
    if (!el.isConnected) return; requestAnimationFrame(loop);
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
    const f = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0) - move.y, s = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + move.x;
    C.position.x += (-Math.sin(yaw) * f + Math.cos(yaw) * s) * 9 * dt;
    C.position.z += (-Math.cos(yaw) * f - Math.sin(yaw) * s) * 9 * dt;
    C.position.y = Math.max(1.7, Math.min(40, C.position.y + (fly + (keys.Space ? 1 : 0) - (keys.KeyC ? 1 : 0)) * 6 * dt));
    C.rotation.set(pitch, yaw, 0); R.render(S, C);
  })(last);
}
function close() { W.dispose(); W = null; }

const timer = setInterval(() => {
  const after = document.querySelector('[data-s="main"] [data-go="settings"]');
  if (!after) return;
  clearInterval(timer);
  const b = document.createElement('button'); b.textContent = 'Мастерская'; b.onclick = open; after.before(b);
}, 200);
})();
