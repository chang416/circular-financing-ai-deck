import * as THREE from 'three';
import gsap from 'gsap';

export interface CameraPose {
  position: [number, number, number];
  target: [number, number, number];
  fov?: number;
  parallaxStrength?: number;
}

export class CameraRig {
  private readonly camera: THREE.PerspectiveCamera;
  private readonly basePos = new THREE.Vector3(0, 3.2, 13.5);
  private readonly baseTarget = new THREE.Vector3(0, 0, 0);
  private readonly currentTarget = new THREE.Vector3(0, 0, 0);
  private readonly offsetPos = new THREE.Vector3();
  private readonly offsetTarget = new THREE.Vector3();

  private mouseX = 0;
  private mouseY = 0;
  private smoothMouseX = 0;
  private smoothMouseY = 0;
  private parallaxStrength = 0.65;
  private shakeMagnitude = 0;
  private transitionTween: gsap.core.Tween | null = null;
  private focusTween: gsap.core.Tween | null = null;
  private reducedMotion = false;

  constructor(camera: THREE.PerspectiveCamera) {
    this.camera = camera;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.addEventListener('pointermove', this.onPointerMove, { passive: true });
  }

  private onPointerMove = (e: PointerEvent): void => {
    this.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
    this.mouseY = (e.clientY / window.innerHeight) * 2 - 1;
  };

  /**
   * 透過 Catmull-Rom 曲線平滑飛越轉場至下一個鏡頭座標
   */
  public flyTo(pose: CameraPose, duration = 1.45): void {
    this.transitionTween?.kill();
    this.focusTween?.kill();

    const startPos = this.basePos.clone();
    const endPos = new THREE.Vector3(...pose.position);
    const startTarget = this.baseTarget.clone();
    const endTarget = new THREE.Vector3(...pose.target);

    // 建構帶柔和電影弧線的中繼點（避免直線穿模）
    const midPos = startPos.clone().lerp(endPos, 0.5);
    const dist = startPos.distanceTo(endPos);
    midPos.y += Math.min(2.2, dist * 0.14);
    midPos.z += Math.min(1.6, dist * 0.1);

    const curve = new THREE.CatmullRomCurve3([startPos, midPos, endPos]);
    const state = { t: 0 };
    const startFov = this.camera.fov;
    const endFov = pose.fov ?? 38;
    const startOffsetPos = this.offsetPos.clone();
    const startOffsetTarget = this.offsetTarget.clone();

    this.parallaxStrength = pose.parallaxStrength ?? 0.65;

    if (this.reducedMotion || duration <= 0.05) {
      this.basePos.copy(endPos);
      this.baseTarget.copy(endTarget);
      this.offsetPos.set(0, 0, 0);
      this.offsetTarget.set(0, 0, 0);
      this.camera.fov = endFov;
      this.camera.updateProjectionMatrix();
      return;
    }

    this.transitionTween = gsap.to(state, {
      t: 1,
      duration,
      ease: 'power3.inOut',
      onUpdate: () => {
        const p = curve.getPoint(state.t);
        this.basePos.copy(p);
        this.baseTarget.lerpVectors(startTarget, endTarget, state.t);
        this.offsetPos.lerpVectors(startOffsetPos, new THREE.Vector3(0, 0, 0), state.t);
        this.offsetTarget.lerpVectors(startOffsetTarget, new THREE.Vector3(0, 0, 0), state.t);
        this.camera.fov = THREE.MathUtils.lerp(startFov, endFov, state.t);
        this.camera.updateProjectionMatrix();
      },
    });
  }

  /**
   * 場景內互動微調焦點（例如星環案例對焦）
   */
  public setFocusOffset(
    posDelta: [number, number, number],
    targetDelta: [number, number, number],
    duration = 0.85
  ): void {
    this.focusTween?.kill();
    const state = {
      px: this.offsetPos.x,
      py: this.offsetPos.y,
      pz: this.offsetPos.z,
      tx: this.offsetTarget.x,
      ty: this.offsetTarget.y,
      tz: this.offsetTarget.z,
    };
    this.focusTween = gsap.to(state, {
      px: posDelta[0],
      py: posDelta[1],
      pz: posDelta[2],
      tx: targetDelta[0],
      ty: targetDelta[1],
      tz: targetDelta[2],
      duration: this.reducedMotion ? 0.05 : duration,
      ease: 'power2.out',
      onUpdate: () => {
        this.offsetPos.set(state.px, state.py, state.pz);
        this.offsetTarget.set(state.tx, state.ty, state.tz);
      },
    });
  }

  /**
   * 觸發細微電影衝擊震動（例如骨牌倒塌或開場 -14% 重擊）
   */
  public impulseShake(intensity = 0.22): void {
    if (this.reducedMotion) return;
    this.shakeMagnitude = Math.max(this.shakeMagnitude, intensity);
  }

  public update(elapsedTime: number, delta: number): void {
    const damp = 1 - Math.exp(-5.2 * Math.min(delta, 0.1));
    this.smoothMouseX += (this.mouseX - this.smoothMouseX) * damp;
    this.smoothMouseY += (this.mouseY - this.smoothMouseY) * damp;

    const pStrength = this.reducedMotion ? 0 : this.parallaxStrength;
    const breathX = this.reducedMotion ? 0 : Math.sin(elapsedTime * 0.45) * 0.12;
    const breathY = this.reducedMotion ? 0 : Math.cos(elapsedTime * 0.38) * 0.08;

    let shakeX = 0;
    let shakeY = 0;
    if (this.shakeMagnitude > 0.002) {
      shakeX = (Math.random() - 0.5) * this.shakeMagnitude;
      shakeY = (Math.random() - 0.5) * this.shakeMagnitude;
      this.shakeMagnitude *= Math.exp(-6.5 * Math.min(delta, 0.1));
    } else {
      this.shakeMagnitude = 0;
    }

    this.camera.position.set(
      this.basePos.x + this.offsetPos.x + this.smoothMouseX * pStrength + breathX + shakeX,
      this.basePos.y + this.offsetPos.y - this.smoothMouseY * (pStrength * 0.55) + breathY + shakeY,
      this.basePos.z + this.offsetPos.z
    );

    this.currentTarget.set(
      this.baseTarget.x + this.offsetTarget.x + this.smoothMouseX * (pStrength * 0.18),
      this.baseTarget.y + this.offsetTarget.y - this.smoothMouseY * (pStrength * 0.12),
      this.baseTarget.z + this.offsetTarget.z
    );

    this.camera.lookAt(this.currentTarget);
  }

  public dispose(): void {
    window.removeEventListener('pointermove', this.onPointerMove);
    this.transitionTween?.kill();
    this.focusTween?.kill();
  }
}
