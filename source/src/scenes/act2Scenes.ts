import * as THREE from 'three';
import gsap from 'gsap';
import { SceneModule, SceneServices, SpatialAnchor } from './types';
import {
  MaterialPalette,
  createMeshingGear,
  createSculptedHumanFigure,
} from './sharedMaterials';
import { createFlowBeamMaterial, createFresnelShieldMaterial } from '../engine/ShaderLib';
import { createMiniSlideVariantTextures, createSkillFolioTexture } from '../engine/DiegeticTexture';
import { PERMISSION_LEVELS, WORK_RECIPES } from '../data/deckData';

/**
 * Scene 09: 瑞士機芯級四相咬合齒輪（修復上方黃銅齒輪撞牙 P0！）
 * - sunTeeth = 24、satTeeth = 16（兩者皆為 4 的倍數！全周四正交點 0°/90°/180°/270° 相位 100% 同步！）
 * - moduleM = 0.105、bevelSize = 0.008、meshDistance = (24 + 16)*0.105/2 + 0.038 = 2.138，保證零撞牙零浮空
 * - 四顆衛星輪採用四種高級鐘錶金屬（拉絲黃銅 / 緞面精鋼 / 翡翠陽極鋁 / 玫瑰古銅），與中央藍鋼主輪明確區分
 */
export function createScene09Agent(mats: MaterialPalette): SceneModule {
  const group = new THREE.Group();
  const waterY = -2.25;

  const watchFrame = new THREE.Group();
  watchFrame.position.set(0.2, 0.08, -0.8);
  watchFrame.scale.setScalar(0.84);
  group.add(watchFrame);

  // 落地玄武岩建築支柱（穩穩撐起整座機芯至水面下）
  const standBase = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.36, 1.15), mats.obsidian);
  standBase.position.set(0, (waterY - 0.08) / 0.84 + 0.18, -0.45);
  const standPillar = new THREE.Mesh(new THREE.BoxGeometry(0.68, 2.6, 0.46), mats.obsidian);
  standPillar.position.set(0, (waterY - 0.08) / 0.84 + 1.45, -0.45);
  standPillar.castShadow = true;
  watchFrame.add(standBase, standPillar);

  const moduleM = 0.105;
  const sunTeeth = 24;
  const satTeeth = 16;
  const meshDistance = (moduleM * (sunTeeth + satTeeth)) / 2 + 0.038; // 2.138（帶精準齒側間隙）

  // 黃銅與玄武岩十字機芯橋板
  const bridgeH = new THREE.Mesh(new THREE.BoxGeometry(meshDistance * 2.18, 0.36, 0.14), mats.obsidian);
  bridgeH.position.set(0, 0, -0.34);
  const bridgeV = new THREE.Mesh(new THREE.BoxGeometry(0.36, meshDistance * 2.18, 0.14), mats.obsidian);
  bridgeV.position.set(0, 0, -0.34);
  const bridgeRing = new THREE.Mesh(new THREE.TorusGeometry(meshDistance, 0.052, 12, 80), mats.bronze);
  bridgeRing.position.set(0, 0, -0.32);
  watchFrame.add(bridgeH, bridgeV, bridgeRing);

  const rubyMat = new THREE.MeshPhysicalMaterial({
    color: '#9e1c34',
    emissive: '#4d0816',
    emissiveIntensity: 0.35,
    metalness: 0.12,
    roughness: 0.1,
    clearcoat: 1.0,
  });

  // 中央深藍鋼 24 齒主輪
  const sun = createMeshingGear(moduleM, sunTeeth, 0.24, mats.cobalt);
  watchFrame.add(sun.mesh);

  const sunShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.56, 24), mats.brass);
  sunShaft.rotation.x = Math.PI / 2;
  sunShaft.position.z = -0.06;
  const sunJewel = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.08, 24), rubyMat);
  sunJewel.rotation.x = Math.PI / 2;
  sunJewel.position.z = 0.23;
  watchFrame.add(sunShaft, sunJewel);

  // 四顆 16 齒衛星輪：四種不同奢華鐘錶金屬，與中央深藍主輪絕不撞色！
  const phaseSpecs = [
    { id: 'ph-0', label: '01 想・拆解步驟', sub: '先看目標、範圍、格式與邊界', angle: Math.PI / 2, color: '#cfa04c', mat: mats.brass },
    { id: 'ph-1', label: '02 做・動用工具', sub: '主動搜尋、讀檔與操作網頁', angle: 0, color: '#7896b8', mat: mats.silverSteel },
    { id: 'ph-2', label: '03 看結果・檢查來源', sub: '實測 5 則新聞：3 相符・1 擋爬・1 付費牆', angle: -Math.PI / 2, color: '#218a68', mat: mats.jade },
    { id: 'ph-3', label: '04 調整・反覆修正', sub: '修正缺漏直到成品合乎邊界', angle: Math.PI, color: '#c47254', mat: mats.roseCopper },
  ];

  const satGears: THREE.Mesh[] = [];
  const satHalos: THREE.MeshStandardMaterial[] = [];
  const anchors: SpatialAnchor[] = [];

  phaseSpecs.forEach((p, idx) => {
    const px = Math.cos(p.angle) * meshDistance;
    const py = Math.sin(p.angle) * meshDistance;

    const sat = createMeshingGear(moduleM, satTeeth, 0.2, p.mat);
    sat.mesh.position.set(px, py, 0);
    watchFrame.add(sat.mesh);
    satGears.push(sat.mesh);

    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.52, 20), mats.brass);
    pin.rotation.x = Math.PI / 2;
    pin.position.set(px, py, -0.08);
    const jewel = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.06, 20), rubyMat);
    jewel.rotation.x = Math.PI / 2;
    jewel.position.set(px, py, 0.19);
    watchFrame.add(pin, jewel);

    const haloMat = new THREE.MeshStandardMaterial({
      color: p.color,
      emissive: p.color,
      emissiveIntensity: idx === 0 ? 1.2 : 0.12,
      roughness: 0.22,
      metalness: 0.5,
    });
    satHalos.push(haloMat);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.026, 12, 36), haloMat);
    halo.position.set(px, py, 0.17);
    watchFrame.add(halo);

    // 頂部標籤偏向右側空白處，徹底閃開左上角大標題！
    const off: [number, number, number] =
      idx === 0
        ? [1.55, 0.55, 0]
        : idx === 1
          ? [1.55, 0.15, 0]
          : idx === 2
            ? [1.55, -0.35, 0]
            : [-1.55, 0.15, 0];

    anchors.push({
      id: p.id,
      label: p.label,
      sub: p.sub,
      color: p.color,
      object: sat.mesh,
      offset: off,
      active: idx === 0,
    });
  });

  const focusPhase = (idx: number, services?: SceneServices) => {
    phaseSpecs.forEach((_, i) => {
      anchors[i].active = i === idx;
      gsap.to(satHalos[i], { emissiveIntensity: i === idx ? 1.25 : 0.1, duration: 0.45 });
    });
    const a = phaseSpecs[idx].angle;
    services?.cameraRig.setFocusOffset(
      [Math.cos(a) * 0.55, Math.sin(a) * 0.35, -0.45],
      [Math.cos(a) * 0.45, Math.sin(a) * 0.35, 0],
      0.85
    );
  };

  return {
    id: 8,
    group,
    spatialAnchors: anchors,
    cameraPose: { position: [0.2, 0.55, 9.8], target: [0.2, 0.15, -0.8], fov: 43, parallaxStrength: 0.34 },
    mood: {
      theme: 'light',
      skyTop: '#4e7eb5',
      skyMid: '#bdd4ec',
      skyHorizon: '#ecf3fa',
      sunDir: [0.3, 0.45, -0.84],
      sunColor: '#fff9ee',
      sunIntensity: 0.72,
      fogHex: '#e1ecf6',
      fogDensity: 0.0072,
      waterDeep: '#3d638c',
      waterReflect: '#dae7f5',
      waterWaveAmp: 0.05,
      waterSaltAmount: 0.42,
      waterReflectStrength: 0.8,
      waterOpacity: 0.96,
      waterY,
      shadowOpacity: 0.22,
      keyColor: '#fffaf0',
      keyIntensity: 2.25,
      fillColor: '#9bc0ea',
      fillIntensity: 0.88,
      rimColor: '#cfa04c',
      rimIntensity: 20,
      bloomStrength: 0.12,
    },
    enter() {
      group.visible = true;
      focusPhase(0);
      gsap.fromTo(watchFrame.position, { y: -1.3 }, { y: 0.08, duration: 1.15, ease: 'expo.out' });
    },
    exit() {
      gsap.killTweensOf(watchFrame.position);
    },
    handleAction(action, payload, services) {
      if (action === 'focusPhase' && typeof payload === 'number') {
        focusPhase(payload, services);
        services?.audio.playChime(440 + payload * 55, true);
      }
    },
    update(elapsed) {
      const sunAngle = elapsed * 0.32;
      sun.mesh.rotation.z = sunAngle;
      // 嚴格齒數比 -24/16 = -1.5，半齒相位差 π/16，四顆 16 齒衛星輪 100% 精準咬合！
      const satAngle = -sunAngle * (sunTeeth / satTeeth) + Math.PI / satTeeth;
      satGears.forEach((g) => {
        g.rotation.z = satAngle;
      });
    },
  };
}

/**
 * Scene 10: 精裝雙開頁 SKILL.md × 八角切面玻璃光罩保險庫（淘汰卡通灰檔案櫃與飛碟細環！）
 * - 左側：放大且字體加粗清晰的胡桃木展台雙開精裝書（SKILL.md vs. Rules）
 * - 右側：深黑鏡面晶體核心保險庫，外包三道實體八角切面玻璃＋黃銅直肋保護罩（絕非透明霧柱＋飛碟環！）
 * - 切至 Turbo 時三道八角玻璃罩完全降下撤除，底座升起 6 道鮮紅雷射警戒光柱，衝擊感極強！
 */
export function createScene10SkillSandbox(mats: MaterialPalette): SceneModule {
  const group = new THREE.Group();
  const waterY = -2.3;

  // 1. 左側：加大清晰版雙開頁精裝 SKILL.md
  const bookStand = new THREE.Group();
  bookStand.position.set(-2.5, waterY, 0.15);
  bookStand.rotation.y = 0.2;
  group.add(bookStand);

  const lecternBase = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.72, 2.2), mats.obsidian);
  lecternBase.position.y = 0.36;
  lecternBase.castShadow = true;
  bookStand.add(lecternBase);

  const bookPivot = new THREE.Group();
  bookPivot.position.set(0, 2.28, 0.15);
  bookPivot.rotation.x = -0.18;
  bookStand.add(bookPivot);

  const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.95, 16), mats.walnut);
  spine.position.set(0, 0, -0.06);
  bookPivot.add(spine);

  const leftPageMat = new THREE.MeshStandardMaterial({
    map: createSkillFolioTexture('left'),
    bumpMap: mats.textures.paperBump,
    bumpScale: 0.008,
    roughness: 0.9,
  });
  const rightPageMat = new THREE.MeshStandardMaterial({
    map: createSkillFolioTexture('right'),
    bumpMap: mats.textures.paperBump,
    bumpScale: 0.008,
    roughness: 0.9,
  });

  const pageW = 2.15;
  const pageH = 2.9;
  const leftLeaf = new THREE.Mesh(new THREE.BoxGeometry(pageW, pageH, 0.08), [
    mats.paper,
    mats.walnut,
    mats.paper,
    mats.paper,
    leftPageMat,
    mats.walnut,
  ]);
  leftLeaf.position.set(-pageW / 2 - 0.02, 0, 0.06);
  leftLeaf.rotation.y = 0.12;
  leftLeaf.castShadow = true;
  bookPivot.add(leftLeaf);

  const rightLeaf = new THREE.Mesh(new THREE.BoxGeometry(pageW, pageH, 0.08), [
    mats.walnut,
    mats.paper,
    mats.paper,
    mats.paper,
    rightPageMat,
    mats.walnut,
  ]);
  rightLeaf.position.set(pageW / 2 + 0.02, 0, 0.06);
  rightLeaf.rotation.y = -0.12;
  rightLeaf.castShadow = true;
  bookPivot.add(rightLeaf);

  // 2. 右側：深黑晶體核心保險庫＋三道八角切面玻璃結構保護罩
  const vault = new THREE.Group();
  vault.position.set(2.95, waterY, -0.25);
  group.add(vault);

  const vaultPlinth = new THREE.Mesh(new THREE.CylinderGeometry(2.45, 2.65, 0.42, 8), mats.obsidian);
  vaultPlinth.position.y = 0.21;
  vaultPlinth.castShadow = true;
  vault.add(vaultPlinth);

  // 核心：精工玄武岩基座＋懸浮發光晶體核心（取代灰條紋檔案櫃！）
  const corePedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.78, 0.65, 8), mats.slateMetal);
  corePedestal.position.y = 0.42 + 0.325;
  vault.add(corePedestal);

  const coreGemMat = new THREE.MeshPhysicalMaterial({
    color: '#22a67a',
    emissive: '#0c523a',
    emissiveIntensity: 0.72,
    metalness: 0.22,
    roughness: 0.14,
    clearcoat: 0.9,
  });
  const coreGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.68, 0), coreGemMat);
  coreGem.scale.set(0.92, 1.38, 0.92);
  coreGem.position.y = 1.92;
  vault.add(coreGem);

  // 三道實體八角切面玻璃結構結界（附帶垂直黃銅角柱，立體可辨、絕非飛碟浮環！）
  const shieldSpecs = [
    { r: 1.36, h: 2.38, color: '#28b885' },
    { r: 1.76, h: 2.72, color: '#4c88f5' },
    { r: 2.16, h: 3.06, color: '#e2ae48' },
  ];
  const shieldGroups: THREE.Group[] = [];
  const shieldMats: THREE.ShaderMaterial[] = [];

  shieldSpecs.forEach((s) => {
    const sg = new THREE.Group();
    sg.position.y = 0.42;

    const sm = createFresnelShieldMaterial(s.color, { power: 2.0, opacity: 0.56 });
    shieldMats.push(sm);
    const octGlass = new THREE.Mesh(new THREE.CylinderGeometry(s.r, s.r, s.h, 8, 1, true), sm);
    octGlass.position.y = s.h / 2;
    sg.add(octGlass);

    // 4 根極細垂直黃銅角柱＋頂底八角框，讓每道結界如博物館防彈玻璃展櫃般具建築實感！
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + Math.PI / 8;
      const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, s.h, 8), mats.brass);
      rib.position.set(Math.cos(a) * s.r, s.h / 2, Math.sin(a) * s.r);
      sg.add(rib);
    }
    const topFrame = new THREE.Mesh(new THREE.TorusGeometry(s.r, 0.026, 8, 8), mats.brass);
    topFrame.rotation.x = Math.PI / 2;
    topFrame.rotation.z = Math.PI / 8;
    topFrame.position.y = s.h;
    sg.add(topFrame);

    vault.add(sg);
    shieldGroups.push(sg);
  });

  // Turbo 警戒碎裂玻璃稜片與紅色警戒環（取代普通細吸管圓柱，呈現防線碎裂的視覺張力！）
  const alertLasers = new THREE.Group();
  alertLasers.position.y = 0.42;
  alertLasers.visible = false;
  const shardMat = new THREE.MeshPhysicalMaterial({
    color: '#ff4b33',
    emissive: '#c41e08',
    emissiveIntensity: 0.95,
    roughness: 0.14,
    metalness: 0.18,
    transparent: true,
    opacity: 0.72,
    clearcoat: 0.9,
  });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r = 1.65 + (i % 3) * 0.28;
    const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.24 + (i % 2) * 0.08, 0), shardMat);
    shard.scale.set(0.32, 1.55, 0.8);
    shard.position.set(Math.cos(a) * r, 0.85 + (i % 4) * 0.55, Math.sin(a) * r);
    shard.rotation.set(0.35 * (i % 3 - 1), a, 0.42 * (i % 2 ? 1 : -1));
    alertLasers.add(shard);
  }
  const warnRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.15, 0.048, 12, 64),
    new THREE.MeshBasicMaterial({ color: '#ff5238' })
  );
  warnRing.rotation.x = Math.PI / 2;
  warnRing.position.y = 0.12;
  alertLasers.add(warnRing);
  vault.add(alertLasers);

  const safeMood = {
    theme: 'dark' as const,
    skyTop: '#0a1420',
    skyMid: '#182b3c',
    skyHorizon: '#2f4b5e',
    sunDir: [0.3, 0.26, -0.9] as [number, number, number],
    sunColor: '#e2f2ea',
    sunIntensity: 0.42,
    fogHex: '#182c3a',
    fogDensity: 0.0085,
    waterDeep: '#0a1620',
    waterReflect: '#274050',
    waterWaveAmp: 0.07,
    waterSaltAmount: 0.0,
    waterReflectStrength: 0.78,
    waterOpacity: 0.96,
    waterY,
    shadowOpacity: 0.16,
    keyColor: '#f8f2e8',
    keyIntensity: 2.25,
    fillColor: '#7cb5a6',
    fillIntensity: 0.85,
    rimColor: '#cfa04c',
    rimIntensity: 24,
    bloomStrength: 0.12,
  };

  const turboMood = {
    ...safeMood,
    skyTop: '#1c0c0b',
    skyMid: '#461a16',
    skyHorizon: '#7c3226',
    fogHex: '#3e1815',
    waterDeep: '#190a09',
    waterReflect: '#61251d',
    rimColor: '#e04f33',
    rimIntensity: 32,
  };

  const anchors: SpatialAnchor[] = [
    {
      id: 'vault-status',
      label: 'Antigravity 本機保險庫',
      sub: 'Default 模式・完整 3 層保護結界',
      color: '#28b885',
      object: vault,
      offset: [0, 3.9, 0],
      active: true,
    },
  ];

  const applyPermission = (idx: number, services?: SceneServices) => {
    const level = PERMISSION_LEVELS[idx] ?? PERMISSION_LEVELS[1];
    anchors[0].sub = level.warning
      ? 'Turbo 模式・0 層結界（三道防線已全數解除）'
      : `${level.name} 模式・保留 ${level.shieldLayers} 層保護結界`;
    anchors[0].color = level.warning ? '#ff5940' : '#28b885';

    shieldGroups.forEach((sg, i) => {
      const visible = i < level.shieldLayers;
      gsap.to(sg.scale, {
        y: visible ? 1.0 : 0.005,
        duration: 0.62,
        ease: visible ? 'back.out(1.2)' : 'power2.in',
        onStart: () => {
          if (visible) sg.visible = true;
        },
        onComplete: () => {
          sg.visible = visible;
        },
      });
    });

    alertLasers.visible = level.warning;
    if (level.warning) {
      coreGemMat.color.set('#e6452c');
      coreGemMat.emissive.set('#a81a06');
      services?.transitionWorld(turboMood, 0.85);
      services?.audio.playAlertDouble();
      services?.cameraRig.impulseShake(0.12);
    } else {
      coreGemMat.color.set('#22a67a');
      coreGemMat.emissive.set('#0c523a');
      services?.transitionWorld(safeMood, 0.85);
      services?.audio.playChime(392 + level.shieldLayers * 52, true);
    }
  };

  return {
    id: 9,
    group,
    spatialAnchors: anchors,
    cameraPose: { position: [0.2, 1.35, 9.4], target: [0.2, 0.35, -0.15], fov: 44, parallaxStrength: 0.34 },
    mood: safeMood,
    enter() {
      group.visible = true;
      applyPermission(1);
    },
    exit() {
      shieldGroups.forEach((sg) => gsap.killTweensOf(sg.scale));
    },
    handleAction(action, payload, services) {
      if (action === 'setPermission' && typeof payload === 'number') applyPermission(payload, services);
    },
    update(elapsed) {
      coreGem.rotation.y = elapsed * 0.45;
      coreGem.position.y = 1.92 + Math.sin(elapsed * 1.4) * 0.08;
      if (alertLasers.visible) alertLasers.rotation.y = -elapsed * 0.35;
      shieldMats.forEach((m) => (m.uniforms.uTime.value = elapsed));
      shieldGroups.forEach((sg, i) => {
        sg.rotation.y = elapsed * (0.1 + i * 0.04) * (i % 2 === 0 ? 1 : -1);
      });
    },
  };
}

/**
 * Scene 11: 精密工業級橫向 MCP 模組化萬用排插匯流座（淘汰「掃地機器人圓盤＋樂高磚」！）
 * - Leica / Braun 工業美學：寬幅拉絲陽極黑鋁×黃銅主匯流排，正面設有 4 個發光金針接點插槽
 * - 4 組具真實雙片鍍金插腳與玻璃視窗的模組卡匣，切換 5 套工作配方時沿不鏽鋼滑軌「真正插入鎖定」並點亮匯流光帶！
 */
export function createScene11Mcp(mats: MaterialPalette): SceneModule {
  const group = new THREE.Group();
  const waterY = -2.25;
  const consoleY = -1.25;

  // 1. 寬幅建築玄武岩控制台與橫向精密 MCP 主匯流排
  const bench = new THREE.Mesh(new THREE.BoxGeometry(9.6, 1.15, 4.8), mats.obsidian);
  bench.position.set(0, consoleY - 0.575, 0.1);
  bench.receiveShadow = true;
  group.add(bench);

  const busBar = new THREE.Group();
  busBar.position.set(0, consoleY, -1.15);
  group.add(busBar);

  // 橫向拉絲鋁合金匯流排主體（5.8m 寬，4 個清晰插槽位）
  const busBody = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.78, 1.15), mats.slateMetal);
  busBody.position.y = 0.39;
  busBody.castShadow = true;
  busBar.add(busBody);

  const busTopBrass = new THREE.Mesh(new THREE.BoxGeometry(6.48, 0.07, 1.02), mats.brass);
  busTopBrass.position.y = 0.815;
  busBar.add(busTopBrass);

  // 頂部匯流光條
  const busGlowMat = createFlowBeamMaterial('#e5b34c', { speed: 0.62, pulseDensity: 3.0, opacity: 0.92 });
  const busGlowBar = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.05, 0.12), busGlowMat);
  busGlowBar.position.set(0, 0.87, 0);
  busBar.add(busGlowBar);

  // 2. 四組排列於匯流排正前方的精密模組卡匣（具真實鍍金雙插腳＋發光插槽口！）
  const slotXs = [-2.4, -0.8, 0.8, 2.4];
  const moduleSpecs = [
    { id: 'mod-search', label: 'Google 搜尋・文件', sub: '自動查證與剪報輸出', color: '#5c96ff' },
    { id: 'mod-gmail', label: 'Gmail・Google 日曆', sub: '草稿待辦・會前提要', color: '#f0b342' },
    { id: 'mod-drive', label: 'Google 雲端硬碟', sub: '內建連接器整合文件', color: '#34d198' },
    { id: 'mod-local', label: '本機資料夾', sub: '12 份 PDF・合併複本 Excel', color: '#f06246' },
  ];

  const dockedZ = 0.25;
  const idleZ = 1.65;
  const cartridges: THREE.Group[] = [];
  const ledMats: THREE.MeshStandardMaterial[] = [];
  const slotGlowMats: THREE.MeshStandardMaterial[] = [];
  const anchors: SpatialAnchor[] = [];

  moduleSpecs.forEach((m, i) => {
    const sx = slotXs[i];

    // 匯流排正面的發光金屬插槽框
    const slotBezel = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.38, 0.12), mats.obsidian);
    slotBezel.position.set(sx, 0.38, 0.58);
    busBar.add(slotBezel);

    const slotGlowMat = new THREE.MeshStandardMaterial({
      color: m.color,
      emissive: m.color,
      emissiveIntensity: 0.2,
      roughness: 0.2,
    });
    slotGlowMats.push(slotGlowMat);
    const slotInner = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.16, 0.14), slotGlowMat);
    slotInner.position.set(sx, 0.38, 0.59);
    busBar.add(slotInner);

    // 底座內嵌暗色精工凹槽導軌（平齊檯面不向鏡頭突出多餘細灰條！）
    const trackGroove = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.015, 2.2), mats.obsidian);
    trackGroove.position.set(sx, consoleY + 0.008, 0.65);
    group.add(trackGroove);

    // 模組卡匣本體（金屬機身＋明顯可見的前端鍍金雙插腳＋發光狀態玻璃窗）
    const cart = new THREE.Group();
    cart.position.set(sx, consoleY + 0.02, idleZ);

    const body = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.52, 1.24), mats.slateMetal);
    body.position.y = 0.26;
    body.castShadow = true;
    cart.add(body);

    // 前端兩片真實鍍金金屬插腳（待插時清楚外露，滑入時精準插入匯流排插槽！）
    [-0.2, 0.2].forEach((px) => {
      const pin = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.56), mats.brass);
      pin.position.set(px, 0.34, -0.84);
      cart.add(pin);
    });

    const ledMat = new THREE.MeshStandardMaterial({
      color: m.color,
      emissive: m.color,
      emissiveIntensity: 0.18,
      roughness: 0.18,
    });
    ledMats.push(ledMat);
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.06, 0.22), ledMat);
    led.position.set(0, 0.54, 0.12);
    cart.add(led);

    group.add(cart);
    cartridges.push(cart);

    // 標籤抬高至 y = 1.48，徹底閃開後方黃銅反光帶！
    anchors.push({
      id: m.id,
      label: m.label,
      sub: m.sub,
      color: m.color,
      object: cart,
      offset: [0, 1.48, 0.25],
      active: false,
    });
  });

  anchors.push({
    id: 'mcp-hub',
    label: 'MCP 萬用匯流排',
    sub: '內建連接器 ＋ 商店 73 個元件',
    color: '#e5b34c',
    object: busBar,
    offset: [0, 1.85, 0],
    active: true,
  });

  const applyRecipe = (idx: number, services?: SceneServices) => {
    const recipe = WORK_RECIPES[idx] ?? WORK_RECIPES[0];
    moduleSpecs.forEach((_, i) => {
      const docked = recipe.activeBranches.includes(i);
      gsap.to(cartridges[i].position, {
        z: docked ? dockedZ : idleZ,
        duration: 0.68,
        ease: docked ? 'back.out(1.2)' : 'power2.out',
      });
      gsap.to(ledMats[i], { emissiveIntensity: docked ? 1.35 : 0.14, duration: 0.45 });
      gsap.to(slotGlowMats[i], { emissiveIntensity: docked ? 1.4 : 0.15, duration: 0.45 });
      anchors[i].active = docked;
    });
    services?.audio.playChime(392 + idx * 45, true);
  };

  return {
    id: 10,
    group,
    spatialAnchors: anchors,
    cameraPose: { position: [0.0, 2.85, 8.6], target: [0.0, -0.35, -0.25], fov: 43, parallaxStrength: 0.34 },
    mood: {
      theme: 'dark',
      skyTop: '#070c17',
      skyMid: '#121f34',
      skyHorizon: '#203350',
      sunDir: [-0.35, 0.24, -0.9], // 太陽移至左側避開右上角標籤反光！
      sunColor: '#e9c896',
      sunIntensity: 0.28,
      fogHex: '#121f33',
      fogDensity: 0.0085,
      waterDeep: '#09111d',
      waterReflect: '#1d2f47',
      waterWaveAmp: 0.06,
      waterSaltAmount: 0.0,
      waterReflectStrength: 0.78,
      waterOpacity: 0.96,
      waterY,
      shadowOpacity: 0.18,
      keyColor: '#f6f0e6',
      keyIntensity: 2.15,
      fillColor: '#76a0e6',
      fillIntensity: 0.85,
      rimColor: '#cfa04c',
      rimIntensity: 24,
      bloomStrength: 0.14,
    },
    enter() {
      group.visible = true;
      applyRecipe(0);
    },
    exit() {
      cartridges.forEach((c) => gsap.killTweensOf(c.position));
    },
    handleAction(action, payload, services) {
      if (action === 'focusRecipe' && typeof payload === 'number') applyRecipe(payload, services);
    },
    update(elapsed) {
      busGlowMat.uniforms.uTime.value = elapsed;
    },
  };
}

/**
 * Scene 12: 終極彩蛋 — 六種真實版面變體的 126 頁美術館展牆 ⇄ 高懸雙環聖殿
 * - 搭配頂部極簡介面佈局，底部徹底淨空！一體成型雕塑人物從頭到腳＋鹽湖完整倒影 100% 無遮擋！
 * - 6 組不同設計版面（走勢圖／雙環／對照欄／時間軸／金句／長條圖）組成 126 頁豐富微縮展牆
 */
export function createScene12Finale(mats: MaterialPalette): SceneModule {
  const group = new THREE.Group();
  const waterY = -2.0;

  // 1. 前景圓形石台與一體成型雕塑人物（完整顯露頭到腳＋鏡面倒影！）
  const dais = new THREE.Mesh(new THREE.CylinderGeometry(1.28, 1.44, 0.16, 48), mats.alabaster);
  dais.position.set(0, waterY + 0.08, 2.0);
  dais.receiveShadow = true;
  dais.castShadow = true;
  group.add(dais);

  const daisRim = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.024, 10, 64), mats.brass);
  daisRim.rotation.x = Math.PI / 2;
  daisRim.position.set(0, waterY + 0.16, 2.0);
  group.add(daisRim);

  const human = createSculptedHumanFigure(mats.silhouette, 0.94);
  human.position.set(0, waterY + 0.16, 2.0);
  human.rotation.y = Math.PI;
  group.add(human);

  // 2. 高懸於人物身後 z = -2.7、中心 y = +1.52 的雙環聖殿（微收半徑使右側數據彈窗開啟時亦零碰撞！）
  const sanctuaryZ = -2.7;
  const sanctuaryY = 1.72;

  const capitalRing = new THREE.Mesh(new THREE.TorusGeometry(2.38, 0.052, 16, 96), mats.brass);
  capitalRing.position.set(0, sanctuaryY, sanctuaryZ);
  const agentRing = new THREE.Mesh(new THREE.TorusGeometry(1.64, 0.04, 14, 80), mats.cobalt);
  agentRing.position.set(0, sanctuaryY, sanctuaryZ + 0.25);
  group.add(capitalRing, agentRing);

  // 3. 126 片六種真實版面微縮簡報（6 批 × 21 片 InstancedMesh）
  const variantTextures = createMiniSlideVariantTextures();
  const slideGeo = new THREE.BoxGeometry(0.54, 0.34, 0.022);
  const batches: THREE.InstancedMesh[] = variantTextures.map((tex) => {
    const m = new THREE.InstancedMesh(
      slideGeo,
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.62, metalness: 0.06 }),
      21
    );
    group.add(m);
    return m;
  });

  interface SlideTransform {
    batchIdx: number;
    localIdx: number;
    isOuter: boolean;
    gridPos: THREE.Vector3;
    gridRot: THREE.Euler;
    ringPos: THREE.Vector3;
    ringRot: THREE.Euler;
  }

  const transforms: SlideTransform[] = [];
  const cols = 21;
  const batchCounts = [0, 0, 0, 0, 0, 0];

  for (let i = 0; i < 126; i++) {
    const r = Math.floor(i / cols);
    const c = i % cols;
    // 交錯分配 6 種不同設計版面，呈現真實多變的 126 頁審稿總表！
    const bIdx = (r * 3 + c) % 6;
    const lIdx = batchCounts[bIdx]++;

    const arcFrac = (c / (cols - 1) - 0.5) * 2.0;
    const arcAngle = arcFrac * 0.72;
    const wallR = 8.4;
    const gx = Math.sin(arcAngle) * wallR;
    const gz = sanctuaryZ - (wallR - Math.cos(arcAngle) * wallR) * 0.68;
    const gy = sanctuaryY + 1.5 - r * 0.5;

    const isOuter = i < 74;
    const ringIdx = isOuter ? i : i - 74;
    const ringTotal = isOuter ? 74 : 52;
    const theta = (ringIdx / ringTotal) * Math.PI * 2;
    const rad = isOuter ? 2.38 : 1.64;
    const rx = Math.cos(theta) * rad;
    const ry = sanctuaryY + Math.sin(theta) * rad;
    const rz = sanctuaryZ + (isOuter ? 0 : 0.25);

    transforms.push({
      batchIdx: bIdx,
      localIdx: lIdx,
      isOuter,
      gridPos: new THREE.Vector3(gx, gy, gz),
      gridRot: new THREE.Euler(0, -arcAngle, 0),
      ringPos: new THREE.Vector3(rx, ry, rz),
      ringRot: new THREE.Euler(0, 0, theta + Math.PI / 2),
    });
  }

  const morphState = { t: 0 };
  const dummy = new THREE.Object3D();
  const qA = new THREE.Quaternion();
  const qB = new THREE.Quaternion();
  const qOut = new THREE.Quaternion();

  const updateSlides = (elapsed: number) => {
    const t = morphState.t;
    const spin = elapsed * 0.08 * t;
    for (let i = 0; i < transforms.length; i++) {
      const tr = transforms[i];
      if (t > 0.001) {
        const angleSpin = tr.isOuter ? spin : -spin * 1.25;
        const cos = Math.cos(angleSpin);
        const sin = Math.sin(angleSpin);
        const rx = tr.ringPos.x * cos - (tr.ringPos.y - sanctuaryY) * sin;
        const ry = sanctuaryY + tr.ringPos.x * sin + (tr.ringPos.y - sanctuaryY) * cos;
        dummy.position.set(
          THREE.MathUtils.lerp(tr.gridPos.x, rx, t),
          THREE.MathUtils.lerp(tr.gridPos.y, ry, t),
          THREE.MathUtils.lerp(tr.gridPos.z, tr.ringPos.z, t)
        );
        qA.setFromEuler(tr.gridRot);
        qB.setFromEuler(new THREE.Euler(0, 0, tr.ringRot.z + angleSpin));
        qOut.slerpQuaternions(qA, qB, t);
        dummy.quaternion.copy(qOut);
      } else {
        dummy.position.copy(tr.gridPos);
        dummy.rotation.copy(tr.gridRot);
      }
      dummy.updateMatrix();
      batches[tr.batchIdx].setMatrixAt(tr.localIdx, dummy.matrix);
    }
    batches.forEach((b) => (b.instanceMatrix.needsUpdate = true));
  };

  const setFinaleMode = (mode: 'grid' | 'rings', services?: SceneServices) => {
    const toRings = mode === 'rings';
    gsap.to(morphState, { t: toRings ? 1 : 0, duration: 1.5, ease: 'power3.inOut' });
    gsap.to(capitalRing.scale, { x: toRings ? 1 : 0.01, y: toRings ? 1 : 0.01, z: toRings ? 1 : 0.01, duration: 1.15, ease: 'power3.out' });
    gsap.to(agentRing.scale, { x: toRings ? 1 : 0.01, y: toRings ? 1 : 0.01, z: toRings ? 1 : 0.01, duration: 1.15, ease: 'power3.out' });
    services?.audio.playChime(toRings ? 523.25 : 392, true);
  };

  return {
    id: 11,
    group,
    cameraPose: { position: [0.2, 0.92, 9.7], target: [0.1, 0.25, -2.5], fov: 45, parallaxStrength: 0.28 },
    mood: {
      theme: 'light',
      skyTop: '#2c415e',
      skyMid: '#d5a076',
      skyHorizon: '#f4dcc0',
      sunDir: [0.0, 0.16, -0.98],
      sunColor: '#fff2d8',
      sunIntensity: 0.76,
      fogHex: '#eed7bc',
      fogDensity: 0.0068,
      waterDeep: '#324152',
      waterReflect: '#e8c9a5',
      waterWaveAmp: 0.045,
      waterSaltAmount: 0.74,
      waterReflectStrength: 0.88,
      waterOpacity: 0.97,
      waterY,
      shadowOpacity: 0.24,
      keyColor: '#fff3df',
      keyIntensity: 2.2,
      fillColor: '#9eb8db',
      fillIntensity: 0.84,
      rimColor: '#e4ad4b',
      rimIntensity: 24,
      bloomStrength: 0.12,
    },
    enter() {
      group.visible = true;
      morphState.t = 0;
      capitalRing.scale.setScalar(0.01);
      agentRing.scale.setScalar(0.01);
      updateSlides(0);
    },
    exit() {
      gsap.killTweensOf(morphState);
      gsap.killTweensOf(capitalRing.scale);
      gsap.killTweensOf(agentRing.scale);
    },
    handleAction(action, payload, services) {
      if (action === 'setFinaleMode' && (payload === 'grid' || payload === 'rings')) setFinaleMode(payload, services);
      if (action === 'toggleMorph') setFinaleMode(morphState.t > 0.5 ? 'grid' : 'rings', services);
    },
    update(elapsed) {
      updateSlides(elapsed);
      capitalRing.rotation.z = elapsed * 0.08;
      agentRing.rotation.z = -elapsed * 0.1;
    },
  };
}
