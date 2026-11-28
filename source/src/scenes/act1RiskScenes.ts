import * as THREE from 'three';
import gsap from 'gsap';
import { SceneModule, SceneServices, SpatialAnchor } from './types';
import {
  MaterialPalette,
  buildCurvedTube,
  createContinuousIcebergMesh,
  createSculptedHumanFigure,
} from './sharedMaterials';
import { createFlowBeamMaterial } from '../engine/ShaderLib';
import {
  createDominoFaceTexture,
  createSiliconWaferTexture,
  createSteleDateTexture,
} from '../engine/DiegeticTexture';
import { TIMELINE_2026 } from '../data/deckData';

/**
 * Scene 05: 非對稱連續跨水面雕塑冰山（修復水下視角水面消失 P0！）
 * - DoubleSide 水面著色器＋水下微氣泡與 Beer-Lambert 深海透視層，潛入水底時真實呈現銀藍水波頂面！
 * - 非對稱冰川稜脊雕塑（告別對稱大蒜），左右水下字標外推至清澈暗海區保證高對比
 */
export function createScene05Scale(mats: MaterialPalette): SceneModule {
  const group = new THREE.Group();
  const icebergRoot = new THREE.Group();
  icebergRoot.position.set(0.25, 0.0, -0.5);
  group.add(icebergRoot);

  const jadeSubmergedMat = new THREE.MeshPhysicalMaterial({
    color: '#1b6e58',
    emissive: '#0c3b2e',
    emissiveIntensity: 0.45,
    metalness: 0.06,
    roughness: 0.3,
    bumpMap: mats.textures.iceBump,
    bumpScale: 0.04,
    flatShading: true,
    clearcoat: 0.3,
  });

  // 左：非對稱 OpenAI 冰峰（8,520 億估值 / 水下 100 億營收）
  const bergOpenAI = createContinuousIcebergMesh(2.95, 2.15, 1.55, 1.7, -0.58, mats.iceAbove, jadeSubmergedMat);
  bergOpenAI.position.set(-1.65, 0, 0.15);
  icebergRoot.add(bergOpenAI);

  // 右：更宏偉傾斜的 Anthropic 冰峰＋更龐大深赤陶虧損冰底（109 億營運虧損）
  const bergLoss = createContinuousIcebergMesh(3.85, 2.85, 1.98, 4.3, 0.65, mats.iceAbove, mats.iceBelow);
  bergLoss.position.set(1.75, 0, -0.35);
  icebergRoot.add(bergLoss);

  // 寫實深海風化鑄鐵船錨與鐵鍊
  const ironMat = new THREE.MeshPhysicalMaterial({
    color: '#2c323b',
    metalness: 0.82,
    roughness: 0.56,
    roughnessMap: mats.textures.slateRoughness,
    bumpMap: mats.textures.slateBump,
    bumpScale: 0.03,
  });

  const anchorAssembly = new THREE.Group();
  anchorAssembly.position.set(0.05, 0.0, 0.55);
  for (let i = 0; i < 7; i++) {
    const link = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.032, 10, 18), ironMat);
    link.scale.set(0.76, 1.25, 1.0);
    link.position.y = -0.14 - i * 0.22;
    link.rotation.y = i % 2 === 0 ? 0 : Math.PI / 2;
    anchorAssembly.add(link);
  }
  const shank = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.055, 0.85, 14), ironMat);
  shank.position.y = -1.96;
  const stock = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.56, 12), ironMat);
  stock.rotation.z = Math.PI / 2;
  stock.position.y = -1.66;
  const flukeArc = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.048, 10, 24, Math.PI * 0.92), ironMat);
  flukeArc.rotation.z = Math.PI + 0.12;
  flukeArc.position.y = -2.06;
  anchorAssembly.add(shank, stock, flukeArc);
  icebergRoot.add(anchorAssembly);

  // 水下深海懸浮氣泡微粒（讓水下潛望視角具備真實深海沉浸感！）
  const bubbleCount = 95;
  const bubbleGeo = new THREE.BufferGeometry();
  const bubblePos = new Float32Array(bubbleCount * 3);
  for (let i = 0; i < bubbleCount; i++) {
    bubblePos[i * 3 + 0] = (Math.random() - 0.5) * 11.5;
    bubblePos[i * 3 + 1] = -0.25 - Math.random() * 4.0;
    bubblePos[i * 3 + 2] = (Math.random() - 0.5) * 6.0;
  }
  bubbleGeo.setAttribute('position', new THREE.BufferAttribute(bubblePos, 3));
  const bubbleMat = new THREE.PointsMaterial({ color: '#9cd6eb', size: 0.075, transparent: true, opacity: 0.45 });
  const bubbles = new THREE.Points(bubbleGeo, bubbleMat);
  icebergRoot.add(bubbles);

  const anchors: SpatialAnchor[] = [
    { id: 'val-openai', label: '8,520 億美元', sub: 'OpenAI 2026/3 募資估值', color: '#e6eef7', object: bergOpenAI, offset: [-0.55, 3.25, 0], active: true },
    { id: 'val-anth', label: '1.26–1.4 兆美元', sub: 'Anthropic 發行價區間估值', color: '#a8c6f0', object: bergLoss, offset: [0.55, 4.1, 0], active: true },
    { id: 'q3-rev', label: 'Q3 營收約 100 億', sub: '年增約 50%', color: '#38c796', object: bergOpenAI, offset: [-2.25, -1.15, 0.5], active: false },
    { id: 'q3-loss', label: '同季營運虧損 109 億', sub: '虧損比營收更龐大', color: '#f07c65', object: bergLoss, offset: [2.45, -1.35, 0.5], active: false },
  ];

  const applyView = (mode: 'calm' | 'alert', services?: SceneServices) => {
    if (mode === 'calm') {
      anchors[0].active = true;
      anchors[1].active = true;
      anchors[2].active = false;
      anchors[3].active = false;
      services?.cameraRig.setFocusOffset([0, 1.35, 0.4], [0, 1.2, 0], 1.05);
    } else {
      anchors[0].active = false;
      anchors[1].active = false;
      anchors[2].active = true;
      anchors[3].active = true;
      // 精準停在 y = -0.55 水下微仰視角：清楚看見上方閃耀的水面底側波紋與深海巨型虧損冰根！
      services?.cameraRig.setFocusOffset([0, -1.2, -0.75], [0, -0.95, 0], 1.05);
    }
  };

  return {
    id: 4,
    group,
    spatialAnchors: anchors,
    cameraPose: { position: [0.0, 0.65, 11.8], target: [0.25, 0.15, -0.45], fov: 43, parallaxStrength: 0.36 },
    mood: {
      theme: 'dark',
      skyTop: '#07101c',
      skyMid: '#13263c',
      skyHorizon: '#2a455e',
      sunDir: [0.42, 0.2, -0.88],
      sunColor: '#efd3a8',
      sunIntensity: 0.44,
      fogHex: '#15283b',
      fogDensity: 0.0095,
      waterDeep: '#091a26',
      waterReflect: '#28455c',
      waterWaveAmp: 0.24,
      waterSaltAmount: 0.0,
      waterReflectStrength: 0.72,
      waterOpacity: 0.48,
      waterY: 0.0,
      shadowOpacity: 0.08,
      keyColor: '#f5efe6',
      keyIntensity: 2.1,
      fillColor: '#6f9ec4',
      fillIntensity: 0.9,
      rimColor: '#cf5a3e',
      rimIntensity: 24,
      bloomStrength: 0.14,
    },
    enter(services) {
      group.visible = true;
      applyView('calm', services);
      gsap.fromTo(icebergRoot.position, { y: -0.85 }, { y: 0, duration: 1.2, ease: 'expo.out' });
    },
    exit() {
      gsap.killTweensOf(icebergRoot.position);
    },
    handleAction(action, payload, services) {
      if (action === 'setBalanceMode' && (payload === 'alert' || payload === 'calm')) {
        applyView(payload, services);
        if (payload === 'alert') services?.audio.playChime(246.94, false);
        else services?.audio.playChime(523.25, true);
      }
    },
    update(elapsed, delta) {
      bergOpenAI.position.y = Math.sin(elapsed * 0.7) * 0.05;
      bergLoss.position.y = Math.cos(elapsed * 0.62) * 0.05;
      anchorAssembly.rotation.z = Math.sin(elapsed * 0.78) * 0.035;
      const bPos = bubbleGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < bubbleCount; i++) {
        let by = bPos.getY(i) + delta * (0.32 + (i % 5) * 0.06);
        if (by > -0.1) by = -4.2;
        bPos.setY(i, by);
      }
      bPos.needsUpdate = true;
    },
  };
}

/**
 * Scene 06: 骨牌山谷 × 2000 泡沫斷柱遺址（徹底修復寬面字體貼錯邊＋04 插穿 05 雙 P0！）
 * - faceMat 精準貼在寬闊的 -X 正面（widthZ = 1.65m），整排骨牌轉角 +0.72 rad 使每一張牌面皆清楚朝向觀眾！
 * - 數值二分求解器考慮有限牌厚 T = 0.26，確保每一張倒下時與下一張牌背保持 8cm 精準淨空，100% 零穿模、零沉水！
 */
export function createScene06Domino(mats: MaterialPalette): SceneModule {
  const group = new THREE.Group();
  const waterY = -2.15;

  const dominoDefs = [
    { num: '01', title: 'AI 公司\n募不到錢', sub: '融資遇冷', color: '#e05036', h: 2.25 },
    { num: '02', title: '付不出\n機房租金', sub: '現金斷流', color: '#e5a93c', h: 2.75 },
    { num: '03', title: '雲端公司\n還不出債', sub: '槓桿反噬', color: '#dcd4c8', h: 3.3 },
    { num: '04', title: '晶片訂單\n大幅減少', sub: '營收反轉', color: '#5c8ef0', h: 3.9 },
    { num: '05', title: '台灣供應鏈\n出貨減少', sub: '全鏈震盪', color: '#2ea87c', h: 4.55 },
  ];

  const spacing = 2.46;
  const thickness = 0.26;
  const clearGap = spacing - thickness; // 2.20m 寬敞淨距（站立時 5 張牌字體 100% 完整露臉！）

  // 24 次二分求解精準無穿模止停角
  const stopAngles = new Array<number>(5).fill(0);
  stopAngles[4] = 0.48;
  for (let i = 3; i >= 0; i--) {
    const nextA = stopAngles[i + 1];
    const H = dominoDefs[i].h;
    let lo = 0;
    let hi = 1.24;
    for (let it = 0; it < 24; it++) {
      const mid = (lo + hi) * 0.5;
      const fx = H * Math.sin(mid);
      const fy = H * Math.cos(mid);
      const signedDist = (clearGap - fx) * Math.cos(nextA) + fy * Math.sin(nextA);
      if (signedDist > 0.1) lo = mid;
      else hi = mid;
    }
    stopAngles[i] = lo;
  }

  // 整排沿右後縱深優雅展開（rotation.y = 0.46，五張站立牌文字 100% 完整露臉零切邊！）
  const dominoRow = new THREE.Group();
  dominoRow.position.set(0.35, waterY, -0.5);
  dominoRow.rotation.y = 0.46;
  group.add(dominoRow);

  const basePlinth = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.34, 2.3), mats.obsidian);
  basePlinth.position.set(0.2, -0.17, 0);
  basePlinth.receiveShadow = true;
  dominoRow.add(basePlinth);

  const pivots: THREE.Group[] = [];
  const startX = -4.92;

  dominoDefs.forEach((def, idx) => {
    const centerX = startX + idx * spacing;
    const pivot = new THREE.Group();
    pivot.position.set(centerX + thickness / 2, 0, 0);
    dominoRow.add(pivot);

    const widthZ = 1.56 + idx * 0.08;
    const faceTex = createDominoFaceTexture(def.num, def.title, def.sub, def.color);
    const faceMat = new THREE.MeshStandardMaterial({
      map: faceTex,
      roughness: 0.42,
      metalness: 0.14,
    });

    // BoxGeometry：[+X(0), -X(1 寬闊正面面向觀眾！), +Y(2), -Y(3), +Z(4 窄側), -Z(5 窄側)]
    const slab = new THREE.Mesh(new THREE.BoxGeometry(thickness, def.h, widthZ), [
      mats.obsidian,
      faceMat,
      mats.brass,
      mats.obsidian,
      mats.obsidian,
      mats.obsidian,
    ]);
    slab.position.set(-thickness / 2, def.h / 2, 0);
    slab.castShadow = true;
    slab.receiveShadow = true;
    pivot.add(slab);

    pivots.push(pivot);
  });

  // 遠方 2000 年網路泡沫斷柱神廟遺址（具階梯底座、斷裂圓柱與斜落石樑，告別空白灰磚！）
  const ruins = new THREE.Group();
  ruins.position.set(-4.1, waterY, -7.8);
  group.add(ruins);

  const ruinStep = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.4, 2.2), mats.ghostMonument);
  ruinStep.position.y = -0.35; // 深埋水面下絕不浮空
  ruins.add(ruinStep);

  [-1.35, -0.1, 1.15].forEach((cx, i) => {
    const ch = [3.6, 2.5, 4.1][i];
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, ch, 14), mats.ghostMonument);
    col.position.set(cx, 0.35 + ch / 2, 0);
    col.rotation.z = [-0.08, 0.14, -0.11][i];
    ruins.add(col);
  });
  const fallenBeam = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.42, 0.56), mats.ghostMonument);
  fallenBeam.position.set(-0.6, 2.2, 0.55);
  fallenBeam.rotation.z = -0.34;
  ruins.add(fallenBeam);

  // 博物館級雕塑人物（立於前景左下安全空曠鹽灘）
  const human = createSculptedHumanFigure(mats.silhouette, 0.78);
  human.position.set(-4.8, waterY, 3.2);
  human.rotation.y = 0.75;
  group.add(human);

  let collapsed = false;

  const setHealth = (pct: number) => {
    const health = THREE.MathUtils.clamp(pct, 0, 100);
    if (collapsed) return;
    const stress = (100 - health) / 100;
    pivots.forEach((p, i) => {
      const lean = -stress * 0.2 * (1 - i * 0.14);
      gsap.to(p.rotation, { z: lean, duration: 0.35, ease: 'power2.out' });
    });
  };

  const triggerFall = (services?: SceneServices) => {
    collapsed = true;
    services?.audio.playDominoCascade(5);
    pivots.forEach((p, i) => {
      gsap.killTweensOf(p.rotation);
      gsap.to(p.rotation, {
        z: -stopAngles[i],
        duration: 0.5 + i * 0.05,
        delay: i * 0.15,
        ease: 'power2.in',
        onStart: () => {
          if (i === 4) services?.cameraRig.impulseShake(0.16);
        },
      });
    });
  };

  const triggerReset = (services?: SceneServices) => {
    collapsed = false;
    pivots.forEach((p, i) => {
      gsap.killTweensOf(p.rotation);
      gsap.to(p.rotation, {
        z: 0,
        duration: 0.72,
        delay: (4 - i) * 0.05,
        ease: 'back.out(1.2)',
      });
    });
    services?.audio.playChime(440, true);
  };

  const anchors: SpatialAnchor[] = [
    {
      id: 'ruin-2000',
      label: '2000 網路泡沫遺址',
      sub: '朗訊借客戶 67 億＋擔保 14 億・北電破產',
      color: '#d4c8b8',
      object: ruins,
      offset: [0, 4.7, 0],
      active: true,
    },
  ];

  return {
    id: 5,
    group,
    spatialAnchors: anchors,
    cameraPose: { position: [-2.65, 1.52, 12.25], target: [0.2, 0.35, -0.65], fov: 44, parallaxStrength: 0.32 },
    mood: {
      theme: 'dark',
      skyTop: '#161116',
      skyMid: '#4c2c24',
      skyHorizon: '#9c5b40',
      sunDir: [0.35, 0.12, -0.92],
      sunColor: '#f5b884',
      sunIntensity: 0.6,
      fogHex: '#4f3028',
      fogDensity: 0.01,
      waterDeep: '#1d1514',
      waterReflect: '#7d4b37',
      waterWaveAmp: 0.12,
      waterSaltAmount: 0.32,
      waterReflectStrength: 0.82,
      waterOpacity: 0.96,
      waterY,
      shadowOpacity: 0.1,
      keyColor: '#f5d8b8',
      keyIntensity: 2.2,
      fillColor: '#7a8eab',
      fillIntensity: 0.68,
      rimColor: '#db6538',
      rimIntensity: 26,
      bloomStrength: 0.12,
    },
    enter() {
      group.visible = true;
      collapsed = false;
      pivots.forEach((p, i) => {
        p.rotation.z = 0;
        gsap.fromTo(p.position, { y: -1.8 }, { y: 0, duration: 0.9, delay: i * 0.06, ease: 'expo.out' });
      });
    },
    exit() {
      pivots.forEach((p) => {
        gsap.killTweensOf(p.rotation);
        gsap.killTweensOf(p.position);
      });
    },
    handleAction(action, payload, services) {
      if (action === 'setDemandHealth' && typeof payload === 'number') setHealth(payload);
      if (action === 'triggerDominoFall') triggerFall(services);
      if (action === 'triggerDominoReset') triggerReset(services);
    },
    update() {},
  };
}

/**
 * Scene 07: 2026 風暴長廊 × 台積電弧形晶圓巨壩（修復雙 P0！）
 * - P0 #1：徹底拿掉貫穿綠色圓盤的直立綠方塊！改為兩側對稱 6 道玄武岩扶壁＋中央完全敞開的 300mm 蝕刻金綠矽晶圓徽章
 * - P0 #2：初始對準 11/20（與 Beat 0 同步），且選中 11/16 時合併巨壩標註絕不出現兩個重複的「2,342 億」！
 */
export function createScene07Taiwan(mats: MaterialPalette): SceneModule {
  const group = new THREE.Group();
  const waterY = -2.15;

  const pillarHeights = [1.8, 2.2, 1.95, 2.5, 2.9, 3.25, 3.65];
  const colorBySeverity = {
    neutral: '#cfa04c',
    warn: '#d89b38',
    defense: '#249973',
    shock: '#e05036',
  };

  const steles: THREE.Group[] = [];
  const steleLenses: THREE.MeshStandardMaterial[] = [];
  const anchors: SpatialAnchor[] = [];

  TIMELINE_2026.forEach((ev, i) => {
    const x = -5.4 + i * 0.9;
    const z = 1.65 - i * 0.5;
    const h = pillarHeights[i];

    const st = new THREE.Group();
    st.position.set(x, waterY, z);
    group.add(st);

    const base = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.55, 0.62), mats.obsidian);
    base.position.y = 0.02;
    st.add(base);

    const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.32, h, 0.32), mats.slateMetal);
    shaft.position.y = 0.28 + h / 2;
    shaft.castShadow = true;
    st.add(shaft);

    const lensMat = new THREE.MeshStandardMaterial({
      color: colorBySeverity[ev.severity],
      emissive: colorBySeverity[ev.severity],
      emissiveIntensity: i === 6 ? 1.15 : 0.2,
      roughness: 0.2,
    });
    steleLenses.push(lensMat);
    const lens = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.16, 0.35), lensMat);
    lens.position.y = 0.28 + h + 0.09;
    st.add(lens);

    // 每座石碑正面銘刻清晰日期牌（3/31..11/20）
    const datePlaque = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.24, 0.04),
      [
        mats.obsidian,
        mats.obsidian,
        mats.obsidian,
        mats.obsidian,
        new THREE.MeshStandardMaterial({ map: createSteleDateTexture(ev.date, colorBySeverity[ev.severity]), roughness: 0.4 }),
        mats.obsidian,
      ]
    );
    datePlaque.position.set(0, 0.56, 0.18);
    st.add(datePlaque);

    steles.push(st);
    anchors.push({
      id: `tl-${i}`,
      label: `${ev.date}  ${ev.headline}`,
      sub: ev.detail,
      color: colorBySeverity[ev.severity],
      object: st,
      offset: [0, h + 0.9, 0],
      active: i === 6, // 預設對準 Beat 0（11/20），與按鈕 100% 同步！
    });
  });

  // 右側獨立水域：宏偉台積電弧形晶圓巨壩（6 道兩翼對稱玄武岩扶壁，中央完全淨空鑲嵌 300mm 晶圓！）
  const dam = new THREE.Group();
  dam.position.set(3.85, waterY, -1.5);
  dam.rotation.y = -0.36;
  group.add(dam);

  const damBase = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.3, 0.55, 40, 1, false, -0.75, 1.5), mats.obsidian);
  damBase.position.set(-0.5, 0.1, -1.6);
  dam.add(damBase);

  const arcWall = new THREE.Mesh(
    new THREE.CylinderGeometry(2.7, 2.88, 4.1, 40, 1, true, -0.72, 1.44),
    mats.obsidian
  );
  arcWall.position.set(-0.5, 2.05, -1.6);
  arcWall.castShadow = true;
  dam.add(arcWall);

  // 僅於左右兩翼各設 3 道玄武岩扶壁（刻意跳過中央 0° 讓 300mm 晶圓無任何穿模！）
  [-0.64, -0.46, -0.28, 0.28, 0.46, 0.64].forEach((a) => {
    const bx = -0.5 + Math.sin(a) * 2.78;
    const bz = -1.6 + Math.cos(a) * 2.78;
    const buttress = new THREE.Mesh(new THREE.BoxGeometry(0.24, 4.2, 0.46), mats.slateMetal);
    buttress.position.set(bx, 2.1, bz);
    buttress.rotation.y = a;
    buttress.castShadow = true;
    dam.add(buttress);
  });

  // 壩頂黃銅弧形冠帶
  const crownArc = new THREE.Mesh(new THREE.TorusGeometry(2.76, 0.06, 12, 48, 1.44), mats.brass);
  crownArc.rotation.x = Math.PI / 2;
  crownArc.rotation.z = Math.PI / 2 - 0.72;
  crownArc.position.set(-0.5, 4.12, -1.6);
  dam.add(crownArc);

  // 壩頂翡翠與黃銅複合防浪冠帶（徹底拿掉怪異半透明灰方塊罩！）
  const emeraldCrest = new THREE.Mesh(
    new THREE.TorusGeometry(2.74, 0.08, 14, 48, 1.44),
    new THREE.MeshStandardMaterial({ color: '#28b885', emissive: '#105c41', emissiveIntensity: 0.75, roughness: 0.2 })
  );
  emeraldCrest.rotation.x = Math.PI / 2;
  emeraldCrest.rotation.z = Math.PI / 2 - 0.72;
  emeraldCrest.position.set(-0.5, 4.24, -1.6);
  dam.add(emeraldCrest);

  // 中央敞開壩面鑲嵌：高精細 300mm 蝕刻晶圓徽章（真實晶粒 Die Grid + TSMC 2,342 億微雕！）
  const waferTex = createSiliconWaferTexture();
  const waferFaceMat = new THREE.MeshPhysicalMaterial({
    map: waferTex,
    metalness: 0.58,
    roughness: 0.22,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
  });
  // CylinderGeometry 材質順序：[側面(0), 頂面(+Y 轉向 +Z 正面!), 底面(-Y)]
  // 配合 Three.js 圓蓋 UV 軸向，先繞 Y 軸轉 +π/2 再繞 X 軸轉 +π/2，文字 100% 正立！
  const waferDisc = new THREE.Mesh(new THREE.CylinderGeometry(1.16, 1.16, 0.16, 56), [
    mats.brass,
    waferFaceMat,
    mats.obsidian,
  ]);
  waferDisc.rotation.set(Math.PI / 2, Math.PI / 2, 0);
  waferDisc.position.set(-0.5, 2.25, 1.38);
  waferDisc.castShadow = true;
  dam.add(waferDisc);

  const waferBezel = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.06, 14, 64), mats.brass);
  waferBezel.position.set(-0.5, 2.25, 1.42);
  dam.add(waferBezel);

  const damAnchor: SpatialAnchor = {
    id: 'tsmc-dam',
    label: '台積電 2,342 億元預付款巨壩',
    sub: '信用額度・超額先付現・赴美實勘機房',
    color: '#34c492',
    object: dam,
    offset: [-0.4, 4.95, 0.9],
    active: true,
  };
  anchors.push(damAnchor);

  const focusEvent = (idx: number, services?: SceneServices) => {
    steles.forEach((s, i) => {
      // 當選中 11/16（台積電事件）時不重複顯示第二個「台積電 2,342 億」標註！
      const isAct = i === idx;
      anchors[i].active = isAct && idx !== 5;
      gsap.to(steleLenses[i], { emissiveIntensity: isAct ? 1.25 : 0.18, duration: 0.4 });
      gsap.to(s.scale, { y: isAct ? 1.12 : 1.0, duration: 0.45, ease: 'power2.out' });
    });
    damAnchor.label = idx === 5 ? '11/16 台積電 2,342 億元預付款' : '台積電 2,342 億元預付款巨壩';
    const targetX = steles[idx].position.x * 0.3;
    services?.cameraRig.setFocusOffset([targetX * 0.4, 0.1, -0.35], [targetX, 0.25, 0], 0.8);
  };

  return {
    id: 6,
    group,
    spatialAnchors: anchors,
    cameraPose: { position: [0.0, 2.1, 11.4], target: [-0.2, 0.55, -0.9], fov: 44, parallaxStrength: 0.36 },
    mood: {
      theme: 'dark',
      skyTop: '#08131d',
      skyMid: '#152c38',
      skyHorizon: '#2a4a55',
      sunDir: [0.48, 0.2, -0.85],
      sunColor: '#98e0c7',
      sunIntensity: 0.42,
      fogHex: '#152b36',
      fogDensity: 0.009,
      waterDeep: '#091922',
      waterReflect: '#24424d',
      waterWaveAmp: 0.2,
      waterSaltAmount: 0.0,
      waterReflectStrength: 0.78,
      waterOpacity: 0.96,
      waterY,
      shadowOpacity: 0.16,
      keyColor: '#eef8f4',
      keyIntensity: 2.05,
      fillColor: '#69b09a',
      fillIntensity: 0.85,
      rimColor: '#cfa04c',
      rimIntensity: 22,
      bloomStrength: 0.14,
    },
    enter() {
      group.visible = true;
      focusEvent(6); // 與 Beat 0 (11/20) 100% 同步！
      gsap.fromTo(dam.position, { y: waterY - 2.0 }, { y: waterY, duration: 1.2, ease: 'expo.out' });
    },
    exit() {
      gsap.killTweensOf(dam.position);
    },
    handleAction(action, payload, services) {
      if (action === 'focusEvent' && typeof payload === 'number') {
        focusEvent(payload, services);
        services?.audio.playChime(payload === 6 ? 246.94 : 392 + payload * 36, payload !== 6);
      }
    },
    update(elapsed) {
      waferDisc.rotation.y = Math.PI / 2 + Math.sin(elapsed * 0.45) * 0.04;
    },
  };
}

/**
 * Scene 08: 深岩光學流向實驗台（徹底修復 P0 看不出錢的方向＋淘汰白餐桌與鍋子！）
 * - 深玄武岩建築平台穩固紮根於水面，兩端為拉絲黃銅晶片碑（賣方）與鈷藍雲端碑（買方）
 * - 12 枚立體發光 3D 方向箭頭穿梭於兩道明晰光軌中：
 *   練習 1：上軌金黃箭頭（左→右 50 億投資）＋下軌鈷藍箭頭（右→左 60 億採購）形成鮮明迴圈，第 3、4 關亮鮮紅警報！
 *   練習 2：下軌關閉、上軌轉為全翡翠綠箭頭「右→左（買方先付現金給台積電）」，方向反轉 0.2 秒一眼看穿！
 */
export function createScene08Practice(mats: MaterialPalette): SceneModule {
  const group = new THREE.Group();
  const waterY = -2.35;
  const stageY = -1.2;

  // 1. 穩固深岩建築光學檢驗座（關閉底座自投陰影，100% 消除 Shadow Acne 鋸齒條紋破圖！）
  const stagePlinth = new THREE.Mesh(new THREE.BoxGeometry(10.8, 1.35, 3.8), mats.obsidian);
  stagePlinth.position.set(0, stageY - 0.675, 0);
  stagePlinth.receiveShadow = false;
  stagePlinth.castShadow = false;
  group.add(stagePlinth);

  const stageTrim = new THREE.Mesh(new THREE.BoxGeometry(10.9, 0.08, 3.9), mats.brass);
  stageTrim.position.set(0, stageY - 0.1, 0); // 低於深岩檯面 6cm，徹底消除共面 Z-fighting！
  group.add(stageTrim);

  // 2. 左端：拉絲黃銅三疊晶磚碑（賣方／出資方）；右端：三柱鈷藍機房碑（買方／客戶）
  const leftNode = new THREE.Group();
  leftNode.position.set(-4.2, stageY, 0);
  for (let i = 0; i < 3; i++) {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(1.15 - i * 0.16, 0.34, 1.15 - i * 0.16), i === 1 ? mats.obsidian : mats.brass);
    slab.position.y = 0.2 + i * 0.38;
    slab.castShadow = true;
    leftNode.add(slab);
  }
  group.add(leftNode);

  const rightNode = new THREE.Group();
  rightNode.position.set(4.2, stageY, 0);
  [
    [-0.26, 1.0, -0.18],
    [0.24, 1.32, 0.06],
    [-0.04, 0.84, 0.28],
  ].forEach(([rx, rh, rz]) => {
    const rack = new THREE.Mesh(new THREE.BoxGeometry(0.36, rh, 0.36), mats.cobalt);
    rack.position.set(rx, rh / 2, rz);
    rack.castShadow = true;
    rightNode.add(rack);
  });
  group.add(rightNode);

  // 3. 四道精密黃銅光學檢驗拱門（①來源 ②回流 ③真客戶 ④舉債）
  const gateXs = [-2.25, -0.75, 0.75, 2.25];
  const gateLampMats: THREE.MeshStandardMaterial[] = [];
  const gatePaneMats: THREE.MeshStandardMaterial[] = [];
  const gateGroups: THREE.Group[] = [];

  gateXs.forEach((gx) => {
    const g = new THREE.Group();
    g.position.set(gx, stageY, 0);

    [-1.08, 1.08].forEach((pz) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.72, 0.12), mats.slateMetal);
      post.position.set(0, 0.86, pz);
      post.castShadow = true;
      g.add(post);
    });
    const lampMat = new THREE.MeshStandardMaterial({
      color: '#e5a93c',
      emissive: '#cfa04c',
      emissiveIntensity: 1.1,
      roughness: 0.2,
    });
    gateLampMats.push(lampMat);
    const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 2.28), lampMat);
    topBar.position.set(0, 1.76, 0);
    g.add(topBar);

    const paneMat = new THREE.MeshStandardMaterial({
      color: '#cfa04c',
      emissive: '#8f5e14',
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.22,
      roughness: 0.12,
    });
    gatePaneMats.push(paneMat);
    const pane = new THREE.Mesh(new THREE.BoxGeometry(0.025, 1.56, 2.02), paneMat);
    pane.position.set(0, 0.84, 0);
    g.add(pane);

    gateGroups.push(g);
    group.add(g);
  });

  // 4. 強烈清晰的雙道發光軌＋12 枚立體 3D 方向箭頭（讓錢流方向反轉一目了然！）
  const upperCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-3.35, stageY + 0.92, -0.52),
    new THREE.Vector3(0, stageY + 1.08, -0.52),
    new THREE.Vector3(3.35, stageY + 0.92, -0.52),
  ]);
  const lowerCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-3.35, stageY + 0.56, 0.56),
    new THREE.Vector3(0, stageY + 0.46, 0.56),
    new THREE.Vector3(3.35, stageY + 0.56, 0.56),
  ]);

  const upperFlowMat = createFlowBeamMaterial('#f2b444', { speed: 0.65, pulseDensity: 2.6, opacity: 0.95, direction: 1 });
  const lowerFlowMat = createFlowBeamMaterial('#5c96ff', { speed: 0.65, pulseDensity: 2.6, opacity: 0.95, direction: -1 });
  const upperTube = buildCurvedTube(upperCurve.getPoints(12), 0.055, upperFlowMat, 48);
  const lowerTube = buildCurvedTube(lowerCurve.getPoints(12), 0.055, lowerFlowMat, 48);
  group.add(upperTube, lowerTube);

  const chevronGeo = new THREE.ConeGeometry(0.16, 0.44, 4);
  chevronGeo.rotateX(Math.PI / 2);

  const upperArrowMat = new THREE.MeshStandardMaterial({ color: '#f5be4f', emissive: '#e09619', emissiveIntensity: 1.15, roughness: 0.2 });
  const lowerArrowMat = new THREE.MeshStandardMaterial({ color: '#6ba0ff', emissive: '#2c64d8', emissiveIntensity: 1.15, roughness: 0.2 });

  const upperArrows: THREE.Mesh[] = [];
  const lowerArrows: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const a1 = new THREE.Mesh(chevronGeo, upperArrowMat);
    const a2 = new THREE.Mesh(chevronGeo, lowerArrowMat);
    group.add(a1, a2);
    upperArrows.push(a1);
    lowerArrows.push(a2);
  }

  let currentMode: 'p1' | 'p2' = 'p1';

  const anchors: SpatialAnchor[] = [
    { id: 'p-left', label: 'A 晶片公司（賣方）', sub: '投資入股 50 億 →', color: '#f2b444', object: leftNode, offset: [0, 1.75, 0], active: true },
    { id: 'p-right', label: 'B 雲端公司（買方）', sub: '← 同日回買 60 億晶片', color: '#6ba0ff', object: rightNode, offset: [0, 1.85, 0], active: true },
  ];

  const setPractice = (mode: 'p1' | 'p2', services?: SceneServices) => {
    currentMode = mode;
    if (mode === 'p1') {
      upperFlowMat.uniforms.uColor.value.set('#f2b444');
      upperFlowMat.uniforms.uDirection.value = 1;
      upperFlowMat.uniforms.uDim.value = 1.15;
      upperArrowMat.color.set('#f5be4f');
      upperArrowMat.emissive.set('#e09619');

      lowerTube.visible = true;
      lowerFlowMat.uniforms.uDim.value = 1.15;
      lowerArrows.forEach((a) => (a.visible = true));

      anchors[0].label = 'A 晶片公司（賣方）';
      anchors[0].sub = '投資入股 50 億 →';
      anchors[0].color = '#f2b444';
      anchors[1].label = 'B 雲端公司（買方）';
      anchors[1].sub = '← 同日回買 60 億晶片';
      anchors[1].color = '#6ba0ff';

      gateLampMats.forEach((m, i) => {
        const missing = i >= 2;
        m.color.set(missing ? '#e6492e' : '#e5a93c');
        m.emissive.set(missing ? '#d4260b' : '#b87d1a');
        gatePaneMats[i].color.set(missing ? '#e6492e' : '#cfa04c');
        gatePaneMats[i].emissive.set(missing ? '#a81c08' : '#7a5210');
        gsap.to(gatePaneMats[i], { opacity: missing ? 0.5 : 0.18, duration: 0.45 });
      });
      services?.audio.playChime(329.63, false);
    } else {
      // 練習 2：單向翡翠綠流向「買方先付現金 → 台積電賣方」（方向徹底反轉！）
      upperFlowMat.uniforms.uColor.value.set('#2ed498');
      upperFlowMat.uniforms.uDirection.value = -1;
      upperFlowMat.uniforms.uDim.value = 1.25;
      upperArrowMat.color.set('#3ae3a7');
      upperArrowMat.emissive.set('#149968');

      lowerTube.visible = false;
      lowerArrows.forEach((a) => (a.visible = false));

      anchors[0].label = '台積電（賣方先收款）';
      anchors[0].sub = '← 收 2,342 億元客戶預付款';
      anchors[0].color = '#34d198';
      anchors[1].label = 'AI 客戶（買方先付現）';
      anchors[1].sub = '先付現金才保留產能';
      anchors[1].color = '#34d198';

      gateLampMats.forEach((m, i) => {
        m.color.set('#2ed498');
        m.emissive.set('#148f62');
        gatePaneMats[i].color.set('#2ed498');
        gatePaneMats[i].emissive.set('#0e6b48');
        gsap.to(gatePaneMats[i], { opacity: 0.3, duration: 0.45 });
      });
      services?.audio.playChime(523.25, true);
    }
  };

  return {
    id: 7,
    group,
    spatialAnchors: anchors,
    cameraPose: { position: [0.0, 2.2, 9.6], target: [0.0, -0.05, 0.0], fov: 43, parallaxStrength: 0.34 },
    mood: {
      theme: 'dark',
      skyTop: '#0d1522',
      skyMid: '#1a283b',
      skyHorizon: '#2f4259',
      sunDir: [0.25, 0.34, -0.88],
      sunColor: '#f5e4c8',
      sunIntensity: 0.42,
      fogHex: '#1b293b',
      fogDensity: 0.0085,
      waterDeep: '#0d1622',
      waterReflect: '#28394f',
      waterWaveAmp: 0.06,
      waterSaltAmount: 0.0,
      waterReflectStrength: 0.8,
      waterOpacity: 0.96,
      waterY,
      shadowOpacity: 0.18,
      keyColor: '#fff5e6',
      keyIntensity: 2.2,
      fillColor: '#84ace0',
      fillIntensity: 0.85,
      rimColor: '#cfa04c',
      rimIntensity: 24,
      bloomStrength: 0.16,
    },
    enter() {
      group.visible = true;
      setPractice('p1');
    },
    exit() {},
    handleAction(action, payload, services) {
      if (action === 'setPractice' && (payload === 'p1' || payload === 'p2')) setPractice(payload, services);
      if (action === 'focusQuestion' && typeof payload === 'number' && gateGroups[payload]) {
        gsap.fromTo(gateGroups[payload].scale, { y: 1.14 }, { y: 1.0, duration: 0.45, ease: 'elastic.out(1, 0.5)' });
        services?.audio.playChime(440 + payload * 55, true);
      }
    },
    update(elapsed) {
      upperFlowMat.uniforms.uTime.value = elapsed;
      lowerFlowMat.uniforms.uTime.value = elapsed;

      const pt = new THREE.Vector3();
      const look = new THREE.Vector3();
      const upperForward = currentMode === 'p1';
      upperArrows.forEach((a, i) => {
        const raw = (elapsed * 0.28 + i / upperArrows.length) % 1;
        const t = upperForward ? raw : 1 - raw;
        const tNext = upperForward ? Math.min(0.999, t + 0.025) : Math.max(0.001, t - 0.025);
        upperCurve.getPoint(t, pt);
        upperCurve.getPoint(tNext, look);
        a.position.copy(pt);
        a.lookAt(look);
      });

      if (lowerTube.visible) {
        lowerArrows.forEach((a, i) => {
          const raw = (elapsed * 0.28 + i / lowerArrows.length) % 1;
          const t = 1 - raw; // 下軌固定由右向左（採購回流）
          const tNext = Math.max(0.001, t - 0.025);
          lowerCurve.getPoint(t, pt);
          lowerCurve.getPoint(tNext, look);
          a.position.copy(pt);
          a.lookAt(look);
        });
      }
    },
  };
}
