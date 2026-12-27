const opt = (k, label, list) => `<label>${label}<select data-k="${k}">${list.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></label>`;
const range = (k, label, min, max) => `<label>${label}<input type="range" data-k="${k}" min="${min}" max="${max}" step="0.05"></label>`;
const LEVELS = [['high', 'Высокое'], ['low', 'Низкое']];
const HTML = `
<div id="hudx" hidden>
  <div class="top"><span class="chip" data-h="round"></span><button data-act="pause" aria-label="Пауза">II</button>
    <span class="chip">Роботы <b data-h="alive"></b>/5</span><span class="chip" data-h="cargo"></span></div>
  <div class="cross"><i></i><i></i><i></i><i></i></div>
  <div class="hp" data-h="hpbox"><span class="ic">✚</span><b data-h="hp"></b><div class="bar"><i data-h="hplag"></i><div data-h="hpbar"></div></div></div>
  <div class="ammo" data-h="ammobox"><b data-h="ammo"></b><span>/ 24</span><div class="pips" data-h="pips"></div><small data-h="astate"></small></div>
  <div class="touch"><div class="stick"><i></i></div>
    <button data-act="fire" class="fire">Огонь</button><button data-act="reload" class="reload">Заряд</button>
    <button data-act="jump" class="jump">Прыжок</button><button data-act="crouch" class="crouch">Сесть</button></div>
</div>
<div id="screens">
  <section data-s="main"><h1>Двор-7</h1><p>Останови отряд, пока груз не на заводе.</p>
    <button class="primary" data-go="play">Играть</button><button data-go="settings">Настройки</button><button data-go="help">Как играть</button></section>
  <section data-s="pause"><h2>Пауза</h2><button class="primary" data-go="resume">Продолжить</button>
    <button data-go="play">Рестарт</button><button data-go="settings">Настройки</button><button data-go="main">В меню</button></section>
  <section data-s="help"><h2>Как играть</h2><p>Уничтожь всех 5 роботов. Проиграешь, если груз донесут до завода («З» на мини-карте) или тебя подобьют.</p>
    <p>Телефон: слева ходьба, справа обзор. Кнопкой «Огонь» можно доводить прицел.</p>
    <p>ПК: WASD, Shift, Space, C, R, левая кнопка мыши, Esc.</p><button data-go="back">Назад</button></section>
  <section data-s="settings"><h2>Настройки</h2><div class="form">
    ${opt('shadows', 'Тени', [...LEVELS, ['off', 'Выкл']])}${opt('textures', 'Текстуры', LEVELS)}
    ${opt('fps', 'Лимит FPS', [['0', 'Авто'], ['30', '30'], ['60', '60']])}${range('scale', 'Масштаб рендера', 0.5, 1)}
    ${range('vol', 'Общая громкость', 0, 1)}${range('sfx', 'Эффекты', 0, 1)}
    ${range('sensTouch', 'Чувствительность: тач', 0.3, 2.5)}${range('sensMouse', 'Чувствительность: мышь', 0.3, 2.5)}
    <label>Инверсия Y<input type="checkbox" data-k="invertY"></label>
    ${range('btnSize', 'Размер кнопок', 0.7, 1.3)}${range('btnAlpha', 'Прозрачность кнопок', 0.3, 1)}
    ${opt('platform', 'Управление', [['auto', 'Авто'], ['touch', 'Тач'], ['desktop', 'ПК']])}
    </div><button data-go="back">Назад</button></section>
  <section data-s="result"><h2 data-h="title"></h2><p data-h="cause"></p><p data-h="stats"></p>
    <button class="primary" data-go="play">Рестарт</button><button data-go="main">В меню</button></section>
</div>`;

export class MenuController {
  constructor(settings, { play, resume, main, click }) {
    this.settings = settings; this.screen = ''; this.parent = 'main'; this.cache = {};
    this.root = document.createElement('div'); this.root.id = 'ui'; this.root.innerHTML = HTML;
    document.body.append(this.root);
    this.h = {}; this.root.querySelectorAll('[data-h]').forEach(e => this.h[e.dataset.h] = e);
    this.cross = this.root.querySelector('.cross');
    this.root.querySelector('#screens').addEventListener('click', e => {
      const b = e.target.closest('[data-go]');
      if (!b) return;
      click?.(); // хук под синтезированный щелчок
      const to = b.dataset.go;
      if (to === 'play') play(); else if (to === 'resume') resume(); else if (to === 'main') main();
      else if (to === 'back') this.show(this.parent);
      else { this.parent = this.screen; this.show(to); }
    });
    this.root.querySelectorAll('[data-k]').forEach(el => {
      const k = el.dataset.k, check = el.type === 'checkbox';
      el[check ? 'checked' : 'value'] = settings.data[k];
      el.addEventListener('input', () => settings.set(k, check ? el.checked : el.type === 'range' ? +el.value : el.value));
    });
    settings.subscribe(d => {
      const s = document.documentElement.style;
      s.setProperty('--btn', d.btnSize); s.setProperty('--alpha', d.btnAlpha);
      this.root.classList.toggle('desktop', !settings.isTouch);
    });
  }
  show(name) { // '' = бой
    this.screen = name;
    this.root.querySelectorAll('section').forEach(s => s.classList.toggle('on', s.dataset.s === name));
    this.root.querySelector('#hudx').hidden = name !== '';
    document.body.classList.toggle('fight', name === '');
  }
  put(key, value) { // пишем в DOM только при изменении
    if (this.cache[key] === value) return;
    this.cache[key] = value;
    if (key === 'hpbar') { this.h.hpbar.style.transform = this.h.hplag.style.transform = `scaleX(${value})`; this.h.hpbox.classList.toggle('low', value <= .3); }
    else if (key === 'mag') { this.h.pips.style.clipPath = `inset(0 ${100 - value * 100}% 0 0)`; this.h.ammobox.classList.toggle('low', value <= .25); }
    else if (key === 'spread') this.cross.style.setProperty('--gap', value + 'px');
    else this.h[key].textContent = value;
  }
  result(win, cause, stats) {
    this.h.title.textContent = win ? 'Победа' : 'Поражение';
    this.h.cause.textContent = cause; this.h.stats.textContent = stats;
    this.show('result');
  }
}
