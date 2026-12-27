const DEAD = 0.14, RADIUS = 56, MAX_STEP = 120;
const HELD = ['fire', 'jump', 'crouch'];

export class InputManager {
  constructor(surface, root, settings) {
    this.surface = surface; this.settings = settings; this.enabled = false;
    this.state = { moveX: 0, moveY: 0, lookDeltaX: 0, lookDeltaY: 0, run: false,
      fire: false, reload: false, crouch: false, jump: false, pausePressed: false };
    this.keys = new Set(); this.buttons = new Map(); // pointerId -> {name, x, y}
    this.stickEl = root.querySelector('.stick'); this.knob = this.stickEl.firstElementChild;
    this.stick = { id: null, x0: 0, y0: 0, x: 0, y: 0 };
    this.look = { id: null, x: 0, y: 0, dx: 0, dy: 0 };
    this.mouseFire = false; this.reloadEdge = false; this.pauseEdge = false;
    this.width = innerWidth;
    const resize = () => { this.width = innerWidth; this.releaseAll(); };
    addEventListener('resize', resize);
    addEventListener('orientationchange', resize);
    surface.addEventListener('pointerdown', e => this.down(e));
    addEventListener('pointermove', e => this.move(e));
    addEventListener('pointerup', e => this.up(e));
    addEventListener('pointercancel', e => this.up(e));
    for (const el of root.querySelectorAll('[data-act]')) el.addEventListener('pointerdown', e => {
      e.preventDefault(); e.stopPropagation();
      if (!this.enabled) return;
      const name = el.dataset.act;
      if (name === 'pause') { this.pauseEdge = true; return; }
      if (name === 'reload') this.reloadEdge = true;
      this.buttons.set(e.pointerId, { name, x: e.clientX, y: e.clientY, el });
      el.classList.add('on');
    });
    addEventListener('keydown', e => {
      if (!this.enabled) return;
      if (e.code === 'Space' || e.code.startsWith('Arrow') || e.ctrlKey) e.preventDefault();
      this.keys.add(e.code);
      if (e.code === 'KeyR') this.reloadEdge = true;
      if (e.code === 'KeyP' || (e.code === 'Escape' && !document.pointerLockElement)) this.pauseEdge = true;
    });
    addEventListener('keyup', e => this.keys.delete(e.code));
    addEventListener('blur', () => this.releaseAll());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { this.releaseAll(); if (this.enabled) this.onLost?.(); }
    });
    // Esc при захваченной мыши забирает браузер: ловим потерю захвата
    document.addEventListener('pointerlockchange', () => {
      if (!document.pointerLockElement && this.enabled && !this.settings.isTouch) this.onLost?.();
    });
    document.addEventListener('contextmenu', e => e.preventDefault());
  }
  lock() {
    if (this.settings.isTouch || document.pointerLockElement) return;
    try { this.surface.requestPointerLock()?.catch(() => {}); } catch {}
  }
  setEnabled(on) {
    this.enabled = on; this.releaseAll();
    if (!on && document.pointerLockElement) document.exitPointerLock();
  }
  down(e) {
    if (!this.enabled) return;
    if (e.pointerType === 'mouse') {
      if (e.button === 0) { if (document.pointerLockElement) this.mouseFire = true; else this.lock(); }
      if (!this.settings.isTouch) return;
    }
    const d = this.settings.data, v = d.layout?.stick || { x: .15, y: .7, s: 1, o: .8 }, fixed = d.stickMode === 'static';
    const mine = (d.stickSide === 'right') === (e.clientX >= this.width / 2) && (!fixed || Math.hypot(e.clientX - v.x * innerWidth, e.clientY - v.y * innerHeight) < 90 * v.s);
    if (mine && this.stick.id === null) {
      const x0 = fixed ? v.x * innerWidth : e.clientX, y0 = fixed ? v.y * innerHeight : e.clientY;
      Object.assign(this.stick, { id: e.pointerId, x0, y0, x: 0, y: 0, k: v.s });
      this.stickEl.style.transform = `translate(${x0}px, ${y0}px) scale(${v.s})`; this.stickEl.style.opacity = v.o;
      this.stickEl.classList.add('on');
    } else if (this.look.id === null) {
      this.look.id = e.pointerId; this.look.x = e.clientX; this.look.y = e.clientY;
    }
  }
  drag(p, e) {
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX; p.y = e.clientY;
    if (Math.abs(dx) > MAX_STEP || Math.abs(dy) > MAX_STEP) return; // защита от рывков
    const k = 0.006 * this.settings.data.sensTouch;
    this.look.dx += dx * k; this.look.dy += dy * k;
  }
  move(e) {
    if (!this.enabled) return;
    if (document.pointerLockElement && e.pointerType === 'mouse') {
      const k = 0.0025 * this.settings.data.sensMouse;
      this.look.dx += e.movementX * k; this.look.dy += e.movementY * k;
      return;
    }
    const s = this.stick;
    if (e.pointerId === s.id) {
      const R = RADIUS * (s.k || 1); let x = (e.clientX - s.x0) / R, y = (e.clientY - s.y0) / R;
      const l = Math.hypot(x, y);
      if (l > 1) { x /= l; y /= l; if (this.settings.data.stickMode === 'free') { s.x0 = e.clientX - x * R; s.y0 = e.clientY - y * R; this.stickEl.style.transform = `translate(${s.x0}px, ${s.y0}px) scale(${s.k || 1})`; } }
      s.x = x; s.y = y;
      this.knob.style.transform = `translate(${x * RADIUS}px, ${y * RADIUS}px)`;
    } else if (e.pointerId === this.look.id) this.drag(this.look, e);
    else {
      const b = this.buttons.get(e.pointerId);
      if (b && b.name === 'fire') this.drag(b, e); // доводка прицела во время стрельбы
    }
  }
  up(e) {
    if (e.pointerType === 'mouse' && e.button === 0) this.mouseFire = false;
    if (e.pointerId === this.stick.id) this.resetStick();
    if (e.pointerId === this.look.id) this.look.id = null;
    const b = this.buttons.get(e.pointerId);
    if (b) { b.el.classList.remove('on'); this.buttons.delete(e.pointerId); }
  }
  resetStick() {
    Object.assign(this.stick, { id: null, x: 0, y: 0 });
    this.knob.style.transform = '';
    if (this.settings.data.stickMode !== 'static') { this.stickEl.classList.remove('on'); this.stickEl.style.opacity = ''; }
  }
  releaseAll() {
    this.resetStick(); this.keys.clear();
    this.buttons.forEach(b => b.el.classList.remove('on')); this.buttons.clear();
    this.look.id = null; this.look.dx = this.look.dy = 0;
    this.mouseFire = this.reloadEdge = this.pauseEdge = false;
  }
  poll() { // вызывать раз в кадр; возвращает один и тот же объект
    const s = this.state, k = this.keys, st = this.stick;
    let x = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0);
    let y = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0);
    const len = Math.hypot(st.x, st.y);
    if (len > DEAD) { const m = (len - DEAD) / (1 - DEAD) / len; x += st.x * m; y -= st.y * m; }
    const n = Math.max(1, Math.hypot(x, y));
    s.moveX = x / n; s.moveY = y / n;
    const part = this.settings.isTouch ? 1 - .8 * (this.settings.data.smooth ?? .5) : 1; // сглаживание без потери движения
    s.lookDeltaX = this.look.dx * part; s.lookDeltaY = this.look.dy * part * (this.settings.data.invertY ? -1 : 1);
    this.look.dx *= 1 - part; this.look.dy *= 1 - part;
    for (const name of HELD) s[name] = false;
    for (const b of this.buttons.values()) if (b.name !== 'reload') s[b.name] = true;
    s.fire ||= this.mouseFire;
    s.jump ||= k.has('Space');
    s.crouch ||= k.has('KeyC') || k.has('ControlLeft') || k.has('ControlRight');
    s.run = k.has('ShiftLeft') || k.has('ShiftRight') || len > 0.98;
    s.reload = this.reloadEdge; s.pausePressed = this.pauseEdge;
    this.reloadEdge = this.pauseEdge = false;
    return s;
  }
}
