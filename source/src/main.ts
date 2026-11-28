import * as THREE from 'three';
import gsap from 'gsap';
import './style.css';
import { PresentationRenderer } from './engine/Renderer';
import { CameraRig } from './engine/CameraRig';
import { AudioEngine } from './engine/AudioEngine';
import { SceneManager } from './scenes/SceneManager';
import { OverlayRenderer } from './ui/OverlayRenderer';
import { HudController } from './ui/HudController';

function bootstrap(): void {
  const canvas = document.getElementById('webgl-canvas') as HTMLCanvasElement | null;
  const overlayEl = document.getElementById('stage-overlay') as HTMLElement | null;
  const spatialEl = document.getElementById('spatial-labels') as HTMLElement | null;
  const boringGate = document.getElementById('boring-slide-gate') as HTMLElement | null;
  const boringFrame = document.getElementById('boring-frame') as HTMLElement | null;
  const boringH1 = document.getElementById('boring-h1') as HTMLElement | null;
  const mutedBtn = document.getElementById('btn-enter-muted') as HTMLButtonElement | null;

  if (!canvas || !overlayEl || !spatialEl) {
    throw new Error('缺少必要的 3D 渲染畫布或排版節點');
  }

  const engine = new PresentationRenderer(canvas);
  const cameraRig = new CameraRig(engine.camera);
  const audio = new AudioEngine();
  const sceneManager = new SceneManager(engine, cameraRig, audio, spatialEl);
  const overlay = new OverlayRenderer(overlayEl, sceneManager, audio);
  const hud = new HudController(sceneManager, audio, overlay);

  // 預先準備第 01 幕真實鏡面鹽湖與十層樓紙牆，潛藏在 100% 素白無聊投影片背後
  sceneManager.goTo(0, { immediate: true, skipSound: true });
  overlayEl.style.opacity = '0';

  let entered = false;

  const breakTheBoringSlide = (startMuted: boolean) => {
    if (entered) return;
    entered = true;

    audio.unlock(startMuted);
    if (!startMuted) {
      audio.playTick(580);
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !boringGate) {
      boringGate?.classList.add('is-dismissed');
      overlayEl.style.opacity = '1';
      hud.showHud();
      sceneManager.replayCurrent();
      overlay.replayAnimations();
      return;
    }

    // 打破第四面牆兩拍演出：
    // 1) 瞬間浮現藍色簡報選取框與 6 個控制點，標題換成「這張投影片，講不清楚錢去哪了。」
    // 2) 520ms 後同一張白紙直接半透明融合淡出，露出身後 10 層樓高、倒映在鹽湖上的實體紙牆！
    boringFrame?.classList.add('is-selected');
    if (boringH1) {
      boringH1.textContent = '這張投影片，講不清楚錢去哪了。';
    }

    gsap
      .timeline()
      .to(boringGate, {
        opacity: 0,
        scale: 1.04,
        duration: 0.9,
        delay: 0.48,
        ease: 'power3.inOut',
        onStart: () => {
          if (!startMuted) {
            audio.playSubImpact(0.75);
            audio.playPaperTurn(0.12);
          }
          overlayEl.style.transition = 'opacity 0.65s ease';
          overlayEl.style.opacity = '1';
          hud.showHud();
          sceneManager.replayCurrent();
          overlay.replayAnimations();
        },
        onComplete: () => {
          boringGate.classList.add('is-dismissed');
        },
      });
  };

  mutedBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    breakTheBoringSlide(true);
  });

  boringGate?.addEventListener('click', () => {
    breakTheBoringSlide(false);
  });

  const clock = new THREE.Clock();
  const tick = () => {
    requestAnimationFrame(tick);
    const delta = Math.min(clock.getDelta(), 0.1);
    const elapsed = clock.getElapsedTime();

    cameraRig.update(elapsed, delta);
    sceneManager.update(elapsed, delta);
    hud.update(delta);
    engine.render(elapsed);
  };
  tick();

  window.addEventListener('beforeunload', () => {
    cameraRig.dispose();
    audio.dispose();
    engine.dispose();
  });
}

bootstrap();
