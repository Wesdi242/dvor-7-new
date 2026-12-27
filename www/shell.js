// Загрузка, главное меню и выбор режима. Свои картинки: bg-load.jpg, bg-menu.jpg, mode-<имя>.jpg
(() => {
const css = document.createElement('style');
css.textContent = `.sh{position:fixed;inset:0;color:#fff;font:700 15px system-ui,sans-serif;touch-action:pan-y;user-select:none;-webkit-user-select:none;background:#1b222a center/cover}
.sh button{font:inherit;color:#fff;border:0;cursor:pointer;touch-action:manipulation}
#shLoad{z-index:2000;background-image:url(bg-load.jpg),linear-gradient(160deg,#26323d,#10151a 60%,#4a3410)}
#shLoad h1{position:absolute;right:8%;top:22%;font-size:clamp(40px,11vh,80px);margin:0;color:#ffb000}
#shLoad span{position:absolute;bottom:34px;left:5%}#shLoad b{position:absolute;bottom:34px;right:5%}
#shLoad i{position:absolute;bottom:20px;left:2%;height:4px;width:0;background:#ffb000}
#shMenu{z-index:990;display:none;background-image:url(bg-menu.jpg),radial-gradient(circle at 55% 30%,#3b4a58,#141a20 70%)}
#shMenu nav{position:absolute;left:0;top:0;bottom:0;width:calc(74px + env(safe-area-inset-left));padding-left:env(safe-area-inset-left);background:#0d1115d9;display:flex;flex-direction:column}
#shMenu nav button{flex:1;background:none;border-bottom:1px solid #ffffff14;font-size:10px;opacity:.65}
#shMenu nav button i{display:block;font-style:normal;font-size:24px}#shMenu nav .on{opacity:1;background:#ffffff1a;border-right:3px solid #ffb000}
#shMenu h1{position:absolute;left:calc(96px + env(safe-area-inset-left));top:10px;margin:0;color:#ffb000;font-size:34px}
#shMenu .go{position:absolute;right:calc(14px + env(safe-area-inset-right));bottom:calc(12px + env(safe-area-inset-bottom));width:min(260px,40vw);display:grid;gap:8px}
#shMenu .go button{height:52px;background:#0d1115d9;color:#ffc94d}
#shMenu .go .play{height:66px;font-size:28px;color:#1b222a;background:linear-gradient(#ffc94d,#e89a00)}
#shModes{z-index:995;display:none;overflow:auto;background:#141a20;padding:8px calc(12px + env(safe-area-inset-right)) 12px calc(12px + env(safe-area-inset-left))}
#shModes header{display:flex;align-items:center;gap:14px;font-size:20px;margin-bottom:8px}
#shModes header button{width:46px;height:40px;background:#2a343e}
#shModes .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
#shModes .card{height:calc((100vh - 150px)/2);min-height:96px;border:2px solid #ffffff1f;background-size:cover;background-position:center;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;padding:8px}
#shModes .card em{font-style:normal;margin:auto;color:#ffc94d}#shModes .card small{font-weight:400;opacity:.75;font-size:11px}
#shModes .card.on{border-color:#ffb000}
#shModes footer{display:flex;gap:8px;margin-top:10px;justify-content:flex-end}
#shModes footer button{height:46px;padding:0 22px;background:#2a343e}#shModes footer .ok{background:#ffb000;color:#1b222a}`;
document.head.append(css);
const make = (id, html) => { const d = document.createElement('div'); d.id = id; d.className = 'sh'; d.innerHTML = html; document.body.append(d); return d; };

const load = make('shLoad', '<h1>ДВОР-7</h1><span>Загрузка…</span><b></b><i></i>');
let p = 0;
const bar = setInterval(() => {
  p = Math.min(100, p + 4);
  load.querySelector('b').textContent = p + ' %';
  load.querySelector('i').style.width = p * .96 + '%';
  if (p === 100) { clearInterval(bar); setTimeout(() => load.remove(), 200); }
}, 50);

const IC = {
  play: '<path d="M7 4l13 8-13 8z" fill="currentColor"/>',
  match: '<circle cx="12" cy="12" r="7"/><path d="M12 1v6M12 17v6M1 12h6M17 12h6"/>',
  ws: '<path d="M2 5h20v14H2zM2 9.7h20M2 14.3h20M9 5v4.7M15 9.7v4.6M9 14.3V19"/>',
  set: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  how: '<circle cx="12" cy="12" r="10"/><path d="M9 9.5a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1.2-1.5 2.4M12 17.5v.5"/>',
  cargo: '<path d="M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10M7.500 4.500l9 5"/>',
  clear: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="5.500"/><circle cx="12" cy="12" r="1.500" fill="currentColor"/>',
  swarm: '<path d="M5 8h14v11H5zM12 8V4M2 12v4M22 12v4M9 16h6"/><circle cx="9" cy="12" r="1.300" fill="currentColor"/><circle cx="15" cy="12" r="1.300" fill="currentColor"/><circle cx="12" cy="3.500" r="1.200"/>',
  duel: '<path d="M3 3l13 13M21 3L8 16M5 15l4 4M19 15l-4 4M3 21l3-3M21 21l-3-3"/>',
  pistol: '<path d="M2 6h19v5h-9l-1 3H9l-1.500 7H3l2-10H2zM12 11c0 3-1 3-3 3"/>',
  sniper: '<path d="M1 10h14v3H9l-2 6H3l1-6H1zM15 11.500h8M7 10V8M13 10V8M5 5h10v3H5z"/>',
};
const icon = (n, s) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin:0 auto 3px">${IC[n]}</svg>`;
const MODES = [
  ['cargo', 'Перехват груза', 'cargo', '5 роботов несут коробку', { cargo: 1, bots: 5, gun: 'rifle' }],
  ['clear', 'Зачистка', 'clear', 'Уничтожь 6 роботов', { cargo: 0, bots: 6, gun: 'rifle' }],
  ['swarm', 'Толпа', 'swarm', '10 роботов против тебя', { cargo: 0, bots: 10, gun: 'rifle' }],
  ['duel', 'Дуэль', 'duel', 'Всего 3 противника', { cargo: 0, bots: 3, gun: 'pistol' }],
  ['pistol', 'Только пистолеты', 'pistol', 'С грузом, без автомата', { cargo: 1, bots: 5, gun: 'pistol' }],
  ['sniper', 'Снайпер', 'sniper', '5 выстрелов в магазине', { cargo: 0, bots: 6, gun: 'sniper' }],
];
let mode = 'cargo';
try { mode = localStorage.getItem('dvor7-mode') || mode; } catch (e) {}
const current = () => MODES.find(m => m[0] === mode) || MODES[0];
const click = q => document.querySelector(q)?.click();

const menu = make('shMenu', `<nav><button class="on" data-x="modes">${icon('play',26)}Играть</button><button data-x="setup">${icon('match',26)}Матч</button><button data-x="ws">${icon('ws',26)}Мастерская</button><button data-x="set">${icon('set',26)}Настройки</button><button data-x="how">${icon('how',26)}Помощь</button></nav>
<h1>ДВОР-7</h1><div class="go"><button data-x="modes"></button><button class="play" data-x="play">ИГРАТЬ</button></div>`);
const modes = make('shModes', '');
const label = () => menu.querySelector('.go button').textContent = 'РЕЖИМ: ' + current()[1].toUpperCase();
label();

function drawModes() {
  let maps = [];
  try { maps = Object.keys(JSON.parse(localStorage.getItem('dvor7-maps')) || {}); } catch (e) {}
  const map = window.getMatch?.().map || '';
  modes.innerHTML = `<header><button data-x="back">‹</button>ВЫБЕРИТЕ РЕЖИМ</header><div class="grid">${MODES.map(m =>
    `<button class="card ${m[0] === mode ? 'on' : ''}" data-mode="${m[0]}" style="background-image:url(mode-${m[0]}.jpg),linear-gradient(160deg,#34424f,#1a2129)"><em>${icon(m[2], 46)}</em>${m[1]}<small>${m[3]}</small></button>`).join('')}</div>
    <footer><button data-x="map">КАРТА: <span></span></button><button class="ok" data-x="back">ВЫБРАТЬ РЕЖИМ</button></footer>`;
  modes.querySelector('footer span').textContent = map || 'Двор';
  modes.querySelector('[data-x=map]').onclick = () => {
    const all = ['', ...maps];
    window.setMatch({ map: all[(all.indexOf(map) + 1) % all.length] });
    drawModes();
  };
}

function act(e) {
  const b = e.target.closest('button'); if (!b) return;
  const x = b.dataset.x;
  if (b.dataset.mode) { mode = b.dataset.mode; try { localStorage.setItem('dvor7-mode', mode); } catch (er) {} window.setMatch(current()[4]); label(); drawModes(); }
  if (x === 'modes') { drawModes(); modes.style.display = 'block'; }
  if (x === 'back') modes.style.display = 'none';
  if (x === 'play') { window.setMatch(current()[4]); window.quickStart(); }
  if (x === 'setup') click('[data-s="main"] [data-go="play"]');
  if (x === 'ws') [...document.querySelectorAll('[data-s="main"] button')].find(n => n.textContent === 'Мастерская')?.click();
  if (x === 'set') window.openSettings();
  if (x === 'how') click('[data-s="main"] [data-go="how"]');
}
menu.onclick = modes.onclick = act;

// меню видно только тогда, когда игра находится на главном экране
setInterval(() => {
  const main = document.querySelector('[data-s="main"]');
  const show = !!main && main.getClientRects().length > 0 && getComputedStyle(main).visibility !== 'hidden';
  menu.style.display = show ? 'block' : 'none';
  if (!show) modes.style.display = 'none';
}, 120);
})();
