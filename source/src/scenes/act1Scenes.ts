import * as THREE from 'three';
import gsap from 'gsap';
import { SceneModule, SceneServices, SpatialAnchor } from './types';
import {
  MaterialPalette,
  buildCurvedTube,
  createSculptedHumanFigure,
} from './sharedMaterials';
import { createFlowBeamMaterial } from '../engine/ShaderLib';
import {
  createBreakfastSignTexture,
  createCrashWallTexture,
  createTowerFacadeTexture,
} from '../engine/DiegeticTexture';
import { AI_DEAL_CASES } from '../data/deckData';

/**
 * Scene 01: 鹽湖十層樓紙牆（純淨空靈構圖，零干擾黑柱！）
 * - 移除左側雜亂黑柱，讓整片烏尤尼鏡面鹽湖一路延伸至金黃夕陽大氣霧
 * - 一體成型深炭黑羊毛大衣人物剪影立於前景左側（x = -3.75, scale = 0.72），完全閃開圖表 $125.53 並營造十層樓敬畏尺度
 */
export function createScene01Crash(mats: MaterialPalette): SceneModule {
  const group = new THREE.Group();
  const waterY = -2.2;

  const wallGroup = new THREE.Group();
  wallGroup.position.set(0.35, waterY, -3.6);
  group.add(wallGroup);

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(11.3, 0.2, 0.72), mats.obsidian);
  plinth.position.y = 0.1;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  wallGroup.add(plinth);

  const wallW = 10.9;
  const wallH = 6.58;
  const wallMat = new THREE.MeshStandardMaterial({
    map: createCrashWallTexture(),
    bumpMap: mats.textures.paperBump,
    bumpScale: 0.01,
    roughness: 0.86,
    metalness: 0.0,
  });

  const wallBody = new THREE.Mesh(new THREE.BoxGeometry(wallW, wallH, 0.18), [
    mats.obsidian,
    mats.obsidian,
    mats.obsidian,
    mats.obsidian,
    wallMat,
    mats.obsidian,
  ]);
  wallBody.position.y = 0.2 + wallH / 2;
  wallBody.castShadow = true;
  wallBody.receiveShadow = true;
  wallGroup.add(wallBody);

  const topTrim = new THREE.Mesh(new THREE.BoxGeometry(wallW + 0.04, 0.05, 0.22), mats.brass);
  topTrim.position.y = 0.2 + wallH + 0.025;
  wallGroup.add(topTrim);

  // 博物館級雕塑人物（縮至 0.72 精準建築比例尺，完全不擋圖表文字，腳底立於濕潤鹽灘倒影中）
  const human = createSculptedHumanFigure(mats.silhouette, 0.74);
  human.position.set(-3.75, waterY, 2.25);
  human.rotation.y = 0.42;
  group.add(human);

  return {
    id: 0,
    group,
    cameraPose: { position: [0.35, 0.72, 10.6], target: [0.25, 0.42, -3.5], fov: 43, parallaxStrength: 0.32 },
    mood: {
      theme: 'light',
      skyTop: '#2a3e58',
      skyMid: '#cf956c',
      skyHorizon: '#f4d7b7',
      sunDir: [0.28, 0.16, -0.94],
      sunColor: '#fff1d6',
      sunIntensity: 0.74,
      fogHex: '#eed5b8',
      fogDensity: 0.0068,
      waterDeep: '#2e3a47',
      waterReflect: '#e6c29d',
      waterWaveAmp: 0.05,
      waterSaltAmount: 0.8,
      waterReflectStrength: 0.88,
      waterOpacity: 0.97,
      waterY,
      shadowOpacity: 0.24,
      keyColor: '#fff3de',
      keyIntensity: 2.35,
      fillColor: '#9ebad9',
      fillIntensity: 0.85,
      rimColor: '#e2a64c',
      rimIntensity: 20,
      bloomStrength: 0.1,
    },
    enter() {
      group.visible = true;
      gsap.fromTo(wallGroup.position, { y: waterY - 2.4 }, { y: waterY, duration: 1.25, ease: 'expo.out' });
      gsap.fromTo(human.position, { z: 3.1 }, { z: 2.25, duration: 1.2, ease: 'power3.out' });
    },
    exit() {
      gsap.killTweensOf(wallGroup.position);
      gsap.killTweensOf(human.position);
    },
    update(elapsed) {
      human.rotation.y = 0.42 + Math.sin(elapsed * 0.35) * 0.02;
    },
  };
}

/**
 * Scene 02: 尺度震撼 — 街角暖光台灣小早餐店 vs. 玻璃帷幕四兆元 AI 摩天機房
 * - 淘汰「油桶煙囪」與「大墓碑」！改為精工拉絲黃銅豎框＋深色反光帷幕玻璃的現代建築摩天塔
 * - 前景早餐店內設吧台、吊燈暖光與單一位自然姿態雕塑顧客（絕非複製人），上下安全距充裕零裁切
 */
export function createScene02Foundation(mats: MaterialPalette): SceneModule {
  const group = new THREE.Group();
  const waterY = -2.2;

  // 1. 左前：街角溫馨台灣小早餐店
  const shop = new THREE.Group();
  shop.position.set(-2.5, waterY, 1.75);
  shop.rotation.y = 0.26;
  group.add(shop);

  const sidewalk = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.16, 2.3), mats.alabaster);
  sidewalk.position.y = 0.08;
  sidewalk.receiveShadow = true;
  shop.add(sidewalk);

  const shopBody = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.5, 1.4), mats.plaster);
  shopBody.position.set(0, 0.16 + 0.75, -0.1);
  shopBody.castShadow = true;
  shopBody.receiveShadow = true;
  shop.add(shopBody);

  // 深色木質門窗框＋暖黃室內發光櫥窗＋2 盞小吊燈
  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.72, 0.1), mats.walnut);
  winFrame.position.set(0, 0.98, 0.6);
  const warmGlass = new THREE.MeshStandardMaterial({
    color: '#ffe3a6',
    emissive: '#f2a138',
    emissiveIntensity: 0.72,
    roughness: 0.18,
  });
  const winPane = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.58, 0.06), warmGlass);
  winPane.position.set(0, 0.98, 0.64);
  shop.add(winFrame, winPane);

  const counter = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.09, 0.36), mats.walnut);
  counter.position.set(0, 0.62, 0.74);
  counter.castShadow = true;
  shop.add(counter);

  // 翡翠綠斜角遮陽棚＋左右細鋼支撐桿
  const awning = new THREE.Mesh(new THREE.BoxGeometry(2.32, 0.07, 0.76), mats.jade);
  awning.position.set(0, 1.44, 0.86);
  awning.rotation.x = 0.26;
  awning.castShadow = true;
  shop.add(awning);

  const signMat = new THREE.MeshStandardMaterial({
    map: createBreakfastSignTexture('小陳早餐店', '營收 30,000 − 成本 25,000 ＝ 獲利 5,000'),
    roughness: 0.52,
  });
  const signBoard = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.66, 0.12), [
    mats.jade,
    mats.jade,
    mats.jade,
    mats.jade,
    signMat,
    mats.jade,
  ]);
  signBoard.position.set(0, 2.04, 0.56);
  signBoard.castShadow = true;
  shop.add(signBoard);

  // 單一位自然凝望菜單的雕塑顧客（絕非兩個一模一樣複製人！）
  const customer = createSculptedHumanFigure(mats.silhouette, 0.62);
  customer.position.set(-0.35, 0.16, 0.98);
  customer.rotation.y = Math.PI - 0.22;
  shop.add(customer);

  // 2. 右側：精工玻璃帷幕四兆元 AI 超級機房摩天樓（Foster+Partners 建築模型美學！）
  const skyscraper = new THREE.Group();
  skyscraper.position.set(2.35, waterY, -3.1);
  group.add(skyscraper);

  const towerPlinth = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.34, 2.8), mats.obsidian);
  towerPlinth.position.y = 0.17;
  towerPlinth.castShadow = true;
  towerPlinth.receiveShadow = true;
  skyscraper.add(towerPlinth);

  const towerH = 7.6;
  const towerW = 3.8;
  const towerD = 1.9;
  const facadeMat = new THREE.MeshPhysicalMaterial({
    map: createTowerFacadeTexture(),
    roughness: 0.24,
    metalness: 0.32,
    clearcoat: 0.65,
    clearcoatRoughness: 0.18,
  });

  const mainTower = new THREE.Mesh(new THREE.BoxGeometry(towerW, towerH, towerD), [
    mats.slateMetal,
    mats.slateMetal,
    mats.obsidian,
    mats.obsidian,
    facadeMat,
    mats.slateMetal,
  ]);
  mainTower.position.y = 0.34 + towerH / 2;
  mainTower.castShadow = true;
  mainTower.receiveShadow = true;
  skyscraper.add(mainTower);

  // 僅於大樓左右兩側設精工黃銅外框柱（絕不從文字正面中間切過去！）
  [-1.95, 1.95].forEach((mx) => {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.1, towerH + 0.12, towerD + 0.08), mats.brass);
    mullion.position.set(mx, 0.34 + towerH / 2, 0);
    skyscraper.add(mullion);
  });

  // 副翼冷卻散熱玻璃副塔（層次豐富，非油桶煙囪！）
  const wing = new THREE.Mesh(new THREE.BoxGeometry(1.55, 5.4, 1.55), mats.obsidian);
  wing.position.set(2.75, 0.34 + 2.7, -0.2);
  wing.castShadow = true;
  skyscraper.add(wing);

  for (let i = 0; i < 8; i++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.06, 1.62), i === 7 ? mats.amberGlow : mats.brass);
    fin.position.set(2.75, 1.0 + i * 0.62, -0.2);
    skyscraper.add(fin);
  }

  // 頂部極簡建築停機坪／電力皇冠
  const roofCap = new THREE.Mesh(new THREE.BoxGeometry(towerW + 0.18, 0.16, towerD + 0.18), mats.brass);
  roofCap.position.y = 0.34 + towerH + 0.08;
  skyscraper.add(roofCap);

  const anchors: SpatialAnchor[] = [
    {
      id: 'shop-scale',
      label: '小陳早餐店｜一天 30,000 元',
      sub: '扣掉成本 25,000，獲利 5,000',
      color: '#208a66',
      object: shop,
      offset: [0, 2.85, 0.3],
      active: true,
    },
    {
      id: 'tower-gw',
      label: 'AI 超級資料中心｜逾新台幣 4 兆元',
      sub: '單一機房耗電 1 GW ≈ 一座大型核電廠',
      color: '#cfa04c',
      object: skyscraper,
      offset: [0.3, 8.45, 0],
      active: false,
    },
  ];

  return {
    id: 1,
    group,
    spatialAnchors: anchors,
    cameraPose: { position: [-0.6, 1.45, 11.4], target: [0.4, 1.55, -1.6], fov: 44, parallaxStrength: 0.34 },
    mood: {
      theme: 'light',
      skyTop: '#56799e',
      skyMid: '#dac7b0',
      skyHorizon: '#f2e7d7',
      sunDir: [0.35, 0.28, -0.88],
      sunColor: '#fff5e0',
      sunIntensity: 0.68,
      fogHex: '#ece2d3',
      fogDensity: 0.0078,
      waterDeep: '#485d72',
      waterReflect: '#e4d8c8',
      waterWaveAmp: 0.05,
      waterSaltAmount: 0.62,
      waterReflectStrength: 0.78,
      waterOpacity: 0.96,
      waterY,
      shadowOpacity: 0.22,
      keyColor: '#fff6e6',
      keyIntensity: 2.25,
      fillColor: '#a6c2e0',
      fillIntensity: 0.85,
      rimColor: '#dfb05a',
      rimIntensity: 20,
      bloomStrength: 0.12,
    },
    enter() {
      group.visible = true;
      anchors[0].active = true;
      anchors[1].active = false;
      gsap.fromTo(skyscraper.position, { y: waterY - 2.4 }, { y: waterY, duration: 1.2, ease: 'expo.out' });
    },
    exit() {
      gsap.killTweensOf(skyscraper.position);
    },
    handleAction(action, payload, services) {
      if (action === 'focusScale' && (payload === 'high' || payload === 'low')) {
        if (payload === 'low') {
          anchors[0].active = true;
          anchors[1].active = false;
          services?.cameraRig.setFocusOffset([-2.2, -1.15, -2.8], [-2.55, -2.05, 1.8], 1.1);
          services?.audio.playChime(392, true);
        } else {
          anchors[0].active = false;
          anchors[1].active = true;
          services?.cameraRig.setFocusOffset([1.2, 1.35, 1.5], [1.9, 1.25, -1.2], 1.15);
          services?.audio.playChime(523.25, true);
        }
      }
    },
    update() {},
  };
}

/**
 * Scene 03: 老王麵粉廠 × 小陳早餐店（零幽靈斷弧、零漂浮縫隙、清楚方向箭頭！）
 * - 石造碼頭深埋水下 y = -3.2 並設深色濕水線，徹底消除漂浮間隙
 * - 空中 1,000 萬投資 ⇄ 採購軌道加上 3D 方向箭頭與外部客人現金箭頭；情境 B 徹底隱藏光管與箭頭（絕無殘骸！）
 */
export function createScene03Bakery(mats: MaterialPalette): SceneModule {
  const group = new THREE.Group();
  const waterY = -2.0;
  const deckY = -1.62;

  // 1. 深埋水下的石造運河碼頭（底達 -3.2 絕無漂浮縫隙！）
  const quay = new THREE.Mesh(new THREE.BoxGeometry(11.6, 1.6, 4.3), mats.alabaster);
  quay.position.set(0, deckY - 0.8, 0);
  quay.receiveShadow = true;
  quay.castShadow = true;
  group.add(quay);

  // 水線濕石暗帶（讓石岸與倒影無縫貼合）
  const wetBand = new THREE.Mesh(new THREE.BoxGeometry(11.66, 0.24, 4.36), mats.obsidian);
  wetBand.position.set(0, waterY - 0.04, 0);
  group.add(wetBand);

  const quayTrim = new THREE.Mesh(new THREE.BoxGeometry(11.72, 0.08, 4.42), mats.bronze);
  quayTrim.position.set(0, deckY - 0.1, 0); // 低於碼頭頂面 6cm，徹底消除共面 Z-fighting！
  group.add(quayTrim);

  // 2. 左側：老王麵粉廠（紅磚雙穀倉＋石造磨坊屋＋引水木槽＋雙墩水車）
  const mill = new THREE.Group();
  mill.position.set(-3.55, deckY, -0.15);
  group.add(mill);

  [-0.78, 0.42].forEach((sx, i) => {
    const h = i === 0 ? 2.6 : 2.2;
    const silo = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.58, h, 28), mats.terracotta);
    silo.position.set(sx, h / 2, -0.2);
    silo.castShadow = true;
    mill.add(silo);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.64, 0.5, 28), mats.bronze);
    cap.position.set(sx, h + 0.25, -0.2);
    mill.add(cap);
  });

  // 磨坊主屋（加上實木大門、暖光格窗與斜角屋簷，絕非空白方塊！）
  const millHouse = new THREE.Mesh(new THREE.BoxGeometry(1.52, 1.18, 0.96), mats.plaster);
  millHouse.position.set(-0.18, 0.59, 0.72);
  millHouse.castShadow = true;
  const millRoof = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.14, 1.1), mats.obsidian);
  millRoof.position.set(-0.18, 1.23, 0.72);
  const millDoor = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.62, 0.06), mats.walnut);
  millDoor.position.set(-0.48, 0.31, 1.21);
  const millWin = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.36, 0.06),
    new THREE.MeshStandardMaterial({ color: '#ffd996', emissive: '#d88c2c', emissiveIntensity: 0.45, roughness: 0.25 })
  );
  millWin.position.set(0.18, 0.66, 1.21);
  mill.add(millHouse, millRoof, millDoor, millWin);

  // 獨立於穀倉右側的木造黃銅水車（流暢弧形引水流帶入水輪葉片）
  const flume = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.12, 0.24), mats.walnut);
  flume.position.set(1.1, 1.72, 0);
  const waterPour = buildCurvedTube(
    [new THREE.Vector3(1.52, 1.68, 0), new THREE.Vector3(1.68, 1.56, 0), new THREE.Vector3(1.75, 1.28, 0)],
    0.075,
    new THREE.MeshPhysicalMaterial({ color: '#7cc6e8', transparent: true, opacity: 0.68, roughness: 0.1 }),
    20
  );
  mill.add(flume, waterPour);

  const wheelPierL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.12, 0.26), mats.obsidian);
  wheelPierL.position.set(1.75, 0.56, -0.44);
  const wheelPierR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.12, 0.26), mats.obsidian);
  wheelPierR.position.set(1.75, 0.56, 0.44);
  const wheelAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 1.05, 16), mats.brass);
  wheelAxle.rotation.x = Math.PI / 2;
  wheelAxle.position.set(1.75, 0.95, 0);
  mill.add(wheelPierL, wheelPierR, wheelAxle);

  const waterWheel = new THREE.Group();
  waterWheel.position.set(1.75, 0.95, 0);
  [-0.22, 0.22].forEach((wz) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.042, 10, 32), mats.walnut);
    rim.position.z = wz;
    waterWheel.add(rim);
  });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.32, 0.04), mats.bronze);
    spoke.rotation.z = a;
    spoke.position.z = -0.22;
    const spoke2 = spoke.clone();
    spoke2.position.z = 0.22;
    const paddle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.46), mats.brass);
    paddle.position.set(Math.cos(a) * 0.66, Math.sin(a) * 0.66, 0);
    paddle.rotation.z = a;
    waterWheel.add(spoke, spoke2, paddle);
  }
  mill.add(waterWheel);

  // 3. 右側：小陳早餐店＋兩間街坊分店（零多餘怪方塊、零複製人木偶！）
  const shopCluster = new THREE.Group();
  shopCluster.position.set(3.2, deckY, -0.15);
  group.add(shopCluster);

  const windowMat = new THREE.MeshStandardMaterial({
    color: '#ffe4a8',
    emissive: '#f2a638',
    emissiveIntensity: 0.85,
    roughness: 0.18,
  });

  const mainShop = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.42, 1.38), mats.plaster);
  mainShop.position.set(-0.25, 0.71, 0);
  mainShop.castShadow = true;
  shopCluster.add(mainShop);

  const mainRoof = new THREE.Mesh(new THREE.ConeGeometry(1.56, 0.62, 4), mats.jade);
  mainRoof.rotation.y = Math.PI / 4;
  mainRoof.position.set(-0.25, 1.72, 0);
  mainRoof.castShadow = true;
  shopCluster.add(mainRoof);

  const mainWin = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.54, 0.06), windowMat);
  mainWin.position.set(-0.25, 0.78, 0.7);
  shopCluster.add(mainWin);

  const signPlate = new THREE.Mesh(
    new THREE.BoxGeometry(1.62, 0.42, 0.08),
    new THREE.MeshStandardMaterial({ map: createBreakfastSignTexture('小陳早餐店', '1,000 萬擴張分店'), roughness: 0.5 })
  );
  signPlate.position.set(-0.25, 1.48, 0.74);
  shopCluster.add(signPlate);

  [
    [1.3, 0.92, -0.35],
    [-1.45, 0.82, -0.75],
  ].forEach(([bx, bh, bz]) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.92, bh, 0.8), mats.plaster);
    b.position.set(bx, bh / 2, bz);
    b.castShadow = true;
    const r = new THREE.Mesh(new THREE.ConeGeometry(0.72, 0.36, 4), mats.jade);
    r.rotation.y = Math.PI / 4;
    r.position.set(bx, bh + 0.18, bz);
    const w = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.3, 0.05), windowMat);
    w.position.set(bx, bh * 0.54, bz + 0.41);
    shopCluster.add(b, r, w);
  });

  // 兩位不同身高與轉角的自然雕塑顧客（情境 B 退場）
  const customerGroup = new THREE.Group();
  const c1 = createSculptedHumanFigure(mats.silhouette, 0.46);
  c1.position.set(-0.65, 0, 1.08);
  c1.rotation.y = Math.PI - 0.32;
  const c2 = createSculptedHumanFigure(mats.silhouette, 0.41);
  c2.position.set(0.35, 0, 1.15);
  c2.rotation.y = Math.PI + 0.25;
  customerGroup.add(c1, c2);
  shopCluster.add(customerGroup);

  // 4. 清楚具方向性的 3D 雙弧金流＋外部客流箭頭（情境 B 全部徹底隱藏，絕無殘骸！）
  const investPts = [
    new THREE.Vector3(-2.5, 1.05, -0.3),
    new THREE.Vector3(-0.2, 2.3, -0.35),
    new THREE.Vector3(2.15, 1.05, -0.3),
  ];
  const buyPts = [
    new THREE.Vector3(2.15, 0.72, 0.65),
    new THREE.Vector3(-0.2, 1.48, 0.85),
    new THREE.Vector3(-2.5, 0.72, 0.65),
  ];
  const extPts = [
    new THREE.Vector3(6.8, -0.75, 1.25),
    new THREE.Vector3(5.1, -1.05, 1.15),
    new THREE.Vector3(3.65, -1.22, 0.95),
  ];

  const investMat = createFlowBeamMaterial('#e5a93c', { speed: 0.45, pulseDensity: 2.4, opacity: 0.9 });
  const buyMat = createFlowBeamMaterial('#2ea87c', { speed: 0.48, pulseDensity: 2.4, opacity: 0.9 });
  const extMat = createFlowBeamMaterial('#30c28f', { speed: 0.72, pulseDensity: 2.8, opacity: 0.92 });

  const flowGroup = new THREE.Group();
  const investTube = buildCurvedTube(investPts, 0.058, investMat, 56);
  const buyTube = buildCurvedTube(buyPts, 0.058, buyMat, 56);
  const extTube = buildCurvedTube(extPts, 0.054, extMat, 40);
  flowGroup.add(investTube, buyTube, extTube);
  group.add(flowGroup);

  const investCurve = new THREE.CatmullRomCurve3(investPts);
  const buyCurve = new THREE.CatmullRomCurve3(buyPts);
  const extCurve = new THREE.CatmullRomCurve3(extPts);

  const arrowGeo = new THREE.ConeGeometry(0.12, 0.34, 14);
  arrowGeo.rotateX(Math.PI / 2); // 尖端指向 +Z 便於 lookAt 切線方向
  const arrowItems: Array<{ mesh: THREE.Mesh; curve: THREE.CatmullRomCurve3; offset: number; speed: number }> = [];
  for (let i = 0; i < 4; i++) {
    const m1 = new THREE.Mesh(arrowGeo, mats.amberGlow);
    flowGroup.add(m1);
    arrowItems.push({ mesh: m1, curve: investCurve, offset: i / 4, speed: 0.24 });

    const m2 = new THREE.Mesh(arrowGeo, mats.jade);
    flowGroup.add(m2);
    arrowItems.push({ mesh: m2, curve: buyCurve, offset: i / 4, speed: 0.24 });
  }
  for (let i = 0; i < 3; i++) {
    const m3 = new THREE.Mesh(arrowGeo, mats.jade);
    flowGroup.add(m3);
    arrowItems.push({ mesh: m3, curve: extCurve, offset: i / 3, speed: 0.35 });
  }

  // 5. 暴風細雨（情境 B 顯示）
  const rainCount = 190;
  const rainGeo = new THREE.BufferGeometry();
  const rainPos = new Float32Array(rainCount * 6);
  for (let i = 0; i < rainCount; i++) {
    const rx = (Math.random() - 0.5) * 18;
    const ry = Math.random() * 9 - 1.5;
    const rz = (Math.random() - 0.5) * 9;
    rainPos[i * 6 + 0] = rx;
    rainPos[i * 6 + 1] = ry;
    rainPos[i * 6 + 2] = rz;
    rainPos[i * 6 + 3] = rx - 0.14;
    rainPos[i * 6 + 4] = ry - 0.48;
    rainPos[i * 6 + 5] = rz;
  }
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  const rainMat = new THREE.LineBasicMaterial({ color: '#b4c4d8', transparent: true, opacity: 0 });
  group.add(new THREE.LineSegments(rainGeo, rainMat));

  let scenario: 'A' | 'B' = 'A';
  let wheelSpeed = 1.0;

  const sunnyMood = {
    theme: 'light' as const,
    skyTop: '#4c729c',
    skyMid: '#d9c8b4',
    skyHorizon: '#f2e6d6',
    sunDir: [0.32, 0.34, -0.88] as [number, number, number],
    sunColor: '#fff3dc',
    sunIntensity: 0.74,
    fogHex: '#e9ded0',
    fogDensity: 0.0078,
    waterDeep: '#365269',
    waterReflect: '#e4d6c4',
    waterWaveAmp: 0.14,
    waterSaltAmount: 0.0,
    waterReflectStrength: 0.78,
    waterOpacity: 0.96,
    waterY,
    shadowOpacity: 0.24,
    keyColor: '#fff4e0',
    keyIntensity: 2.25,
    fillColor: '#a4c2e4',
    fillIntensity: 0.85,
    rimColor: '#e2aa4a',
    rimIntensity: 20,
    bloomStrength: 0.12,
  };

  const stormMood = {
    theme: 'dark' as const,
    skyTop: '#0d131c',
    skyMid: '#1f2936',
    skyHorizon: '#3c4857',
    sunDir: [-0.25, 0.14, -0.94] as [number, number, number],
    sunColor: '#9fb0c4',
    sunIntensity: 0.22,
    fogHex: '#25303d',
    fogDensity: 0.014,
    waterDeep: '#0d151f',
    waterReflect: '#313d4a',
    waterWaveAmp: 0.44,
    waterSaltAmount: 0.0,
    waterReflectStrength: 0.65,
    waterOpacity: 0.96,
    waterY,
    shadowOpacity: 0.14,
    keyColor: '#a8bad0',
    keyIntensity: 1.05,
    fillColor: '#566b85',
    fillIntensity: 0.55,
    rimColor: '#c94b34',
    rimIntensity: 18,
    bloomStrength: 0.1,
  };

  const anchors: SpatialAnchor[] = [
    { id: 'mill', label: '老王麵粉廠', sub: '投資 1,000 萬入股 →', color: '#cfa04c', object: mill, offset: [-0.2, 3.25, 0], active: true },
    { id: 'shop', label: '小陳早餐店', sub: '外部客流湧入 → 雙贏', color: '#218a68', object: shopCluster, offset: [-0.2, 2.55, 0], active: true },
  ];

  const applyScenario = (mode: 'A' | 'B', services?: SceneServices) => {
    scenario = mode;
    if (mode === 'A') {
      services?.transitionWorld(sunnyMood, 1.0);
      flowGroup.visible = true;
      waterPour.visible = true;
      windowMat.color.set('#ffe4a8');
      gsap.to(windowMat, { emissiveIntensity: 0.85, duration: 0.7 });
      gsap.to(rainMat, { opacity: 0, duration: 0.7 });
      gsap.to(extMat.uniforms.uDim, { value: 1.0, duration: 0.7 });
      gsap.to(investMat.uniforms.uDim, { value: 1.0, duration: 0.7 });
      gsap.to(buyMat.uniforms.uDim, { value: 1.0, duration: 0.7 });
      gsap.to(customerGroup.scale, { x: 1, y: 1, z: 1, duration: 0.6, ease: 'back.out(1.4)' });
      anchors[0].sub = '投資 1,000 萬入股 →';
      anchors[1].sub = '外部客流湧入 → 雙贏';
    } else {
      services?.transitionWorld(stormMood, 1.0);
      flowGroup.visible = false;
      waterPour.visible = false;
      windowMat.color.set('#1c2430'); // 暴風雨中店窗真正熄燈變暗！
      gsap.to(windowMat, { emissiveIntensity: 0.0, duration: 0.7 });
      gsap.to(rainMat, { opacity: 0.38, duration: 0.8 });
      gsap.to(customerGroup.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.5, ease: 'power2.in' });
      anchors[0].sub = '營收消失、投資同步蒸發';
      anchors[1].sub = '分店沒人：外部斷流 → 一起受傷';
    }
  };

  return {
    id: 2,
    group,
    spatialAnchors: anchors,
    cameraPose: { position: [0.0, 2.4, 11.4], target: [0.0, 0.2, 0.0], fov: 42, parallaxStrength: 0.36 },
    mood: sunnyMood,
    enter(services) {
      group.visible = true;
      applyScenario('A', services);
    },
    exit() {
      gsap.killTweensOf(windowMat);
      gsap.killTweensOf(rainMat);
    },
    handleAction(action, payload, services) {
      if (action === 'setScenario' && (payload === 'A' || payload === 'B')) {
        applyScenario(payload, services);
        if (payload === 'A') services?.audio.playChime(523.25, true);
        else services?.audio.playChime(233.08, false);
      }
    },
    update(elapsed, delta) {
      investMat.uniforms.uTime.value = elapsed;
      buyMat.uniforms.uTime.value = elapsed;
      extMat.uniforms.uTime.value = elapsed;

      const targetSpeed = scenario === 'A' ? 1.15 : 0.0;
      wheelSpeed += (targetSpeed - wheelSpeed) * Math.min(1, delta * 3.5);
      waterWheel.rotation.z -= delta * wheelSpeed;

      if (flowGroup.visible) {
        const pt = new THREE.Vector3();
        const nextPt = new THREE.Vector3();
        arrowItems.forEach((a) => {
          const t = (elapsed * a.speed + a.offset) % 1;
          a.curve.getPoint(t, pt);
          a.curve.getPoint(Math.min(0.999, t + 0.02), nextPt);
          a.mesh.position.copy(pt);
          a.mesh.lookAt(nextPt);
        });
      }

      if (rainMat.opacity > 0.01) {
        const pos = rainGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < rainCount; i++) {
          let y0 = pos.getY(i * 2) - delta * 11.5;
          let x0 = pos.getX(i * 2) - delta * 2.6;
          if (y0 < waterY) {
            y0 = 6.8 + Math.random() * 2.0;
            x0 = (Math.random() - 0.5) * 18;
          }
          pos.setXYZ(i * 2, x0, y0, pos.getZ(i * 2));
          pos.setXYZ(i * 2 + 1, x0 - 0.14, y0 - 0.48, pos.getZ(i * 2));
        }
        pos.needsUpdate = true;
      }
    },
  };
}

/**
 * Scene 04: 黃銅天文渾天儀星環（修復全部三個 P0！）
 * - P0 #1：清晰耀眼的雙層發光弧線＋流動能量光球＋焦點雙底座發光環（一眼看清誰跟誰交易！）
 * - P0 #2：拉開 OpenAI（東北）與 NVIDIA（中央偏西南）與 CoreWeave 水平空間與字標偏移，零重疊！
 */
export function createScene04Constellation(mats: MaterialPalette): SceneModule {
  const group = new THREE.Group();
  const stage = new THREE.Group();
  stage.position.set(0.25, 0.25, -0.35);
  stage.scale.setScalar(0.84);
  group.add(stage);

  // 精密天文黃銅雙刻度環
  const outerArmillary = new THREE.Mesh(new THREE.TorusGeometry(4.65, 0.038, 14, 128), mats.brass);
  outerArmillary.rotation.x = Math.PI / 2;
  const innerArmillary = new THREE.Mesh(new THREE.TorusGeometry(2.65, 0.024, 12, 96), mats.bronze);
  innerArmillary.rotation.x = Math.PI / 2;
  stage.add(outerArmillary, innerArmillary);

  type RoleKind = 'chip' | 'cloud' | 'lab';
  const nodeSpecs: Array<{
    id: string;
    name: string;
    sub: string;
    role: RoleKind;
    pos: [number, number, number];
    labelOffset: [number, number, number];
    color: string;
    scale: number;
  }> = [
    { id: 'nvda', name: 'NVIDIA 輝達', sub: '供應商・股東・保底買家', role: 'chip', pos: [-0.45, 0.16, 0.35], labelOffset: [0.0, 1.55, 0.1], color: '#e5b34c', scale: 1.24 },
    { id: 'openai', name: 'OpenAI', sub: '獲投資 1,000 億 ⇄ 部署 10 GW', role: 'lab', pos: [2.35, 0.32, -3.15], labelOffset: [0.75, 1.45, 0], color: '#f2ece2', scale: 1.06 },
    { id: 'amd', name: 'AMD', sub: '1.6 億股認股權證 ⇄ 6 GW', role: 'chip', pos: [3.85, 0.06, 1.15], labelOffset: [0.6, 1.15, 0], color: '#e0583c', scale: 0.94 },
    { id: 'oracle', name: 'Oracle 甲骨文', sub: '未來合約 4,550 億（+359%）', role: 'cloud', pos: [-3.75, 0.12, 0.85], labelOffset: [-0.45, 1.25, 0], color: '#6496f5', scale: 0.96 },
    { id: 'coreweave', name: 'CoreWeave', sub: '輝達持股＋保底 63 億算力', role: 'cloud', pos: [0.55, 0.06, 3.55], labelOffset: [1.55, 0.65, 0.3], color: '#32c28e', scale: 0.92 },
    { id: 'msft', name: 'Microsoft 微軟', sub: '投 Anthropic 換 300 億微軟雲', role: 'cloud', pos: [-3.15, 0.12, -2.55], labelOffset: [-0.4, 1.25, 0], color: '#78a8ff', scale: 0.96 },
    { id: 'anthropic', name: 'Anthropic', sub: '獲微軟與輝達最高 150 億', role: 'lab', pos: [-2.25, 0.25, 2.85], labelOffset: [-0.6, 1.25, 0], color: '#e2b274', scale: 0.94 },
    { id: 'mtk', name: 'MediaTek 聯發科', sub: '39 億可轉債・輝達認購 35 億', role: 'chip', pos: [3.65, 0.08, -1.35], labelOffset: [0.85, 1.15, 0], color: '#39c293', scale: 0.92 },
  ];

  const buildRoleToken = (role: RoleKind, colorHex: string, sc: number): { g: THREE.Group; ringMat: THREE.MeshStandardMaterial } => {
    const g = new THREE.Group();
    const accentMat = new THREE.MeshPhysicalMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 0.2,
      metalness: role === 'chip' ? 0.72 : role === 'cloud' ? 0.52 : 0.15,
      roughness: role === 'lab' ? 0.16 : 0.3,
      bumpMap: role === 'chip' ? mats.textures.waferBump : mats.textures.slateBump,
      bumpScale: 0.018,
      clearcoat: 0.65,
      transparent: true,
      opacity: 1,
    });

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.64, 0.12, 28), mats.bronze);
    base.position.y = -0.32;
    g.add(base);

    const ringMat = new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 0.15,
      roughness: 0.2,
    });
    const focusRing = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.034, 12, 48), ringMat);
    focusRing.rotation.x = Math.PI / 2;
    focusRing.position.y = -0.26;
    g.add(focusRing);

    if (role === 'chip') {
      for (let i = 0; i < 3; i++) {
        const disc = new THREE.Mesh(
          new THREE.CylinderGeometry(0.46 - i * 0.06, 0.46 - i * 0.06, 0.09, 32),
          i === 1 ? mats.obsidian : accentMat
        );
        disc.position.y = -0.16 + i * 0.15;
        g.add(disc);
      }
      const core = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.32), mats.brass);
      core.position.y = 0.24;
      g.add(core);
    } else if (role === 'cloud') {
      [
        [-0.18, 0.66, -0.1],
        [0.16, 0.92, 0.06],
        [-0.02, 0.54, 0.2],
      ].forEach(([bx, bh, bz]) => {
        const rack = new THREE.Mesh(new THREE.BoxGeometry(0.22, bh, 0.22), accentMat);
        rack.position.set(bx, -0.24 + bh / 2, bz);
        g.add(rack);
      });
    } else {
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.46, 0), accentMat);
      gem.scale.set(0.92, 1.32, 0.92);
      gem.position.y = 0.28;
      g.add(gem);
    }

    g.scale.setScalar(sc);
    return { g, ringMat };
  };

  const nodes: THREE.Group[] = [];
  const ringMats: THREE.MeshStandardMaterial[] = [];
  const anchors: SpatialAnchor[] = [];

  nodeSpecs.forEach((spec, idx) => {
    const { g, ringMat } = buildRoleToken(spec.role, spec.color, spec.scale);
    g.position.set(...spec.pos);
    stage.add(g);
    nodes.push(g);
    ringMats.push(ringMat);
    anchors.push({
      id: spec.id,
      label: spec.name,
      sub: spec.sub,
      color: spec.color,
      object: g,
      offset: spec.labelOffset,
      active: idx === 0 || idx === 1,
    });
  });

  // 六筆醒目高對比實體發光弧線＋流動能量光球（徹底解決 P0 看不到連線問題！）
  const edgeColorMap = { invest: '#f2b84b', purchase: '#649cff', guarantee: '#34d198' };
  const edgeCoreMats: THREE.MeshStandardMaterial[] = [];
  const edgeFlowMats: THREE.ShaderMaterial[] = [];
  const edgeCurves: THREE.CatmullRomCurve3[] = [];
  const edgeBeads: THREE.Mesh[] = [];

  AI_DEAL_CASES.forEach((deal, idx) => {
    const pA = new THREE.Vector3(...nodeSpecs[deal.nodeIndices[0]].pos);
    const pB = new THREE.Vector3(...nodeSpecs[deal.nodeIndices[1]].pos);
    const mid = pA.clone().lerp(pB, 0.5);
    mid.y += 1.45 + (idx % 2) * 0.45;
    const curve = new THREE.CatmullRomCurve3([pA, mid, pB]);
    edgeCurves.push(curve);

    const col = edgeColorMap[deal.edgeType];

    // 內核實體發光管（非焦點壓至極淡暗線 0.07，讓焦點那筆交易獨一無二地耀眼！）
    const coreMat = new THREE.MeshStandardMaterial({
      color: col,
      emissive: col,
      emissiveIntensity: idx === 0 ? 1.55 : 0.0,
      transparent: true,
      opacity: idx === 0 ? 0.96 : 0.08,
      roughness: 0.2,
    });
    edgeCoreMats.push(coreMat);
    stage.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 52, 0.046, 12, false), coreMat));

    const flowMat = createFlowBeamMaterial(col, {
      speed: 0.55 + idx * 0.04,
      pulseDensity: 2.4,
      opacity: 0.96,
    });
    flowMat.uniforms.uDim.value = idx === 0 ? 1.3 : 0.0;
    edgeFlowMats.push(flowMat);
    stage.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 52, 0.082, 12, false), flowMat));

    const bead = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 16, 14),
      new THREE.MeshBasicMaterial({ color: '#fff8e6' })
    );
    bead.visible = idx === 0;
    stage.add(bead);
    edgeBeads.push(bead);
  });

  // X 光模式：僅使用扁平地面黃金脈衝環（徹底刪除會穿幫成黑棒的垂直 xrayPillar！）
  const xrayHalo = new THREE.Mesh(
    new THREE.RingGeometry(1.05, 1.24, 64),
    new THREE.MeshBasicMaterial({ color: '#f2c464', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })
  );
  xrayHalo.rotation.x = -Math.PI / 2;
  xrayHalo.position.set(-0.45, -0.22, 0.35);
  xrayHalo.visible = false;
  stage.add(xrayHalo);

  let activeDeal = 0;
  let xrayMode = false;

  const setNodeVisual = (idx: number, highlight: boolean) => {
    const targetScale = nodeSpecs[idx].scale * (highlight ? 1.15 : 0.9);
    gsap.to(nodes[idx].scale, { x: targetScale, y: targetScale, z: targetScale, duration: 0.55, ease: 'power2.out' });
    gsap.to(ringMats[idx], { emissiveIntensity: highlight ? 1.45 : 0.1, duration: 0.5 });
    nodes[idx].traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = (obj as THREE.Mesh).material as THREE.MeshPhysicalMaterial;
        if (m && m.transparent) {
          gsap.to(m, { opacity: highlight ? 1.0 : 0.34, duration: 0.5 });
        }
      }
    });
  };

  const applyDealHighlight = (idx: number, services?: SceneServices) => {
    activeDeal = idx;
    xrayMode = false;
    xrayHalo.visible = false;
    (xrayHalo.material as THREE.MeshBasicMaterial).opacity = 0;

    const deal = AI_DEAL_CASES[idx];
    const [a, b] = deal.nodeIndices;
    nodeSpecs.forEach((_, i) => {
      const isFocus = i === a || i === b;
      anchors[i].active = isFocus;
      setNodeVisual(i, isFocus);
    });
    edgeCoreMats.forEach((m, i) => {
      const active = i === idx;
      gsap.to(m, { emissiveIntensity: active ? 1.55 : 0.0, opacity: active ? 0.96 : 0.07, duration: 0.5 });
      gsap.to(edgeFlowMats[i].uniforms.uDim, { value: active ? 1.3 : 0.0, duration: 0.5 });
      edgeBeads[i].visible = active;
    });

    const mid = new THREE.Vector3(...nodeSpecs[a].pos)
      .lerp(new THREE.Vector3(...nodeSpecs[b].pos), 0.5)
      .multiplyScalar(0.28);
    services?.cameraRig.setFocusOffset([mid.x * 0.42, 0.1, -0.45], [mid.x, 0.1, mid.z * 0.35], 0.85);
  };

  const applyXray = (on: boolean, services?: SceneServices) => {
    xrayMode = on;
    if (on) {
      xrayHalo.visible = true;
      gsap.to(xrayHalo.material, { opacity: 0.78, duration: 0.5 });
      const keySet = new Set([0, 1, 4, 7]);
      nodeSpecs.forEach((_, i) => {
        anchors[i].active = keySet.has(i);
        setNodeVisual(i, keySet.has(i));
      });
      edgeCoreMats.forEach((m, i) => {
        const isNvda = AI_DEAL_CASES[i].nodeIndices.includes(0);
        gsap.to(m, { emissiveIntensity: isNvda ? 1.4 : 0.0, opacity: isNvda ? 0.94 : 0.05, duration: 0.5 });
        gsap.to(edgeFlowMats[i].uniforms.uDim, { value: isNvda ? 1.2 : 0.0, duration: 0.5 });
        edgeBeads[i].visible = isNvda;
      });
      services?.cameraRig.setFocusOffset([0, 2.8, -1.2], [0.2, 0.0, -0.2], 0.95);
    } else {
      applyDealHighlight(activeDeal, services);
    }
  };

  return {
    id: 3,
    group,
    spatialAnchors: anchors,
    cameraPose: { position: [0.25, 4.35, 10.9], target: [0.25, 0.25, -0.2], fov: 43, parallaxStrength: 0.36 },
    mood: {
      theme: 'dark',
      skyTop: '#070c16',
      skyMid: '#121d2f',
      skyHorizon: '#233248',
      sunDir: [0.2, 0.24, -0.94],
      sunColor: '#e9c793',
      sunIntensity: 0.36,
      fogHex: '#121d2d',
      fogDensity: 0.009,
      waterDeep: '#09111c',
      waterReflect: '#223146',
      waterWaveAmp: 0.08,
      waterSaltAmount: 0.0,
      waterReflectStrength: 0.72,
      waterOpacity: 0.96,
      waterY: -2.4,
      shadowOpacity: 0.16,
      keyColor: '#f8efe2',
      keyIntensity: 2.1,
      fillColor: '#769ee0',
      fillIntensity: 0.82,
      rimColor: '#e2a63b',
      rimIntensity: 26,
      bloomStrength: 0.16,
    },
    enter() {
      group.visible = true;
      applyDealHighlight(0);
      gsap.fromTo(stage.scale, { x: 0.74, y: 0.74, z: 0.74 }, { x: 0.84, y: 0.84, z: 0.84, duration: 1.1, ease: 'expo.out' });
    },
    exit() {
      gsap.killTweensOf(stage.scale);
    },
    handleAction(action, payload, services) {
      if (action === 'focusDeal' && typeof payload === 'number') {
        applyDealHighlight(payload, services);
        services?.audio.playChime(392 + payload * 48, true);
      }
      if (action === 'toggleXray') {
        const next = typeof payload === 'boolean' ? payload : !xrayMode;
        applyXray(next, services);
        services?.audio.playChime(next ? 659.25 : 440, true);
      }
    },
    update(elapsed) {
      edgeFlowMats.forEach((m) => (m.uniforms.uTime.value = elapsed));
      outerArmillary.rotation.z = elapsed * 0.03;
      nodes.forEach((n, i) => {
        n.position.y = nodeSpecs[i].pos[1] + Math.sin(elapsed * 1.1 + i * 0.9) * 0.05;
        if (nodeSpecs[i].role === 'lab') n.rotation.y = elapsed * 0.26;
      });
      edgeBeads.forEach((b, i) => {
        if (b.visible) {
          const t = (elapsed * 0.34 + i * 0.17) % 1;
          b.position.copy(edgeCurves[i].getPoint(t));
        }
      });
    },
  };
}
