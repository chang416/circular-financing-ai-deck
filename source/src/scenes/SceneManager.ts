import * as THREE from 'three';
import gsap from 'gsap';
import { PresentationRenderer } from '../engine/Renderer';
import { CameraRig } from '../engine/CameraRig';
import { AudioEngine } from '../engine/AudioEngine';
import { SceneModule, SpatialAnchor } from './types';
import { createMaterialPalette } from './sharedMaterials';
import {
  createScene01Crash,
  createScene02Foundation,
  createScene03Bakery,
  createScene04Constellation,
} from './act1Scenes';
import {
  createScene05Scale,
  createScene06Domino,
  createScene07Taiwan,
  createScene08Practice,
} from './act1RiskScenes';
import {
  createScene09Agent,
  createScene10SkillSandbox,
  createScene11Mcp,
  createScene12Finale,
} from './act2Scenes';

export class SceneManager {
  public readonly scenes: SceneModule[] = [];
  private readonly engine: PresentationRenderer;
  private readonly cameraRig: CameraRig;
  private readonly audio: AudioEngine;
  private readonly spatialRoot: HTMLElement;

  private currentIdx = -1;
  private transitionLock = false;
  private onSceneChangeCallbacks: Array<(idx: number) => void> = [];
  private activeLabelNodes: Array<{
    anchor: SpatialAnchor;
    el: HTMLElement;
    titleEl: HTMLElement;
    subEl: HTMLElement;
    lastLabel: string;
    lastSub: string;
    lastColor: string;
  }> = [];
  private readonly projVec = new THREE.Vector3();

  constructor(
    engine: PresentationRenderer,
    cameraRig: CameraRig,
    audio: AudioEngine,
    spatialRoot: HTMLElement
  ) {
    this.engine = engine;
    this.cameraRig = cameraRig;
    this.audio = audio;
    this.spatialRoot = spatialRoot;

    const mats = createMaterialPalette();
    this.scenes = [
      createScene01Crash(mats),
      createScene02Foundation(mats),
      createScene03Bakery(mats),
      createScene04Constellation(mats),
      createScene05Scale(mats),
      createScene06Domino(mats),
      createScene07Taiwan(mats),
      createScene08Practice(mats),
      createScene09Agent(mats),
      createScene10SkillSandbox(mats),
      createScene11Mcp(mats),
      createScene12Finale(mats),
    ];

    this.scenes.forEach((s) => {
      s.group.visible = false;
      this.engine.scene.add(s.group);
    });
  }

  public get currentIndex(): number {
    return this.currentIdx;
  }

  public get totalScenes(): number {
    return this.scenes.length;
  }

  public onSceneChange(cb: (idx: number) => void): void {
    this.onSceneChangeCallbacks.push(cb);
  }

  private services() {
    return {
      audio: this.audio,
      cameraRig: this.cameraRig,
      transitionWorld: (mood: SceneModule['mood'], duration?: number) =>
        this.engine.transitionWorld(mood, duration),
    };
  }

  private rebuildSpatialLabels(scene: SceneModule): void {
    this.spatialRoot.innerHTML = '';
    this.activeLabelNodes = [];
    const anchors = scene.spatialAnchors ?? [];
    anchors.forEach((anchor) => {
      const el = document.createElement('div');
      el.className = 'sp-callout';
      const color = anchor.color ?? '#cfa04c';
      el.style.setProperty('--sp-accent', color);

      const dot = document.createElement('span');
      dot.className = 'sp-callout__dot';

      const body = document.createElement('span');
      body.className = 'sp-callout__body';

      const titleEl = document.createElement('strong');
      titleEl.textContent = anchor.label;
      const subEl = document.createElement('small');
      subEl.textContent = anchor.sub ?? '';
      if (!anchor.sub) subEl.style.display = 'none';

      body.append(titleEl, subEl);
      el.append(dot, body);
      this.spatialRoot.appendChild(el);

      this.activeLabelNodes.push({
        anchor,
        el,
        titleEl,
        subEl,
        lastLabel: anchor.label,
        lastSub: anchor.sub ?? '',
        lastColor: color,
      });
    });
  }

  public goTo(nextIdx: number, options?: { immediate?: boolean; skipSound?: boolean }): void {
    const clamped = Math.max(0, Math.min(this.scenes.length - 1, nextIdx));
    if (clamped === this.currentIdx && !options?.immediate) return;
    if (this.transitionLock && !options?.immediate) return;

    const prevScene = this.currentIdx >= 0 ? this.scenes[this.currentIdx] : null;
    const nextScene = this.scenes[clamped];
    const dir = clamped >= this.currentIdx ? 1 : -1;

    this.currentIdx = clamped;
    this.transitionLock = true;
    window.setTimeout(() => {
      this.transitionLock = false;
    }, 360);

    // 離場空間流暢退後消散
    if (prevScene && prevScene !== nextScene) {
      prevScene.exit();
      gsap.killTweensOf(prevScene.group.position);
      gsap.killTweensOf(prevScene.group.scale);
      gsap.to(prevScene.group.position, { z: dir * 7.8, duration: 0.68, ease: 'power2.in' });
      gsap.to(prevScene.group.scale, {
        x: 0.72,
        y: 0.72,
        z: 0.72,
        duration: 0.68,
        ease: 'power2.in',
        onComplete: () => {
          if (this.currentIdx !== prevScene.id) {
            prevScene.group.visible = false;
            prevScene.group.position.set(0, 0, 0);
            prevScene.group.scale.set(1, 1, 1);
          }
        },
      });
    }

    // 進場空間自深處推進
    gsap.killTweensOf(nextScene.group.position);
    gsap.killTweensOf(nextScene.group.scale);
    nextScene.group.visible = true;
    if (options?.immediate) {
      nextScene.group.position.set(0, 0, 0);
      nextScene.group.scale.set(1, 1, 1);
    } else {
      nextScene.group.position.set(0, 0, -dir * 6.5);
      nextScene.group.scale.set(0.86, 0.86, 0.86);
      gsap.to(nextScene.group.position, { z: 0, duration: 1.05, ease: 'power3.out' });
      gsap.to(nextScene.group.scale, { x: 1, y: 1, z: 1, duration: 1.05, ease: 'power3.out' });
    }

    this.engine.transitionWorld(nextScene.mood, options?.immediate ? 0.08 : 1.25);
    this.cameraRig.flyTo(nextScene.cameraPose, options?.immediate ? 0.05 : 1.35);
    this.audio.transitionToScene(clamped, !options?.skipSound && !options?.immediate);

    this.rebuildSpatialLabels(nextScene);
    nextScene.enter(this.services());
    this.onSceneChangeCallbacks.forEach((cb) => cb(clamped));
  }

  public replayCurrent(): void {
    if (this.currentIdx < 0) return;
    const s = this.scenes[this.currentIdx];
    s.exit();
    this.cameraRig.flyTo(s.cameraPose, 1.0);
    s.enter(this.services());
    this.audio.transitionToScene(this.currentIdx, true);
  }

  public dispatchAction(action: string, payload?: unknown): void {
    if (this.currentIdx < 0) return;
    this.scenes[this.currentIdx].handleAction?.(action, payload, this.services());
  }

  public update(elapsed: number, delta: number): void {
    if (this.currentIdx < 0) return;
    const current = this.scenes[this.currentIdx];
    current.update(elapsed, delta);

    const w = window.innerWidth;
    const h = window.innerHeight;
    for (const item of this.activeLabelNodes) {
      // 若場景動態修改標籤文案或顏色，即時同步（杜絕狀態與文案自相矛盾！）
      if (item.anchor.label !== item.lastLabel) {
        item.titleEl.textContent = item.anchor.label;
        item.lastLabel = item.anchor.label;
      }
      const nextSub = item.anchor.sub ?? '';
      if (nextSub !== item.lastSub) {
        item.subEl.textContent = nextSub;
        item.subEl.style.display = nextSub ? '' : 'none';
        item.lastSub = nextSub;
      }
      const nextCol = item.anchor.color ?? '#cfa04c';
      if (nextCol !== item.lastColor) {
        item.el.style.setProperty('--sp-accent', nextCol);
        item.lastColor = nextCol;
      }

      if (item.anchor.active === false) {
        item.el.style.opacity = '0';
        continue;
      }

      item.anchor.object.updateWorldMatrix(true, false);
      this.projVec.set(0, 0, 0);
      item.anchor.object.localToWorld(this.projVec);
      if (item.anchor.offset) {
        this.projVec.x += item.anchor.offset[0];
        this.projVec.y += item.anchor.offset[1];
        this.projVec.z += item.anchor.offset[2];
      }
      this.projVec.project(this.engine.camera);
      const visible =
        this.projVec.z < 1 &&
        this.projVec.x > -0.94 &&
        this.projVec.x < 0.94 &&
        this.projVec.y > -0.78 &&
        this.projVec.y < 0.84;

      if (visible) {
        const sx = (this.projVec.x * 0.5 + 0.5) * w;
        const sy = (-this.projVec.y * 0.5 + 0.5) * h;
        item.el.style.opacity = '1';
        item.el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
      } else {
        item.el.style.opacity = '0';
      }
    }
  }
}
