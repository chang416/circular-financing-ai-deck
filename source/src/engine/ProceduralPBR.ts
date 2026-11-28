import * as THREE from 'three';

/**
 * 程序化高精細 PBR 表面微紋理生成器（零平塗塑膠感）
 * 透過 Canvas2D 動態產出 Bump / Roughness / Micro-grain 貼圖，
 * 讓黃銅有拉絲反射、石碑有磨砂玄武岩微孔、紙張有棉紙纖維、晶圓有蝕刻光紋。
 */

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

function toRepeatTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  isColor = false
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export interface ProceduralTextureSet {
  brushedMetalRoughness: THREE.CanvasTexture;
  brushedMetalBump: THREE.CanvasTexture;
  slateBump: THREE.CanvasTexture;
  slateRoughness: THREE.CanvasTexture;
  paperBump: THREE.CanvasTexture;
  plasterBump: THREE.CanvasTexture;
  waferBump: THREE.CanvasTexture;
  iceBump: THREE.CanvasTexture;
}

export function createProceduralTextureSet(): ProceduralTextureSet {
  // 1. 拉絲金屬（Brushed Satin Brass / Aluminum）
  const [bmC, bmCtx] = makeCanvas(512, 512);
  const rand1 = seededRand(101);
  bmCtx.fillStyle = '#808080';
  bmCtx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y++) {
    const v = Math.floor(110 + rand1() * 44);
    bmCtx.fillStyle = `rgb(${v},${v},${v})`;
    bmCtx.fillRect(0, y, 512, 1);
  }
  for (let i = 0; i < 650; i++) {
    const x = rand1() * 512;
    const y = rand1() * 512;
    const len = 35 + rand1() * 140;
    const v = Math.floor(90 + rand1() * 85);
    bmCtx.fillStyle = `rgba(${v},${v},${v},0.35)`;
    bmCtx.fillRect(x, y, len, 1);
  }

  // 2. 玄武岩／建築石板微紋理（Honed Architectural Slate）
  const [slC, slCtx] = makeCanvas(512, 512);
  const rand2 = seededRand(202);
  slCtx.fillStyle = '#7c7c7c';
  slCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4200; i++) {
    const x = rand2() * 512;
    const y = rand2() * 512;
    const r = 1 + rand2() * 7;
    const v = Math.floor(96 + rand2() * 68);
    slCtx.fillStyle = `rgba(${v},${v},${v},0.16)`;
    slCtx.beginPath();
    slCtx.arc(x, y, r, 0, Math.PI * 2);
    slCtx.fill();
  }
  // 細微石材脈紋
  for (let i = 0; i < 28; i++) {
    slCtx.strokeStyle = `rgba(180,180,180,${0.06 + rand2() * 0.08})`;
    slCtx.lineWidth = 0.8 + rand2() * 1.6;
    slCtx.beginPath();
    let x = rand2() * 512;
    let y = rand2() * 512;
    slCtx.moveTo(x, y);
    for (let s = 0; s < 6; s++) {
      x += (rand2() - 0.5) * 90;
      y += 20 + rand2() * 45;
      slCtx.lineTo(x, y);
    }
    slCtx.stroke();
  }

  // 3. 棉紙纖維微凹凸（Museum Cotton Paper Tooth）
  const [ppC, ppCtx] = makeCanvas(512, 512);
  const rand3 = seededRand(303);
  ppCtx.fillStyle = '#808080';
  ppCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 7500; i++) {
    const x = rand3() * 512;
    const y = rand3() * 512;
    const v = Math.floor(112 + rand3() * 32);
    ppCtx.fillStyle = `rgba(${v},${v},${v},0.32)`;
    ppCtx.fillRect(x, y, 2, 1);
  }
  for (let i = 0; i < 240; i++) {
    const x = rand3() * 512;
    const y = rand3() * 512;
    const angle = rand3() * Math.PI;
    const len = 5 + rand3() * 16;
    ppCtx.strokeStyle = 'rgba(155,155,155,0.22)';
    ppCtx.lineWidth = 0.7;
    ppCtx.beginPath();
    ppCtx.moveTo(x, y);
    ppCtx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    ppCtx.stroke();
  }

  // 4. 溫潤建築灰泥與細磚縫（Architectural Plaster / Brick）
  const [plC, plCtx] = makeCanvas(512, 512);
  const rand4 = seededRand(404);
  plCtx.fillStyle = '#848484';
  plCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 3600; i++) {
    const x = rand4() * 512;
    const y = rand4() * 512;
    const r = 1 + rand4() * 5;
    const v = Math.floor(108 + rand4() * 44);
    plCtx.fillStyle = `rgba(${v},${v},${v},0.22)`;
    plCtx.fillRect(x, y, r, r);
  }
  plCtx.strokeStyle = 'rgba(65,65,65,0.25)';
  plCtx.lineWidth = 1.5;
  for (let row = 0; row < 16; row++) {
    const y = row * 32;
    plCtx.beginPath();
    plCtx.moveTo(0, y);
    plCtx.lineTo(512, y);
    plCtx.stroke();
    const offset = (row % 2) * 32;
    for (let col = 0; col < 8; col++) {
      const x = (col * 64 + offset) % 512;
      plCtx.beginPath();
      plCtx.moveTo(x, y);
      plCtx.lineTo(x, y + 32);
      plCtx.stroke();
    }
  }

  // 5. 晶圓與微縮建築百葉格紋（Silicon Wafer Die Grid）
  const [wfC, wfCtx] = makeCanvas(512, 512);
  wfCtx.fillStyle = '#808080';
  wfCtx.fillRect(0, 0, 512, 512);
  wfCtx.strokeStyle = '#b8b8b8';
  wfCtx.lineWidth = 2;
  for (let i = 0; i <= 512; i += 32) {
    wfCtx.beginPath();
    wfCtx.moveTo(i, 0);
    wfCtx.lineTo(i, 512);
    wfCtx.stroke();
    wfCtx.beginPath();
    wfCtx.moveTo(0, i);
    wfCtx.lineTo(512, i);
    wfCtx.stroke();
  }
  wfCtx.strokeStyle = '#5c5c5c';
  wfCtx.lineWidth = 1;
  for (let i = 8; i < 512; i += 16) {
    wfCtx.beginPath();
    wfCtx.moveTo(i, 0);
    wfCtx.lineTo(i, 512);
    wfCtx.stroke();
  }

  // 6. 冰川晶體裂面微紋理（Glacial Ice Facets）
  const [icC, icCtx] = makeCanvas(512, 512);
  const rand6 = seededRand(606);
  icCtx.fillStyle = '#808080';
  icCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 180; i++) {
    const x = rand6() * 512;
    const y = rand6() * 512;
    const w = 18 + rand6() * 72;
    const h = 14 + rand6() * 54;
    const v = Math.floor(88 + rand6() * 88);
    icCtx.fillStyle = `rgba(${v},${v},${v},0.22)`;
    icCtx.beginPath();
    icCtx.moveTo(x, y);
    icCtx.lineTo(x + w, y + (rand6() - 0.5) * 28);
    icCtx.lineTo(x + w * 0.6, y + h);
    icCtx.closePath();
    icCtx.fill();
  }

  return {
    brushedMetalRoughness: toRepeatTexture(bmC, 2, 2),
    brushedMetalBump: toRepeatTexture(bmC, 2, 2),
    slateBump: toRepeatTexture(slC, 2, 2),
    slateRoughness: toRepeatTexture(slC, 2, 2),
    paperBump: toRepeatTexture(ppC, 3, 3),
    plasterBump: toRepeatTexture(plC, 2, 2),
    waferBump: toRepeatTexture(wfC, 3, 3),
    iceBump: toRepeatTexture(icC, 2, 2),
  };
}
