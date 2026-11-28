/**
 * 零背景噪音・事件同步電影樂音與擬音引擎（純 Web Audio API）
 *
 * 徹底移除舊版令人不適的常駐鋸齒波／白噪音！
 * - 畫面靜止時：100% 絕對純淨安靜，無任何底噪干擾
 * - 轉場瞬間：依各幕情緒演奏優雅的鋼琴／馬林巴木琴泛音和弦，搭配極輕柔的紙張翻動氣聲
 * - 互動瞬間：每個按鍵、滑桿、骨牌倒塌、星環對焦、結界開合皆精準對齊專屬物理樂音
 */

// 12 幕專屬音樂調性動機（以純淨五聲音階／大九／小七和弦構成）
const SCENE_CHORDS: number[][] = [
  [146.83, 220.0, 261.63, 329.63],   // 01 Dm9 震撼序幕
  [164.81, 246.94, 329.63, 392.0],   // 02 Em7 宏觀巨塔
  [196.0, 246.94, 293.66, 392.0],    // 03 Gmaj 溫暖晨光小鎮
  [174.61, 220.0, 261.63, 329.63],   // 04 Fmaj7 天文星儀
  [164.81, 196.0, 246.94, 311.13],   // 05 Em(maj7) 冰山失衡張力
  [138.59, 164.81, 207.65, 246.94],  // 06 C#m7 骨牌風暴
  [185.0, 277.18, 329.63, 415.3],    // 07 F#m9 破雲與翡翠巨壩
  [220.0, 277.18, 329.63, 440.0],    // 08 A 清朗光學白室
  [246.94, 293.66, 369.99, 440.0],   // 09 Bm7 晴空齒輪覺醒
  [261.63, 329.63, 392.0, 493.88],   // 10 Cmaj7 技能紙頁與結界
  [293.66, 369.99, 440.0, 554.37],   // 11 Dmaj7 萬用匯流核心
  [261.63, 329.63, 392.0, 493.88, 587.33], // 12 Cmaj9 126頁雙環聖殿收尾
];

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private softPaperBuffer: AudioBuffer | null = null;
  private isMuted = false;
  private isUnlocked = false;

  public get muted(): boolean {
    return this.isMuted;
  }

  public get unlocked(): boolean {
    return this.isUnlocked;
  }

  public unlock(startMuted = false): void {
    this.isMuted = startMuted;
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      this.applyMuteGain(0.15);
      this.isUnlocked = true;
      return;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.compressor = this.ctx.createDynamicsCompressor();
    this.compressor.threshold.setValueAtTime(-14, this.ctx.currentTime);
    this.compressor.knee.setValueAtTime(20, this.ctx.currentTime);
    this.compressor.ratio.setValueAtTime(5, this.ctx.currentTime);

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(startMuted ? 0.0001 : 0.78, this.ctx.currentTime);

    this.compressor.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);

    // 預建 0.45 秒極柔紙張翻頁短脈衝（絕不循環播放！）
    this.softPaperBuffer = this.buildPaperImpulse(this.ctx, 0.45);
    this.isUnlocked = true;
  }

  private buildPaperImpulse(ctx: AudioContext, durationSec: number): AudioBuffer {
    const len = Math.floor(ctx.sampleRate * durationSec);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      ch[i] = (Math.random() * 2 - 1) * env * env * 0.25;
    }
    return buf;
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (!this.ctx && !muted) {
      this.unlock(false);
      return;
    }
    this.applyMuteGain(0.15);
  }

  public toggleMute(): boolean {
    this.setMuted(!this.isMuted);
    return this.isMuted;
  }

  private applyMuteGain(ramp: number): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const target = this.isMuted ? 0.0001 : 0.78;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
    this.masterGain.gain.exponentialRampToValueAtTime(target, now + ramp);
  }

  /**
   * 音樂廳級純淨柔音電鋼琴／豎琴單音（完全沒有雜訊）
   */
  private triggerPureTone(
    freq: number,
    startTime: number,
    duration = 1.6,
    volume = 0.14,
    bright = true
  ): void {
    if (!this.ctx || !this.compressor || this.isMuted) return;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, startTime);
    osc2.frequency.setValueAtTime(freq * 2.0, startTime);

    const g1 = this.ctx.createGain();
    const g2 = this.ctx.createGain();

    g1.gain.setValueAtTime(0.0001, startTime);
    g1.gain.linearRampToValueAtTime(volume, startTime + 0.018);
    g1.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    g2.gain.setValueAtTime(0.0001, startTime);
    g2.gain.linearRampToValueAtTime(volume * (bright ? 0.22 : 0.08), startTime + 0.012);
    g2.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 0.42);

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(bright ? 2600 : 1200, startTime);
    lp.frequency.exponentialRampToValueAtTime(520, startTime + duration);

    osc1.connect(g1);
    osc2.connect(g2);
    g1.connect(lp);
    g2.connect(lp);
    lp.connect(this.compressor);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.04);
    osc2.stop(startTime + duration + 0.04);
  }

  /**
   * 場景換場：極短紙張翻頁氣流 + 該幕專屬豎琴／鋼琴分解和弦
   */
  public transitionToScene(sceneIndex: number, playAudio = true): void {
    if (!this.ctx || !playAudio || this.isMuted) return;
    const now = this.ctx.currentTime;
    const notes = SCENE_CHORDS[sceneIndex] ?? SCENE_CHORDS[0];

    // 1. 極細微紙張翻轉聲（僅 0.28 秒，如翻開厚重畫冊）
    this.playPaperTurn(0.08);

    // 2. 優雅分解和弦琶音（每音隔 75ms，隨場景情緒展現色彩）
    const isBright = sceneIndex === 2 || sceneIndex >= 7;
    notes.forEach((freq, i) => {
      this.triggerPureTone(freq, now + 0.04 + i * 0.075, 1.85, 0.11 / (1 + i * 0.12), isBright);
    });
  }

  /**
   * 極短、溫潤的紙張翻動／鏡頭穿梭氣聲（絕非持續白噪音）
   */
  public playPaperTurn(volume = 0.09): void {
    if (!this.ctx || !this.compressor || !this.softPaperBuffer || this.isMuted) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.softPaperBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(1.4, now);
    filter.frequency.setValueAtTime(620, now);
    filter.frequency.exponentialRampToValueAtTime(1450, now + 0.22);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(volume, now);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.compressor);
    src.start(now);
  }

  /**
   * 電影定音鼓／重擊共鳴（用於第 01 幕投影片崩裂與第 12 幕彩蛋揭曉）
   */
  public playSubImpact(intensity = 0.9): void {
    if (!this.ctx || !this.compressor || this.isMuted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(98, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + 0.42);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.32 * intensity, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);

    osc.connect(g);
    g.connect(this.compressor);
    osc.start(now);
    osc.stop(now + 0.9);
  }

  /**
   * 互動事件清脆樂音回饋
   */
  public playChime(freq = 587.33, bright = true): void {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    this.triggerPureTone(freq, now, 1.1, 0.13, bright);
    this.triggerPureTone(freq * 1.5, now + 0.055, 0.95, 0.07, bright);
  }

  /**
   * 精密鐘錶／按鈕輕觸回饋音
   */
  public playTick(pitch = 660): void {
    if (!this.ctx || this.isMuted) return;
    this.triggerPureTone(pitch, this.ctx.currentTime, 0.18, 0.08, true);
  }

  /**
   * 巨型木石骨牌連環倒塌物理合成音（越後面的牌越高大，音調越低沉厚重！）
   */
  public playDominoCascade(count = 5): void {
    if (!this.ctx || !this.compressor || this.isMuted) return;
    const base = this.ctx.currentTime;
    for (let i = 0; i < count; i++) {
      const t = base + i * 0.21;
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      const f = 210 - i * 28;
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 0.36, t + 0.18);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.18 + i * 0.035, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);

      osc.connect(g);
      g.connect(this.compressor);
      osc.start(t);
      osc.stop(t + 0.3);
    }
  }

  /**
   * 低調克制的警告雙音（用於分店沒人／Turbo 卸除防線）
   */
  public playAlertDouble(): void {
    if (!this.ctx || this.isMuted) return;
    const now = this.ctx.currentTime;
    this.triggerPureTone(311.13, now, 0.45, 0.14, false);
    this.triggerPureTone(233.08, now + 0.14, 0.75, 0.15, false);
  }

  public dispose(): void {
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}
