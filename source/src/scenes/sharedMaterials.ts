import * as THREE from 'three';
import { createProceduralTextureSet, ProceduralTextureSet } from '../engine/ProceduralPBR';

export interface MaterialPalette {
  textures: ProceduralTextureSet;
  brass: THREE.MeshPhysicalMaterial;
  bronze: THREE.MeshPhysicalMaterial;
  silverSteel: THREE.MeshPhysicalMaterial;
  roseCopper: THREE.MeshPhysicalMaterial;
  amberGlow: THREE.MeshStandardMaterial;
  terracotta: THREE.MeshPhysicalMaterial;
  terracottaGlass: THREE.MeshPhysicalMaterial;
  jade: THREE.MeshPhysicalMaterial;
  cobalt: THREE.MeshPhysicalMaterial;
  paper: THREE.MeshStandardMaterial;
  alabaster: THREE.MeshPhysicalMaterial;
  plaster: THREE.MeshStandardMaterial;
  obsidian: THREE.MeshPhysicalMaterial;
  slateMetal: THREE.MeshPhysicalMaterial;
  walnut: THREE.MeshStandardMaterial;
  crystal: THREE.MeshPhysicalMaterial;
  iceAbove: THREE.MeshPhysicalMaterial;
  iceBelow: THREE.MeshPhysicalMaterial;
  silhouette: THREE.MeshStandardMaterial;
  ghostMonument: THREE.MeshPhysicalMaterial;
}

export function createMaterialPalette(): MaterialPalette {
  const textures = createProceduralTextureSet();

  return {
    textures,
    brass: new THREE.MeshPhysicalMaterial({
      color: '#cfa04c',
      metalness: 0.9,
      roughness: 0.28,
      roughnessMap: textures.brushedMetalRoughness,
      bumpMap: textures.brushedMetalBump,
      bumpScale: 0.012,
      clearcoat: 0.35,
      clearcoatRoughness: 0.22,
      envMapIntensity: 1.25,
    }),
    bronze: new THREE.MeshPhysicalMaterial({
      color: '#7c5c3b',
      metalness: 0.78,
      roughness: 0.42,
      roughnessMap: textures.brushedMetalRoughness,
      bumpMap: textures.brushedMetalBump,
      bumpScale: 0.016,
      clearcoat: 0.18,
    }),
    silverSteel: new THREE.MeshPhysicalMaterial({
      color: '#aeb8c6',
      metalness: 0.88,
      roughness: 0.26,
      roughnessMap: textures.brushedMetalRoughness,
      bumpMap: textures.brushedMetalBump,
      bumpScale: 0.01,
      clearcoat: 0.3,
      envMapIntensity: 1.3,
    }),
    roseCopper: new THREE.MeshPhysicalMaterial({
      color: '#c47254',
      metalness: 0.86,
      roughness: 0.28,
      roughnessMap: textures.brushedMetalRoughness,
      bumpMap: textures.brushedMetalBump,
      bumpScale: 0.012,
      clearcoat: 0.28,
      envMapIntensity: 1.2,
    }),
    amberGlow: new THREE.MeshStandardMaterial({
      color: '#dfa640',
      emissive: '#a46916',
      emissiveIntensity: 0.45,
      metalness: 0.55,
      roughness: 0.32,
    }),
    terracotta: new THREE.MeshPhysicalMaterial({
      color: '#a84733',
      metalness: 0.06,
      roughness: 0.64,
      bumpMap: textures.plasterBump,
      bumpScale: 0.028,
      clearcoat: 0.08,
    }),
    terracottaGlass: new THREE.MeshPhysicalMaterial({
      color: '#c44a32',
      emissive: '#4d1409',
      emissiveIntensity: 0.22,
      metalness: 0.14,
      roughness: 0.18,
      bumpMap: textures.slateBump,
      bumpScale: 0.01,
      transparent: true,
      opacity: 0.9,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.35,
    }),
    jade: new THREE.MeshPhysicalMaterial({
      color: '#218a68',
      emissive: '#092e21',
      emissiveIntensity: 0.2,
      metalness: 0.14,
      roughness: 0.24,
      bumpMap: textures.slateBump,
      bumpScale: 0.014,
      clearcoat: 0.72,
      clearcoatRoughness: 0.14,
      envMapIntensity: 1.3,
    }),
    cobalt: new THREE.MeshPhysicalMaterial({
      color: '#244da8',
      emissive: '#0a1c47',
      emissiveIntensity: 0.22,
      metalness: 0.68,
      roughness: 0.28,
      roughnessMap: textures.brushedMetalRoughness,
      bumpMap: textures.brushedMetalBump,
      bumpScale: 0.012,
      clearcoat: 0.48,
      clearcoatRoughness: 0.18,
      envMapIntensity: 1.25,
    }),
    paper: new THREE.MeshStandardMaterial({
      color: '#f5f0e7',
      roughness: 0.88,
      metalness: 0.0,
      bumpMap: textures.paperBump,
      bumpScale: 0.014,
    }),
    alabaster: new THREE.MeshPhysicalMaterial({
      color: '#ddd5c8',
      metalness: 0.04,
      roughness: 0.58,
      bumpMap: textures.slateBump,
      bumpScale: 0.016,
      clearcoat: 0.1,
    }),
    plaster: new THREE.MeshStandardMaterial({
      color: '#e6dfd2',
      roughness: 0.86,
      metalness: 0.02,
      bumpMap: textures.plasterBump,
      bumpScale: 0.024,
    }),
    obsidian: new THREE.MeshPhysicalMaterial({
      color: '#1b2029',
      metalness: 0.38,
      roughness: 0.46,
      roughnessMap: textures.slateRoughness,
      bumpMap: textures.slateBump,
      bumpScale: 0.022,
      clearcoat: 0.24,
      clearcoatRoughness: 0.28,
      envMapIntensity: 1.1,
    }),
    slateMetal: new THREE.MeshPhysicalMaterial({
      color: '#343d4c',
      metalness: 0.74,
      roughness: 0.32,
      roughnessMap: textures.brushedMetalRoughness,
      bumpMap: textures.brushedMetalBump,
      bumpScale: 0.014,
      clearcoat: 0.22,
    }),
    walnut: new THREE.MeshStandardMaterial({
      color: '#463326',
      roughness: 0.66,
      metalness: 0.05,
      bumpMap: textures.brushedMetalBump,
      bumpScale: 0.018,
    }),
    crystal: new THREE.MeshPhysicalMaterial({
      color: '#cadcf4',
      emissive: '#14223b',
      emissiveIntensity: 0.14,
      metalness: 0.14,
      roughness: 0.12,
      bumpMap: textures.iceBump,
      bumpScale: 0.02,
      transparent: true,
      opacity: 0.82,
      clearcoat: 0.95,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.65,
    }),
    iceAbove: new THREE.MeshPhysicalMaterial({
      color: '#e8eff8',
      emissive: '#1d2d44',
      emissiveIntensity: 0.1,
      metalness: 0.04,
      roughness: 0.24,
      bumpMap: textures.iceBump,
      bumpScale: 0.04,
      clearcoat: 0.72,
      clearcoatRoughness: 0.16,
      flatShading: true,
      envMapIntensity: 1.3,
    }),
    iceBelow: new THREE.MeshPhysicalMaterial({
      color: '#7c2922',
      emissive: '#3d0e0a',
      emissiveIntensity: 0.42,
      metalness: 0.06,
      roughness: 0.34,
      bumpMap: textures.iceBump,
      bumpScale: 0.045,
      clearcoat: 0.32,
      flatShading: true,
      envMapIntensity: 0.9,
    }),
    // 電影剪影級極致霧面深炭黑羊毛大衣材質（零塑膠灰點反光！）
    silhouette: new THREE.MeshStandardMaterial({
      color: '#111216',
      roughness: 0.95,
      metalness: 0.0,
      envMapIntensity: 0.22,
    }),
    ghostMonument: new THREE.MeshPhysicalMaterial({
      color: '#6e685f',
      metalness: 0.08,
      roughness: 0.78,
      bumpMap: textures.slateBump,
      bumpScale: 0.04,
      transparent: true,
      opacity: 0.64,
    }),
  };
}

export function buildCurvedTube(
  points: THREE.Vector3[],
  radius: number,
  material: THREE.Material,
  tubularSegments = 56
): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3(points);
  return new THREE.Mesh(new THREE.TubeGeometry(curve, tubularSegments, radius, 16, false), material);
}

/**
 * 博物館攝影級一體成型風衣人物剪影（徹底移除所有肩膀球關節與木偶縫隙！）
 * - 單一順滑剪裁的落肩長版羊毛大衣輪廓（雙袖自然貼合於大衣肩線內部，絕無突出圓球與懸空間隙）
 * - 極致霧面深炭黑材質，零白點塑膠反光，在鹽湖倒影與暖光逆光下展現如建築攝影般的優雅張力
 */
export function createSculptedHumanFigure(mat: THREE.Material, scale = 1): THREE.Group {
  const fig = new THREE.Group();

  // 1. 優雅長褲雙腿（自然微錯步站姿）
  const legProfile = [
    new THREE.Vector2(0.036, 0.0),
    new THREE.Vector2(0.042, 0.14),
    new THREE.Vector2(0.052, 0.36),
    new THREE.Vector2(0.06, 0.62),
  ];
  const legGeo = new THREE.LatheGeometry(legProfile, 18);

  const legL = new THREE.Mesh(legGeo, mat);
  legL.position.set(-0.072, 0.025, 0.028);
  legL.rotation.x = -0.04;
  legL.castShadow = true;

  const legR = new THREE.Mesh(legGeo, mat);
  legR.position.set(0.072, 0.025, -0.024);
  legR.rotation.x = 0.035;
  legR.castShadow = true;

  // 低調修長皮鞋輪廓
  const shoeGeo = new THREE.CapsuleGeometry(0.034, 0.105, 8, 12);
  shoeGeo.rotateX(Math.PI / 2);
  const shoeL = new THREE.Mesh(shoeGeo, mat);
  shoeL.scale.set(1.0, 0.62, 1.15);
  shoeL.position.set(-0.072, 0.022, 0.068);

  const shoeR = new THREE.Mesh(shoeGeo, mat);
  shoeR.scale.set(1.0, 0.62, 1.15);
  shoeR.position.set(0.072, 0.022, 0.015);

  // 2. 一體成形落肩長大衣軀幹（包含自然包裹雙臂的寬闊修長輪廓，絕無球關節！）
  const coatProfile = [
    new THREE.Vector2(0.225, 0.0),   // 飄逸修長下襬
    new THREE.Vector2(0.205, 0.22),
    new THREE.Vector2(0.182, 0.48),  // 自然收腰（口袋插手流線感）
    new THREE.Vector2(0.208, 0.72),  // 胸廓與自然垂袖一體包覆
    new THREE.Vector2(0.226, 0.85),  // 順滑落肩
    new THREE.Vector2(0.185, 0.93),  // 柔和肩斜坡
    new THREE.Vector2(0.088, 0.99),  // 高雅大衣翻領
    new THREE.Vector2(0.056, 1.03),  // 頸部收口
  ];
  const coatGeo = new THREE.LatheGeometry(coatProfile, 32);
  coatGeo.scale(1.08, 1.0, 0.62);
  const coat = new THREE.Mesh(coatGeo, mat);
  coat.position.y = 0.45;
  coat.castShadow = true;
  coat.receiveShadow = true;

  // 3. 順滑貼合於大衣肩部內側的自然雙袖曲線（手微插大衣口袋，完全無接縫、無球體關節）
  ([-1, 1] as const).forEach((side) => {
    const sleeveCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.165, 1.36, 0.0),
      new THREE.Vector3(side * 0.215, 1.18, 0.015),
      new THREE.Vector3(side * 0.195, 0.96, 0.045),
      new THREE.Vector3(side * 0.145, 0.84, 0.04),
    ]);
    const sleeve = new THREE.Mesh(new THREE.TubeGeometry(sleeveCurve, 18, 0.046, 14, false), mat);
    sleeve.castShadow = true;
    fig.add(sleeve);
  });

  // 4. 頸部與自然微仰雕塑頭部
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.052, 0.1, 18), mat);
  neck.position.set(0, 1.50, 0.004);
  neck.castShadow = true;

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.094, 28, 22), mat);
  head.scale.set(0.86, 1.15, 0.98);
  head.position.set(0, 1.615, 0.012);
  head.rotation.x = -0.14;
  head.castShadow = true;

  fig.add(legL, legR, shoeL, shoeR, coat, neck, head);
  fig.scale.setScalar(scale);
  return fig;
}

/**
 * 100% 數學對稱精準咬合齒輪（根谷對準 angle = 0，齒頂對準 0.5 * step）
 * - 只要兩顆齒輪齒數皆為 4 的倍數（例如 24 齒 × 16 齒）且相同 moduleM：
 *   中心距 = R_c + R_s + backlash（0.032），四正交方位（0°/90°/180°/270°）相位完全一致，
 *   加上半齒相位偏移 π / satTeeth 即保證全周 360° 零撞牙、零懸空！
 */
export function createMeshingGear(
  moduleM: number,
  teeth: number,
  thickness: number,
  material: THREE.Material
): { mesh: THREE.Mesh; pitchRadius: number } {
  const pitchR = (moduleM * teeth) / 2;
  const addendum = moduleM * 0.82;
  const dedendum = moduleM * 1.08;
  const outerR = pitchR + addendum;
  const rootR = Math.max(pitchR - dedendum, moduleM * 1.5);
  const step = (Math.PI * 2) / teeth;

  const shape = new THREE.Shape();
  for (let i = 0; i < teeth; i++) {
    const base = i * step;
    // 嚴格對稱齒形：谷心位於 base + 0.0，齒頂對稱位於 base + 0.5 * step
    const a0 = base;
    const a1 = base + step * 0.24;
    const a2 = base + step * 0.36;
    const a3 = base + step * 0.64;
    const a4 = base + step * 0.76;

    const p0x = Math.cos(a0) * rootR;
    const p0y = Math.sin(a0) * rootR;
    if (i === 0) shape.moveTo(p0x, p0y);
    else shape.lineTo(p0x, p0y);

    shape.lineTo(Math.cos(a1) * rootR, Math.sin(a1) * rootR);
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    shape.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
    shape.lineTo(Math.cos(a4) * rootR, Math.sin(a4) * rootR);
  }
  shape.closePath();

  const centerHole = new THREE.Path();
  centerHole.absarc(0, 0, pitchR * 0.24, 0, Math.PI * 2, true);
  shape.holes.push(centerHole);

  if (pitchR > 0.62) {
    const spokeInner = pitchR * 0.36;
    const spokeOuter = rootR * 0.8;
    const spokeCount = 5;
    for (let s = 0; s < spokeCount; s++) {
      const sa0 = (s / spokeCount) * Math.PI * 2 + 0.16;
      const sa1 = ((s + 1) / spokeCount) * Math.PI * 2 - 0.16;
      const hole = new THREE.Path();
      hole.moveTo(Math.cos(sa0) * spokeInner, Math.sin(sa0) * spokeInner);
      hole.absarc(0, 0, spokeOuter, sa0, sa1, false);
      hole.lineTo(Math.cos(sa1) * spokeInner, Math.sin(sa1) * spokeInner);
      hole.absarc(0, 0, spokeInner, sa1, sa0, true);
      shape.holes.push(hole);
    }
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.008, // 極細精密倒角，絕不膨脹齒寬造成碰撞
    bevelSegments: 2,
  });
  geo.center();

  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return { mesh, pitchRadius: pitchR };
}

/**
 * 自然非對稱跨水面雕塑冰山（具真實冰川稜脊、副峰與水下厚重岩根，徹底告別對稱大蒜造型！）
 */
export function createContinuousIcebergMesh(
  topHeight: number,
  bottomDepth: number,
  waterlineRadius: number,
  seed: number,
  leanX: number,
  aboveMat: THREE.Material,
  belowMat: THREE.Material
): THREE.Group {
  const buildHalf = (isTop: boolean) => {
    const h = isTop ? topHeight : bottomDepth;
    const rings = 11;
    const radial = 18;
    const geo = new THREE.CylinderGeometry(
      isTop ? 0.05 : waterlineRadius,
      isTop ? waterlineRadius : 0.14,
      h,
      radial,
      rings,
      false
    );
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vy = pos.getY(i);
      const vz = pos.getZ(i);
      const distFromWater = isTop ? vy + h / 2 : h / 2 - vy;
      const t = Math.min(distFromWater / h, 1.0);
      const angle = Math.atan2(vz, vx);
      const r = Math.hypot(vx, vz);

      // 橫向橢圓＋非對稱冰川主稜脊（水上水下在水線 t=0 完全一致！）
      const asymRim =
        (1.0 + 0.22 * Math.cos(angle - seed) + 0.15 * Math.sin(angle * 2.0 + seed * 1.3)) *
        (1.0 + 0.12 * Math.sin(angle * 3.0 - seed * 0.7) + 0.07 * Math.cos(angle * 5.0 + seed));

      const crag =
        1.0 +
        t *
          (0.22 * Math.sin(angle * 3.0 + distFromWater * 1.7 + seed) +
            0.14 * Math.cos(angle * 5.0 - distFromWater * 2.2 + seed * 0.9));

      const bulge = !isTop ? 1.0 + Math.sin(t * Math.PI) * 0.28 : 1.0 - t * 0.06;
      const finalR = r * asymRim * crag * bulge;

      // 隨高度自然微斜（形成戲劇性非對稱自然冰峰，絕不像圓錐！）
      const driftX = leanX * t * t * (isTop ? 0.65 : -0.45);
      const driftZ = Math.sin(seed) * t * t * 0.25;

      pos.setX(i, Math.cos(angle) * finalR * 1.15 + driftX);
      pos.setZ(i, Math.sin(angle) * finalR * 0.85 + driftZ);
    }
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, isTop ? aboveMat : belowMat);
    mesh.position.y = isTop ? h / 2 : -h / 2;
    mesh.castShadow = isTop;
    mesh.receiveShadow = true;
    return mesh;
  };

  const g = new THREE.Group();
  g.add(buildHalf(true), buildHalf(false));
  return g;
}
