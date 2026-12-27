// Настройки с вкладками и редактор расположения кнопок
(() => {
const BTN = { fire: ['Огонь', .87, .68, 96], reload: ['Заряд', .93, .42, 70], jump: ['Прыжок', .73, .84, 70], crouch: ['Сесть', .93, .90, 64], stick: ['Джойстик', .15, .70, 120] };
const defaults = () => Object.fromEntries(Object.entries(BTN).map(([k, v]) => [k, { x: v[1], y: v[2], s: 1, o: .8 }]));
const S = () => window.gameSettings;
const layout = () => ({ ...defaults(), ...(S().data.layout || {}) });

function apply() {
  const L = layout();
  for (const k in BTN) {
    if (k === 'stick') continue;
    const el = document.querySelector(`#hudx [data-act="${k}"]`); if (!el) continue;
    const v = L[k], d = BTN[k][3] * v.s;
    Object.entries({ position: 'fixed', left: v.x * 100 + '%', top: v.y * 100 + '%', right: 'auto', bottom: 'auto', margin: '0',
      width: d + 'px', height: d + 'px', translate: '-50% -50%', opacity: v.o }).forEach(([p, val]) => el.style.setProperty(p, val, 'important'));
  }
  const st = document.querySelector('.stick'), v = L.stick;
  if (st && S().data.stickMode === 'static') { st.style.transform = `translate(${v.x * innerWidth}px,${v.y * innerHeight}px) scale(${v.s})`; st.classList.add('on'); st.style.opacity = v.o; }
}

const css = document.createElement('style');
css.textContent = `.cf{position:fixed;inset:0;z-index:998;background:#141a20;color:#fff;font:600 14px system-ui,sans-serif;touch-action:pan-y;overflow:auto;user-select:none;-webkit-user-select:none}
.cf button{font:inherit;color:#fff;background:#2a343e;border:1px solid #ffffff22;border-radius:6px;min-height:40px;padding:0 14px}
.cf button.on{background:#ffb000;color:#1b222a}
.cf .tabs{display:flex;gap:4px;position:sticky;top:0;background:#0d1115;padding:6px;z-index:1}.cf .tabs button{flex:1}
.cf .row{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:8px 16px;border-bottom:1px solid #ffffff14}
.cf input[type=range]{width:45%;accent-color:#ffb000;touch-action:pan-x}
#edit{background:#3a424c;overflow:hidden;touch-action:none}
#edit .k{position:absolute;translate:-50% -50%;border-radius:50%;background:#10151a;display:flex;align-items:center;justify-content:center;touch-action:none;border:2px solid transparent}
#edit .k.sel{border-color:#ffd24d;background:#4a3f1c}
#edit .bar{position:absolute;left:50%;top:8px;translate:-50% 0;width:min(440px,70vw);background:#1b222af2;border-radius:10px;padding:8px;display:grid;gap:6px}
#edit .bar div{display:flex;gap:6px;align-items:center;justify-content:space-between}`;
document.head.append(css);

let tab = 'ctl';
const page = document.createElement('div'); page.className = 'cf'; page.hidden = true; document.body.append(page);
const range = (k, n, min, max) => `<div class="row">${n}<b>${(+S().data[k]).toFixed(2)}</b><input type="range" data-k="${k}" min="${min}" max="${max}" step="0.05" value="${S().data[k]}"></div>`;
const pick = (k, n, list) => `<div class="row">${n}<span>${list.map(([v, t]) => `<button data-set="${k}" data-v="${v}" class="${String(S().data[k]) === String(v) ? 'on' : ''}">${t}</button>`).join(' ')}</span></div>`;
function draw() {
  const d = S().data; d.smooth ??= .5; d.cross ??= '#ffffff';
  const body = {
    ctl: `<div class="row">Расположение кнопок<button data-a="edit" class="on">Настроить</button></div>` + range('sensTouch', 'Чувствительность', .3, 3) + range('smooth', 'Сглаживание прицела', 0, 1) + range('sensMouse', 'Чувствительность мыши', .3, 3) +
      pick('invertY', 'Инверсия по вертикали', [[false, 'Нет'], [true, 'Да']]) + pick('cross', 'Цвет прицела', [['#ffffff', 'Белый'], ['#ffb000', 'Жёлтый'], ['#4dff6a', 'Зелёный'], ['#ff4a32', 'Красный']]),
    video: pick('shadows', 'Тени', [['off', 'Нет'], ['low', 'Низкие'], ['high', 'Высокие']]) + pick('textures', 'Текстуры', [['low', 'Низкие'], ['high', 'Высокие']]) + pick('fps', 'Частота кадров', [['30', '30'], ['60', '60'], ['0', 'Авто']]) + range('scale', 'Разрешение экрана', .5, 1),
    sound: range('vol', 'Общая громкость', 0, 1) + range('sfx', 'Эффекты', 0, 1),
  }[tab];
  page.innerHTML = `<div class="tabs"><button data-a="close">‹ Назад</button>${[['ctl', 'Управление'], ['video', 'Видео'], ['sound', 'Звук']].map(([k, n]) => `<button data-tab="${k}" class="${k === tab ? 'on' : ''}">${n}</button>`).join('')}</div>${body}`;
}
const cross = () => document.querySelectorAll('.cross i').forEach(i => i.style.background = S().data.cross || '#fff');
page.oninput = e => { const k = e.target.dataset.k; if (!k) return; S().set(k, +e.target.value); e.target.previousElementSibling.textContent = (+e.target.value).toFixed(2); };
page.onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  const { a, v } = b.dataset, k = b.dataset.set;
  if (a === 'close') page.hidden = true;
  if (b.dataset.tab) { tab = b.dataset.tab; draw(); }
  if (k) { S().set(k, k === 'invertY' ? v === 'true' : v); cross(); draw(); }
  if (a === 'edit') editor();
};
window.openSettings = () => { page.hidden = false; draw(); };

function editor() {
  const L = JSON.parse(JSON.stringify(layout()));
  let mode = S().data.stickMode || 'float', side = S().data.stickSide || 'left', sel = 'fire', drag = null;
  const el = document.createElement('div'); el.id = 'edit'; el.className = 'cf'; el.style.zIndex = 1001; document.body.append(el);
  const keys = Object.keys(BTN).map(k => { const n = document.createElement('div'); n.className = 'k'; n.dataset.k = k; n.textContent = BTN[k][0]; el.append(n); return n; });
  const bar = document.createElement('div'); bar.className = 'bar'; el.append(bar);
  const place = () => keys.forEach(n => { const k = n.dataset.k, v = L[k], d = BTN[k][3] * v.s; Object.assign(n.style, { left: v.x * 100 + '%', top: v.y * 100 + '%', width: d + 'px', height: d + 'px', opacity: Math.max(.25, v.o) }); n.classList.toggle('sel', k === sel); });
  function panel() {
    const v = L[sel], opt = (k, cur, list) => `<div>${list.map(([val, t]) => `<button data-${k}="${val}" class="${cur === val ? 'on' : ''}">${t}</button>`).join('')}</div>`;
    bar.innerHTML = `<div><button data-a="close">Закрыть</button><button data-a="reset">По умолчанию</button><button data-a="save" class="on">Применить</button></div>
    <div><b>${BTN[sel][0]}</b><small>таскай кнопки пальцем</small></div>
    <div>Размер<input type="range" data-p="s" min="0.6" max="1.8" step="0.05" value="${v.s}"></div>
    <div>Видимость<input type="range" data-p="o" min="0.15" max="1" step="0.05" value="${v.o}"></div>` +
      (sel === 'stick' ? opt('m', mode, [['static', 'Статичный'], ['float', 'Плавающий'], ['free', 'Свободный']]) + opt('d', side, [['left', 'Слева'], ['right', 'Справа']]) : '');
  }
  bar.oninput = e => { if (e.target.dataset.p) { L[sel][e.target.dataset.p] = +e.target.value; place(); } };
  bar.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    const { a, m, d } = b.dataset;
    if (m) mode = m;
    if (d && d !== side) { side = d; L.stick.x = 1 - L.stick.x; }
    if (a === 'reset') { Object.assign(L, defaults()); mode = 'float'; side = 'left'; }
    if (a === 'save') { S().set('stickMode', mode); S().set('stickSide', side); S().set('layout', L); const st = document.querySelector('.stick'); st.classList.remove('on'); st.style.cssText = ''; apply(); }
    if (a === 'save' || a === 'close') el.remove(); else { place(); panel(); }
  };
  el.onpointerdown = e => {
    const n = e.target.closest('.k'); if (!n || drag) return;
    sel = n.dataset.k; el.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, x: e.clientX - L[sel].x * innerWidth, y: e.clientY - L[sel].y * innerHeight };
    place(); panel(); bar.style.visibility = 'hidden';
  };
  el.onpointermove = e => { if (!drag || e.pointerId !== drag.id) return; L[sel].x = Math.max(.03, Math.min(.97, (e.clientX - drag.x) / innerWidth)); L[sel].y = Math.max(.06, Math.min(.94, (e.clientY - drag.y) / innerHeight)); place(); };
  el.onpointerup = el.onpointercancel = () => { drag = null; bar.style.visibility = ''; };
  place(); panel();
}
const wait = setInterval(() => { if (window.gameSettings && document.querySelector('#hudx [data-act]')) { clearInterval(wait); apply(); cross(); addEventListener('resize', apply); } }, 150);
window.applyLayout = apply;
})();
