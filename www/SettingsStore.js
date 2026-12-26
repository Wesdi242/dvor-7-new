const KEY = 'dvor7.settings';
export const DEFAULTS = { shadows: 'high', textures: 'high', fps: '0', scale: 1, vol: 1, sfx: 1,
  sensTouch: 1, sensMouse: 1, invertY: false, btnSize: 1, btnAlpha: 0.8, platform: 'auto' };

export class SettingsStore {
  constructor() {
    this.data = { ...DEFAULTS };
    this.listeners = [];
    try { Object.assign(this.data, JSON.parse(localStorage.getItem(KEY))); } catch {}
  }
  set(key, value) {
    this.data[key] = value;
    try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch {}
    this.listeners.forEach(fn => fn(this.data, key));
  }
  subscribe(fn) { this.listeners.push(fn); fn(this.data); }
  get isTouch() {
    const p = this.data.platform;
    return p === 'auto' ? matchMedia('(pointer: coarse)').matches : p === 'touch';
  }
}
