// 槌の音。音のファイルは使わず、ブラウザの中で音を作る(Web Audio)。
// 使えない環境では、何も鳴らさずに遊べる。

import type { KeyValueStore } from "../storage/store.ts";

export const SOUND_KEY = "kotoba-kaji:sound";

/** 音を鳴らすか。覚えていなければ鳴らす。 */
export function loadSoundOn(store: KeyValueStore | null): boolean {
  try {
    return store?.getItem(SOUND_KEY) !== "off";
  } catch {
    return true;
  }
}

function saveSoundOn(store: KeyValueStore | null, on: boolean): void {
  try {
    store?.setItem(SOUND_KEY, on ? "on" : "off");
  } catch {
    // 覚えられなくても、この画面を閉じるまでは効く
  }
}

export class Sound {
  private ctx: AudioContext | null = null;
  private readonly store: KeyValueStore | null;
  private _on: boolean;

  constructor(store: KeyValueStore | null) {
    this.store = store;
    this._on = loadSoundOn(store);
  }

  get on(): boolean {
    return this._on;
  }

  toggle(): void {
    this._on = !this._on;
    saveSoundOn(this.store, this._on);
    if (this._on) {
      this.prepare();
      this.key();
    }
  }

  /** 音の準備。ブラウザの決まりで、キーかボタンを押したときに呼ぶ。 */
  prepare(): void {
    if (!this._on) return;
    try {
      this.ctx ??= new AudioContext();
      if (this.ctx.state === "suspended") void this.ctx.resume().catch(() => {});
    } catch {
      this.ctx = null;
    }
  }

  /** キーごとの「コッ」 */
  key(): void {
    this.tone("triangle", 420, 170, 0.09, 0.045);
  }

  /** 一本の「カン」。金属らしく、半端な倍率の高い音を重ねる。熱いほど少し高い。 */
  ippon(heat: number): void {
    const base = 880 * (1 + heat * 0.06);
    this.tone("sine", base, base, 0.09, 0.5);
    this.tone("sine", base * 2.76, base * 2.76, 0.045, 0.3);
    this.tone("sine", base * 5.4, base * 5.4, 0.02, 0.14);
  }

  private tone(type: OscillatorType, from: number, to: number, volume: number, seconds: number): void {
    const ctx = this.ctx;
    if (!this._on || !ctx || ctx.state !== "running") return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t);
    osc.frequency.exponentialRampToValueAtTime(to, t + seconds);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume, t + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + seconds + 0.02);
  }
}
