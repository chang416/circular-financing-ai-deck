import * as THREE from 'three';
import gsap from 'gsap';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import {
  createAtmosphericSkyMaterial,
  createPlanarMirrorWaterMaterial,
  CinematicFilmShader,
} from './ShaderLib';

export interface WorldMood {
  theme: 'light' | 'dark';
  skyTop: string;
  skyMid: string;
  skyHorizon: string;
  sunDir: [number, number, number];
  sunColor: string;
  sunIntensity: number;
  fogHex: string;
  fogDensity: number;
  waterDeep: string;
  waterReflect: string;
  waterWaveAmp: number;
  waterSaltAmount?: number;
  waterReflectStrength?: number;
  waterOpacity?: number;
  waterY: number;
  shadowOpacity?: number;
  keyColor: string;
  keyIntensity: number;
  fillColor: string;
  fillIntensity: number;
  rimColor: string;
  rimIntensity: number;
  bloomStrength: number;
}

/**
 * 電影級全幅世界渲染引擎（v3）
 * - AgXToneMapping：色階溫潤精準，徹底消除白紙發爆與塑膠螢光感
 * - 即時平面鏡面反射 Pass（reflectionRT + mirrorCamera + 水平裁剪面）：
 *   建築、紙牆文字、人物剪影、冰山、骨牌真正在鏡面鹽湖與海面上倒映
 * - 實體接影層（ShadowMaterial）：讓站立人物與建築落地有接觸陰影，告別懸浮貼紙感
 */
export class PresentationRenderer {
  public readonly renderer: THREE.WebGLRenderer;
  public readonly scene: THREE.Scene;
  public readonly camera: THREE.PerspectiveCamera;
  public readonly composer: EffectComposer;
  public readonly bloomPass: UnrealBloomPass;
  public readonly filmPass: ShaderPass;
  public readonly keyLight: THREE.DirectionalLight;
  public readonly fillLight: THREE.DirectionalLight;
  public readonly rimLight: THREE.SpotLight;

  private readonly pmremGenerator: THREE.PMREMGenerator;
  private readonly envRT: THREE.WebGLRenderTarget;
  private readonly reflectionRT: THREE.WebGLRenderTarget;
  private readonly mirrorCamera: THREE.PerspectiveCamera;
  private readonly reflectionClipPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

  private readonly skyMesh: THREE.Mesh;
  private readonly skyMat: THREE.ShaderMaterial;
  private readonly waterMesh: THREE.Mesh;
  private readonly waterMat: THREE.ShaderMaterial;
  private readonly shadowPlane: THREE.Mesh;
  private readonly shadowMat: THREE.ShadowMaterial;
  private readonly fog: THREE.FogExp2;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.AgXToneMapping;
    this.renderer.toneMappingExposure = 1.04;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.localClippingEnabled = true;

    this.scene = new THREE.Scene();
    this.fog = new THREE.FogExp2('#ebd4bc', 0.0085);
    this.scene.fog = this.fog;

    this.camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 520);
    this.camera.position.set(0, 2.0, 11.8);

    this.mirrorCamera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 520);

    // 1. 攝影棚物理環境反射
    this.pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.pmremGenerator.compileEquirectangularShader();
    this.envRT = this.pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;
    this.scene.environmentIntensity = 0.82;

    // 2. 即時平面鏡面反射 RenderTarget（半解析度雙線性取樣，兼顧 60fps 與絲滑倒影）
    const rw = Math.max(512, Math.floor(window.innerWidth * 0.55));
    const rh = Math.max(288, Math.floor(window.innerHeight * 0.55));
    this.reflectionRT = new THREE.WebGLRenderTarget(rw, rh, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      type: THREE.HalfFloatType,
      depthBuffer: true,
    });

    // 3. 大氣天幕穹頂（420m 超大半徑包覆無縫大水面）
    this.skyMat = createAtmosphericSkyMaterial();
    this.skyMesh = new THREE.Mesh(new THREE.SphereGeometry(420, 48, 32), this.skyMat);
    this.skyMesh.frustumCulled = false;
    this.scene.add(this.skyMesh);

    // 4. 鏡面鹽湖／水面（600x600 超大無縫延展至天際線，徹底消滅所有俯視橫切線！）
    this.waterMat = createPlanarMirrorWaterMaterial(this.reflectionRT.texture);
    this.waterMesh = new THREE.Mesh(new THREE.PlaneGeometry(600, 600, 96, 96), this.waterMat);
    this.waterMesh.rotation.x = -Math.PI / 2;
    this.waterMesh.position.y = -2.2;
    this.waterMesh.renderOrder = 2;
    this.scene.add(this.waterMesh);

    // 5. 實體接影地坪層（極柔和透明接觸陰影）
    this.shadowMat = new THREE.ShadowMaterial({ opacity: 0.18, depthWrite: false });
    this.shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), this.shadowMat);
    this.shadowPlane.rotation.x = -Math.PI / 2;
    this.shadowPlane.position.y = -2.195;
    this.shadowPlane.receiveShadow = true;
    this.shadowPlane.renderOrder = 3;
    this.scene.add(this.shadowPlane);

    // 6. 電影三點布光（精準陰影偏移杜絕任何 Shadow Acne 鋸齒條紋！）
    const hemi = new THREE.HemisphereLight('#fff4e4', '#334052', 0.44);
    this.scene.add(hemi);

    this.keyLight = new THREE.DirectionalLight('#fff2dc', 2.25);
    this.keyLight.position.set(12, 18, 12);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.set(2048, 2048);
    this.keyLight.shadow.camera.near = 2;
    this.keyLight.shadow.camera.far = 55;
    this.keyLight.shadow.camera.left = -16;
    this.keyLight.shadow.camera.right = 16;
    this.keyLight.shadow.camera.top = 16;
    this.keyLight.shadow.camera.bottom = -16;
    this.keyLight.shadow.bias = -0.0009;
    this.keyLight.shadow.normalBias = 0.048;
    this.keyLight.shadow.radius = 3.5;
    this.scene.add(this.keyLight);

    this.fillLight = new THREE.DirectionalLight('#9dbbe8', 0.78);
    this.fillLight.position.set(-14, 9, 10);
    this.scene.add(this.fillLight);

    this.rimLight = new THREE.SpotLight('#e8aa48', 26, 65, Math.PI * 0.36, 0.78, 1.35);
    this.rimLight.position.set(0, 12, -16);
    this.rimLight.target.position.set(0, 0, 0);
    this.scene.add(this.rimLight, this.rimLight.target);

    // 7. 克制電影級後製管線（極高 threshold 避免任何白紙／介面邊緣發暈）
    const rt = new THREE.WebGLRenderTarget(window.innerWidth, window.innerHeight, {
      samples: 4,
      type: THREE.HalfFloatType,
    });
    this.composer = new EffectComposer(this.renderer, rt);
    this.composer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.composer.setSize(window.innerWidth, window.innerHeight);

    this.composer.addPass(new RenderPass(this.scene, this.camera));

    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      0.16,
      0.4,
      1.08
    );
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(new OutputPass());

    this.filmPass = new ShaderPass(CinematicFilmShader);
    this.composer.addPass(this.filmPass);

    window.addEventListener('resize', this.handleResize);
  }

  public transitionWorld(mood: WorldMood, duration = 1.35): void {
    document.body.classList.toggle('theme-light', mood.theme === 'light');
    document.body.classList.toggle('theme-dark', mood.theme === 'dark');

    const tweenColor = (c: THREE.Color, hex: string) => {
      const target = new THREE.Color(hex);
      gsap.to(c, { r: target.r, g: target.g, b: target.b, duration, ease: 'power2.inOut' });
    };

    tweenColor(this.skyMat.uniforms.uTopColor.value, mood.skyTop);
    tweenColor(this.skyMat.uniforms.uMidColor.value, mood.skyMid);
    tweenColor(this.skyMat.uniforms.uHorizonColor.value, mood.skyHorizon);
    tweenColor(this.skyMat.uniforms.uSunColor.value, mood.sunColor);

    const sunVec = new THREE.Vector3(...mood.sunDir).normalize();
    gsap.to(this.skyMat.uniforms.uSunDir.value, { x: sunVec.x, y: sunVec.y, z: sunVec.z, duration });
    gsap.to(this.waterMat.uniforms.uSunDir.value, { x: sunVec.x, y: sunVec.y, z: sunVec.z, duration });
    gsap.to(this.skyMat.uniforms.uSunIntensity, { value: mood.sunIntensity, duration });
    gsap.to(this.waterMat.uniforms.uSunIntensity, { value: mood.sunIntensity, duration });

    tweenColor(this.fog.color, mood.fogHex);
    gsap.to(this.fog, { density: mood.fogDensity, duration, ease: 'power2.inOut' });

    tweenColor(this.waterMat.uniforms.uDeepColor.value, mood.waterDeep);
    tweenColor(this.waterMat.uniforms.uReflectColor.value, mood.waterReflect);
    tweenColor(this.waterMat.uniforms.uHorizonColor.value, mood.skyHorizon);
    tweenColor(this.waterMat.uniforms.uSunColor.value, mood.sunColor);
    gsap.to(this.waterMat.uniforms.uWaveAmp, { value: mood.waterWaveAmp, duration });
    gsap.to(this.waterMat.uniforms.uSaltAmount, { value: mood.waterSaltAmount ?? 0.0, duration });
    gsap.to(this.waterMat.uniforms.uReflectStrength, {
      value: mood.waterReflectStrength ?? 0.78,
      duration,
    });
    gsap.to(this.waterMat.uniforms.uOpacity, { value: mood.waterOpacity ?? 0.96, duration });
    gsap.to(this.waterMesh.position, { y: mood.waterY, duration, ease: 'power2.inOut' });
    gsap.to(this.shadowPlane.position, { y: mood.waterY + 0.005, duration, ease: 'power2.inOut' });
    gsap.to(this.shadowMat, { opacity: mood.shadowOpacity ?? 0.24, duration });

    tweenColor(this.keyLight.color, mood.keyColor);
    gsap.to(this.keyLight, { intensity: mood.keyIntensity, duration });
    tweenColor(this.fillLight.color, mood.fillColor);
    gsap.to(this.fillLight, { intensity: mood.fillIntensity, duration });
    tweenColor(this.rimLight.color, mood.rimColor);
    gsap.to(this.rimLight, { intensity: mood.rimIntensity, duration });
    gsap.to(this.bloomPass, { strength: Math.min(mood.bloomStrength, 0.24), duration });
  }

  private renderPlanarReflection(): void {
    const waterY = this.waterMesh.position.y;
    // 若鏡頭已經潛入水面以下（例如 Scene 05 水下視角），跳過表面鏡射避免倒影錯位
    if (this.camera.position.y <= waterY + 0.08) return;

    this.camera.updateMatrixWorld();

    // 建構對稱於水平面 y = waterY 的鏡像虛擬攝影機
    this.mirrorCamera.fov = this.camera.fov;
    this.mirrorCamera.aspect = this.camera.aspect;
    this.mirrorCamera.near = this.camera.near;
    this.mirrorCamera.far = this.camera.far;
    this.mirrorCamera.updateProjectionMatrix();

    const pos = this.camera.position;
    this.mirrorCamera.position.set(pos.x, 2 * waterY - pos.y, pos.z);

    const lookDir = new THREE.Vector3(0, 0, -1).applyQuaternion(this.camera.quaternion);
    const mirrorTarget = new THREE.Vector3(
      pos.x + lookDir.x * 10,
      2 * waterY - (pos.y + lookDir.y * 10),
      pos.z + lookDir.z * 10
    );
    this.mirrorCamera.up.set(0, 1, 0);
    this.mirrorCamera.lookAt(mirrorTarget);
    this.mirrorCamera.updateMatrixWorld();

    // 裁剪水下所有幾何體，確保只有水面以上的實體會出現在倒影中
    this.reflectionClipPlane.set(new THREE.Vector3(0, 1, 0), -waterY + 0.02);

    const prevWaterVis = this.waterMesh.visible;
    const prevShadowVis = this.shadowPlane.visible;
    const prevToneMapping = this.renderer.toneMapping;

    this.waterMesh.visible = false;
    this.shadowPlane.visible = false;
    this.renderer.clippingPlanes = [this.reflectionClipPlane];
    this.renderer.toneMapping = THREE.NoToneMapping;

    this.renderer.setRenderTarget(this.reflectionRT);
    this.renderer.clear();
    this.renderer.render(this.scene, this.mirrorCamera);
    this.renderer.setRenderTarget(null);

    this.renderer.clippingPlanes = [];
    this.renderer.toneMapping = prevToneMapping;
    this.waterMesh.visible = prevWaterVis;
    this.shadowPlane.visible = prevShadowVis;
  }

  public render(elapsedTime: number): void {
    this.skyMat.uniforms.uTime.value = elapsedTime;
    this.waterMat.uniforms.uTime.value = elapsedTime;
    this.filmPass.uniforms.uTime.value = elapsedTime;

    this.renderPlanarReflection();
    this.composer.render();
  }

  private handleResize = (): void => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    const dpr = Math.min(window.devicePixelRatio, 2);
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(w, h);
    this.composer.setPixelRatio(dpr);
    this.composer.setSize(w, h);
    this.bloomPass.resolution.set(w, h);
    this.reflectionRT.setSize(
      Math.max(512, Math.floor(w * 0.55)),
      Math.max(288, Math.floor(h * 0.55))
    );
  };

  public dispose(): void {
    window.removeEventListener('resize', this.handleResize);
    this.reflectionRT.dispose();
    this.envRT.dispose();
    this.pmremGenerator.dispose();
    this.composer.dispose();
    this.renderer.dispose();
  }
}
