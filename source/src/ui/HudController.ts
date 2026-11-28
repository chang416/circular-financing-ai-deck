import { SCENES_META } from '../data/deckData';
import { SceneManager } from '../scenes/SceneManager';
import { AudioEngine } from '../engine/AudioEngine';
import { OverlayRenderer } from './OverlayRenderer';

/**
 * 電影級節拍與播放控制器（v3）
 * - 支援「逐拍推進（Beat-by-Beat）」：按 → 先推進本幕下一個敘事節拍與 3D 動作，最後一拍才切下一幕
 * - 取消雜亂的 300 字黑框筆記抽屜，改以清晰優雅的「電影口語字幕（C 鍵開關）」＋可選「本幕數據核對（D 鍵）」
 */
export class HudController {
  private readonly sceneManager: SceneManager;
  private readonly audio: AudioEngine;
  private readonly overlay: OverlayRenderer;

  private readonly chrome = document.getElementById('hud-chrome')!;
  private readonly actLabel = document.getElementById('hud-act-label')!;
  private readonly counter = document.getElementById('hud-counter')!;
  private readonly progressFill = document.getElementById('hud-progress-fill')!;
  private readonly autoplayBar = document.getElementById('hud-autoplay-bar')!;
  private readonly dotsContainer = document.getElementById('hud-dots')!;

  private readonly subtitleBox = document.getElementById('cinema-subtitle')!;
  private readonly subtitleTag = document.getElementById('subtitle-beat-tag')!;
  private readonly subtitleText = document.getElementById('subtitle-text')!;

  private readonly factsPopover = document.getElementById('facts-popover')!;
  private readonly factsTitle = document.getElementById('facts-title')!;
  private readonly factsList = document.getElementById('facts-list')!;

  private readonly btnSubtitle = document.getElementById('btn-subtitle')!;
  private readonly btnFacts = document.getElementById('btn-facts')!;
  private readonly btnCloseFacts = document.getElementById('btn-close-facts')!;
  private readonly btnAutoplay = document.getElementById('btn-autoplay')!;
  private readonly btnAudio = document.getElementById('btn-audio')!;
  private readonly btnFullscreen = document.getElementById('btn-fullscreen')!;
  private readonly btnPrev = document.getElementById('btn-prev')!;
  private readonly btnNext = document.getElementById('btn-next')!;

  private dotButtons: HTMLButtonElement[] = [];
  private idleTimer: number | null = null;
  private wheelCooldown = 0;
  private isStarted = false;
  private subtitleVisible = true;
  private currentBeatIdx = 0;
  private autoplayActive = false;
  private autoplayElapsed = 0;

  constructor(sceneManager: SceneManager, audio: AudioEngine, overlay: OverlayRenderer) {
    this.sceneManager = sceneManager;
    this.audio = audio;
    this.overlay = overlay;

    this.overlay.setSpokenOverrideHandler((text) => {
      this.subtitleText.textContent = text;
    });

    this.buildDots();
    this.bindButtons();
    this.bindKeysAndWheel();
    this.bindIdle();

    this.sceneManager.onSceneChange((idx) => {
      this.currentBeatIdx = 0;
      this.syncScene(idx);
      this.overlay.renderScene(idx, 0);
      this.applyBeat(idx, 0, false);
      this.autoplayElapsed = 0;
      if (this.isStarted) this.resetIdle();
    });
  }

  public showHud(): void {
    this.isStarted = true;
    this.chrome.classList.remove('is-hidden');
    this.subtitleBox.classList.toggle('is-hidden', !this.subtitleVisible);
    this.syncAudioUi();
    this.resetIdle();
  }

  private buildDots(): void {
    this.dotsContainer.innerHTML = '';
    this.dotButtons = SCENES_META.map((m, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'hud-dot';
      btn.title = `${m.code}｜${m.shortTitle}`;
      btn.setAttribute('aria-label', `跳至第 ${m.code} 幕：${m.shortTitle}`);
      btn.addEventListener('click', () => {
        this.audio.playTick(640);
        this.sceneManager.goTo(idx);
      });
      this.dotsContainer.appendChild(btn);
      return btn;
    });
  }

  private syncScene(idx: number): void {
    const meta = SCENES_META[idx];
    this.actLabel.textContent = `${meta.code} · ${meta.actLabel}｜${meta.shortTitle}`;
    this.counter.textContent = `${meta.code} / 12`;

    // 填充本幕原始數據核對清單（乾淨條列，絕不塞 300 字牆）
    this.factsTitle.textContent = `第 ${meta.code} 幕數據核對 — ${meta.shortTitle}`;
    this.factsList.innerHTML = meta.facts.map((f) => `<li>${f}</li>`).join('');

    const pct = (idx / (SCENES_META.length - 1)) * 100;
    this.progressFill.style.width = `${pct}%`;

    this.dotButtons.forEach((d, i) => {
      d.classList.toggle('is-active', i === idx);
      d.classList.toggle('is-passed', i < idx);
    });
  }

  private applyBeat(sceneIdx: number, beatIdx: number, dispatch3D = true): void {
    const meta = SCENES_META[sceneIdx];
    const beat = meta?.beats[beatIdx];
    if (!meta || !beat) return;

    this.currentBeatIdx = beatIdx;
    this.subtitleTag.textContent = `${meta.code} · ${beatIdx + 1}/${meta.beats.length}`;
    this.subtitleText.textContent = beat.spoken;

    this.overlay.syncControlForBeat(sceneIdx, beatIdx);
    if (dispatch3D && beat.action) {
      this.sceneManager.dispatchAction(beat.action, beat.payload);
    }
  }

  private bindButtons(): void {
    this.btnPrev.addEventListener('click', () => this.step(-1));
    this.btnNext.addEventListener('click', () => this.step(1));
    this.btnSubtitle.addEventListener('click', () => this.toggleSubtitle());
    this.btnFacts.addEventListener('click', () => this.toggleFacts());
    this.btnCloseFacts.addEventListener('click', () => this.toggleFacts(false));
    this.btnAutoplay.addEventListener('click', () => this.toggleAutoplay());
    this.btnAudio.addEventListener('click', () => this.toggleAudio());
    this.btnFullscreen.addEventListener('click', () => this.toggleFullscreen());
  }

  private bindKeysAndWheel(): void {
    window.addEventListener('keydown', (e) => {
      if (!this.isStarted) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
          e.preventDefault();
          document.getElementById('boring-slide-gate')?.click();
        }
        return;
      }

      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') return;
      }

      this.resetIdle();
      const k = e.key.toLowerCase();

      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {
        e.preventDefault();
        this.step(1);
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        this.step(-1);
      } else if (k === 'c' || k === 'n') {
        e.preventDefault();
        this.toggleSubtitle();
      } else if (k === 'd') {
        e.preventDefault();
        this.toggleFacts();
      } else if (k === 'a') {
        e.preventDefault();
        this.toggleAutoplay();
      } else if (k === 'r') {
        e.preventDefault();
        this.replayCurrent();
      } else if (k === 'm') {
        e.preventDefault();
        this.toggleAudio();
      } else if (k === 'f') {
        e.preventDefault();
        this.toggleFullscreen();
      } else if (e.key === 'Escape' && !this.factsPopover.hidden) {
        this.toggleFacts(false);
      }
    });

    window.addEventListener(
      'wheel',
      (e) => {
        if (!this.isStarted || !this.factsPopover.hidden) return;
        const now = performance.now();
        if (now < this.wheelCooldown || Math.abs(e.deltaY) < 28) return;
        this.wheelCooldown = now + 640;
        this.resetIdle();
        this.step(e.deltaY > 0 ? 1 : -1);
      },
      { passive: true }
    );
  }

  private bindIdle(): void {
    const wake = () => {
      if (this.isStarted) this.resetIdle();
    };
    window.addEventListener('pointermove', wake, { passive: true });
    window.addEventListener('pointerdown', wake, { passive: true });
  }

  private resetIdle(): void {
    this.chrome.classList.remove('is-idle');
    if (this.idleTimer !== null) window.clearTimeout(this.idleTimer);
    this.idleTimer = window.setTimeout(() => {
      if (this.isStarted && this.factsPopover.hidden) {
        this.chrome.classList.add('is-idle');
      }
    }, 3200);
  }

  /** 逐拍推進（先走完本幕節拍，再平滑飛入下一幕） */
  public step(delta: number): void {
    const sIdx = this.sceneManager.currentIndex;
    const meta = SCENES_META[sIdx];
    if (!meta) return;

    if (delta > 0) {
      if (this.currentBeatIdx + 1 < meta.beats.length) {
        this.applyBeat(sIdx, this.currentBeatIdx + 1, true);
        this.autoplayElapsed = 0;
        return;
      }
      if (sIdx + 1 < this.sceneManager.totalScenes) {
        this.sceneManager.goTo(sIdx + 1);
      }
    } else {
      if (this.currentBeatIdx > 0) {
        this.applyBeat(sIdx, this.currentBeatIdx - 1, true);
        this.autoplayElapsed = 0;
        return;
      }
      if (sIdx - 1 >= 0) {
        this.sceneManager.goTo(sIdx - 1);
      }
    }
  }

  public toggleSubtitle(force?: boolean): void {
    this.subtitleVisible = force !== undefined ? force : !this.subtitleVisible;
    this.subtitleBox.classList.toggle('is-hidden', !this.subtitleVisible);
    this.btnSubtitle.classList.toggle('is-active', this.subtitleVisible);
    this.btnSubtitle.setAttribute('aria-pressed', String(this.subtitleVisible));
    this.audio.playTick(this.subtitleVisible ? 660 : 480);
  }

  public toggleFacts(force?: boolean): void {
    const open = force !== undefined ? force : this.factsPopover.hidden;
    this.factsPopover.hidden = !open;
    this.btnFacts.classList.toggle('is-active', open);
    this.btnFacts.setAttribute('aria-pressed', String(open));
    this.audio.playTick(open ? 680 : 500);
  }

  public toggleAutoplay(): void {
    this.autoplayActive = !this.autoplayActive;
    this.autoplayElapsed = 0;
    this.btnAutoplay.classList.toggle('is-active', this.autoplayActive);
    this.btnAutoplay.setAttribute('aria-pressed', String(this.autoplayActive));
    this.autoplayBar.style.opacity = this.autoplayActive ? '1' : '0';
    this.autoplayBar.style.width = '0%';
    this.audio.playTick(this.autoplayActive ? 740 : 480);
  }

  public replayCurrent(): void {
    this.autoplayElapsed = 0;
    this.currentBeatIdx = 0;
    this.sceneManager.replayCurrent();
    this.applyBeat(this.sceneManager.currentIndex, 0, false);
    this.overlay.replayAnimations();
  }

  public toggleAudio(): void {
    this.audio.toggleMute();
    this.syncAudioUi();
  }

  private syncAudioUi(): void {
    const on = !this.audio.muted;
    this.btnAudio.textContent = on ? '音效' : '靜音';
    this.btnAudio.classList.toggle('is-active', on);
    this.btnAudio.setAttribute('aria-pressed', String(on));
  }

  public toggleFullscreen(): void {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  public update(delta: number): void {
    if (!this.autoplayActive || !this.isStarted) return;
    const idx = this.sceneManager.currentIndex;
    const meta = SCENES_META[idx];
    if (!meta) return;

    const beatDur = meta.durationSec / meta.beats.length;
    this.autoplayElapsed += delta;
    this.autoplayBar.style.width = `${Math.min(1, this.autoplayElapsed / beatDur) * 100}%`;
    if (this.autoplayElapsed >= beatDur) {
      this.autoplayElapsed = 0;
      const isLastBeatOfLastScene =
        idx === SCENES_META.length - 1 && this.currentBeatIdx === meta.beats.length - 1;
      if (isLastBeatOfLastScene) {
        this.toggleAutoplay();
      } else {
        this.step(1);
      }
    }
  }
}
