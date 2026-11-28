import * as THREE from 'three';

/**
 * 博物館印刷級 3D 實體表面貼圖工廠（v4）
 * - AgX 色調校準：Scene 01 棉紙白度提亮、-14% 採極深飽和朱紅避免發淡粉橘
 * - Scene 02 精工玻璃帷幕比例尺＋清晰早餐店招牌
 * - Scene 06 巨型深岩骨牌（正確貼於寬闊正面，字級加大 100% 清晰！）
 * - Scene 10 雙開頁精裝 SKILL.md（字體放大至遠距清晰可讀）
 * - Scene 12 六種差異化真實簡報版面組成的 126 頁微縮圖集（不再是 126 張複製貼上！）
 */

function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function paintMuseumPaper(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  baseColor = '#faf7f0'
) {
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, w, h);

  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, 'rgba(255,255,255,0.45)');
  g.addColorStop(0.65, 'rgba(240,234,222,0.0)');
  g.addColorStop(1, 'rgba(182,168,148,0.16)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  let s = 7331;
  const rnd = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let i = 0; i < 6500; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    ctx.fillStyle = rnd() > 0.5 ? 'rgba(110,96,78,0.028)' : 'rgba(255,255,255,0.05)';
    ctx.fillRect(x, y, 2.5, 1.5);
  }
}

/**
 * Scene 01 鹽湖十層樓紙牆（與開場白底簡報 100% 視覺接軌、AgX 高對比印墨）
 */
export function createCrashWallTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(2048, 1240);
  paintMuseumPaper(ctx, 2048, 1240, '#fbf8f2');

  // 頂部殘留的傳統簡報細藍條
  ctx.fillStyle = 'rgba(37, 99, 235, 0.22)';
  ctx.fillRect(0, 0, 2048, 20);

  ctx.fillStyle = '#474038';
  ctx.font = '600 32px "Geist", "Noto Sans TC", sans-serif';
  ctx.fillText('2026 年 11 月 20 日（美股）  ・  美國證管會調查會計處理，AI 循環融資受檢視', 118, 122);

  ctx.fillStyle = '#11100e';
  ctx.font = '700 88px "Newsreader", "Noto Serif TC", serif';
  ctx.fillText('輝達股價，一天之內重挫', 118, 244);

  // 深飽和朱紅（AgX 映射後呈現濃郁電影紅而非淡粉橘）
  ctx.fillStyle = '#a81c0c';
  ctx.font = '700 238px "Geist Mono", "Geist", sans-serif';
  ctx.fillText('-14%', 110, 488);

  ctx.fillStyle = '#161412';
  ctx.font = '700 46px "Geist Mono", "Noto Sans TC", sans-serif';
  ctx.fillText('收盤 125.53 美元', 1130, 344);
  ctx.fillStyle = '#3f3932';
  ctx.font = '600 35px "Geist", "Noto Sans TC", sans-serif';
  ctx.fillText('連續 7 個交易日下跌', 1130, 412);
  ctx.fillText('週線連 7 週收黑', 1130, 468);
  ctx.fillStyle = '#912918';
  ctx.font = '700 31px "Geist", "Noto Sans TC", sans-serif';
  ctx.fillText('2008 年金融海嘯以來最長連跌', 1130, 530);

  // 7 週斷崖走勢圖（座標軸略往右移避開左側人物剪影）
  const gx = 165;
  const gy = 635;
  const gw = 1750;
  const gh = 472;

  ctx.strokeStyle = 'rgba(20,18,16,0.14)';
  ctx.lineWidth = 2;
  const labels = ['$165', '$150', '$135', '$125.53'];
  labels.forEach((lbl, i) => {
    const y = gy + (gh / 3) * i;
    ctx.beginPath();
    ctx.moveTo(gx, y);
    ctx.lineTo(gx + gw, y);
    ctx.stroke();
    ctx.fillStyle = i === 3 ? '#a81c0c' : '#655c52';
    ctx.font = '700 28px "Geist Mono", monospace';
    ctx.fillText(lbl, gx, y - 12);
  });

  const pts: Array<[number, number]> = [
    [gx + 210, gy + 54],
    [gx + 460, gy + 82],
    [gx + 710, gy + 114],
    [gx + 960, gy + 150],
    [gx + 1210, gy + 194],
    [gx + 1460, gy + 240],
    [gx + 1705, gy + 455],
  ];

  const area = ctx.createLinearGradient(0, gy, 0, gy + gh);
  area.addColorStop(0, 'rgba(168, 28, 12, 0.18)');
  area.addColorStop(1, 'rgba(168, 28, 12, 0.01)');
  ctx.beginPath();
  ctx.moveTo(pts[0][0], gy + gh);
  pts.forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.lineTo(pts[pts.length - 1][0], gy + gh);
  ctx.closePath();
  ctx.fillStyle = area;
  ctx.fill();

  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.strokeStyle = '#a81c0c';
  ctx.lineWidth = 10;
  ctx.lineJoin = 'round';
  ctx.stroke();

  pts.forEach(([x, y], i) => {
    ctx.beginPath();
    ctx.arc(x, y, i === 6 ? 17 : 8, 0, Math.PI * 2);
    ctx.fillStyle = i === 6 ? '#a81c0c' : '#181614';
    ctx.fill();
    ctx.fillStyle = i === 6 ? '#a81c0c' : '#564e46';
    ctx.font = '700 28px "Geist Mono", "Noto Sans TC", sans-serif';
    ctx.fillText(i === 6 ? '11/20' : `W${i + 1}`, x - (i === 6 ? 38 : 18), gy + gh + 46);
  });

  // 微妙的編輯器藍框控制點（延續打破簡報的一瞬）
  ctx.strokeStyle = 'rgba(37, 99, 235, 0.24)';
  ctx.lineWidth = 2;
  ctx.strokeRect(86, 62, 1876, 1116);
  const handles: Array<[number, number]> = [
    [86, 62],
    [1024, 62],
    [1962, 62],
    [86, 1178],
    [1024, 1178],
    [1962, 1178],
  ];
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = 'rgba(37, 99, 235, 0.55)';
  ctx.lineWidth = 3;
  handles.forEach(([hx, hy]) => {
    ctx.fillRect(hx - 9, hy - 9, 18, 18);
    ctx.strokeRect(hx - 9, hy - 9, 18, 18);
  });

  return finalizeTexture(canvas);
}

/**
 * Scene 02 摩天玻璃帷幕比例立面紋理（清晰建築尺度＋算力暖光樓層）
 */
export function createTowerFacadeTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(1024, 2048);
  // 深藍灰建築帷幕玻璃底色
  const g = ctx.createLinearGradient(0, 0, 0, 2048);
  g.addColorStop(0, '#131b26');
  g.addColorStop(0.55, '#192433');
  g.addColorStop(1, '#111720');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 2048);

  // 建築帷幕玻璃細緻水平樓板與暖金伺服器微光窗格
  for (let row = 0; row < 48; row++) {
    const y = 380 + row * 34;
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(36, y, 952, 2);
    for (let col = 0; col < 12; col++) {
      const lit = (row * 7 + col * 13) % 5 !== 0;
      const x = 48 + col * 78;
      ctx.fillStyle = lit
        ? (row < 10 ? 'rgba(232, 178, 88, 0.34)' : 'rgba(130, 178, 232, 0.22)')
        : 'rgba(14, 20, 30, 0.5)';
      ctx.fillRect(x, y + 6, 62, 22);
    }
  }

  // 頂部銘文冠帶（清楚標示 4 兆元資本支出）
  ctx.fillStyle = 'rgba(13, 18, 26, 0.88)';
  ctx.fillRect(48, 56, 928, 286);
  ctx.strokeStyle = '#cfa04c';
  ctx.lineWidth = 4;
  ctx.strokeRect(48, 56, 928, 286);

  ctx.fillStyle = '#e5b357';
  ctx.font = '700 34px "Geist Mono", "Noto Sans TC", sans-serif';
  ctx.fillText('META 2026 單家資本支出預估', 90, 128);

  ctx.fillStyle = '#f8f3ea';
  ctx.font = '700 84px "Newsreader", "Noto Serif TC", serif';
  ctx.fillText('1,350–1,450 億', 88, 230);

  ctx.fillStyle = '#d4c8b4';
  ctx.font = '600 34px "Geist", "Noto Sans TC", sans-serif';
  ctx.fillText('美元（逾新台幣 4 兆元 ・ 1 GW 核電級電力）', 90, 298);

  // 三道清楚海拔標線（保留足夠底部安全距不被 UI 遮擋）
  const bands = [
    { y: 690, label: '3 兆+', sub: 'Google・Amazon・微軟同在數千億美元級' },
    { y: 1180, label: '1 兆元', sub: '一次買能用多年的晶片・機房・電力' },
    { y: 1620, label: '30,000 元', sub: '早餐店一天營收（扣 25,000 成本＝獲利 5,000）' },
  ];
  bands.forEach((b) => {
    ctx.fillStyle = 'rgba(13, 18, 26, 0.82)';
    ctx.fillRect(48, b.y - 54, 928, 124);
    ctx.fillStyle = '#cfa04c';
    ctx.fillRect(48, b.y - 54, 10, 124);

    ctx.fillStyle = '#f5efe6';
    ctx.font = '700 46px "Geist Mono", "Noto Sans TC", sans-serif';
    ctx.fillText(b.label, 86, b.y);
    ctx.fillStyle = '#c8cfd9';
    ctx.font = '500 28px "Geist", "Noto Sans TC", sans-serif';
    ctx.fillText(b.sub, 86, b.y + 44);
  });

  return finalizeTexture(canvas);
}

/**
 * Scene 02 / 03 台灣街頭溫馨早餐店招牌紋理
 */
export function createBreakfastSignTexture(
  title = '小陳早餐店',
  sub = '營收 30,000 − 成本 25,000 ＝ 獲利 5,000'
): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(1024, 320);
  ctx.fillStyle = '#fcf8ef';
  ctx.fillRect(0, 0, 1024, 320);

  ctx.fillStyle = '#1f7a5a';
  ctx.fillRect(0, 0, 1024, 26);
  ctx.fillRect(0, 294, 1024, 26);

  ctx.fillStyle = '#171513';
  ctx.font = '700 108px "Noto Serif TC", serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 512, 162);

  ctx.fillStyle = '#4e463d';
  ctx.font = '600 35px "Geist", "Noto Sans TC", sans-serif';
  ctx.fillText(sub, 512, 248);
  ctx.textAlign = 'left';

  return finalizeTexture(canvas);
}

/**
 * Scene 06 巨型建築玄武岩骨牌寬闊正面紋理（超大銳利印刷字體！）
 */
export function createDominoFaceTexture(
  num: string,
  title: string,
  sub: string,
  accentHex: string
): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(768, 1280);
  const grad = ctx.createLinearGradient(0, 0, 768, 1280);
  grad.addColorStop(0, '#262b36');
  grad.addColorStop(0.55, '#1c2029');
  grad.addColorStop(1, '#14171e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 768, 1280);

  // 頂部厚實金屬色帶
  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, 768, 48);

  // 內框線
  ctx.strokeStyle = 'rgba(244,239,230,0.22)';
  ctx.lineWidth = 4;
  ctx.strokeRect(36, 82, 696, 1158);

  // 巨型序號
  ctx.fillStyle = accentHex;
  ctx.font = '700 190px "Geist Mono", monospace';
  ctx.fillText(num, 68, 295);

  ctx.fillStyle = 'rgba(244,239,230,0.28)';
  ctx.fillRect(68, 348, 180, 6);

  // 超大主標題
  ctx.fillStyle = '#faf6ef';
  ctx.font = '700 112px "Newsreader", "Noto Serif TC", serif';
  const lines = title.split('\n');
  lines.forEach((ln, i) => {
    ctx.fillText(ln, 68, 550 + i * 142);
  });

  // 底部清晰副標
  ctx.fillStyle = '#d4cbc0';
  ctx.font = '600 50px "Geist", "Noto Sans TC", sans-serif';
  ctx.fillText(sub, 68, 1120);

  return finalizeTexture(canvas);
}

/**
 * Scene 10 精裝雙開頁 SKILL.md（字體加大高對比，遠距清楚可讀）
 */
export function createSkillFolioTexture(side: 'left' | 'right'): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(1024, 1380);
  paintMuseumPaper(ctx, 1024, 1380, '#f7f2e8');

  const spineGrad =
    side === 'left'
      ? ctx.createLinearGradient(920, 0, 1024, 0)
      : ctx.createLinearGradient(0, 0, 104, 0);
  if (side === 'left') {
    spineGrad.addColorStop(0, 'rgba(0,0,0,0)');
    spineGrad.addColorStop(1, 'rgba(42,34,26,0.24)');
    ctx.fillStyle = spineGrad;
    ctx.fillRect(920, 0, 104, 1380);
  } else {
    spineGrad.addColorStop(0, 'rgba(42,34,26,0.24)');
    spineGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = spineGrad;
    ctx.fillRect(0, 0, 104, 1380);
  }

  if (side === 'left') {
    ctx.fillStyle = '#1b7a5a';
    ctx.fillRect(80, 82, 840, 14);

    ctx.fillStyle = '#1b7a5a';
    ctx.font = '700 40px "Geist Mono", "Noto Sans TC", monospace';
    ctx.fillText('SKILL.md  ・  工作說明書', 80, 168);

    ctx.fillStyle = '#141210';
    ctx.font = '700 66px "Noto Serif TC", serif';
    ctx.fillText('需要時才翻開讀', 80, 260);

    ctx.fillStyle = '#eae2d4';
    ctx.fillRect(80, 316, 840, 340);
    ctx.fillStyle = '#1b1815';
    ctx.font = '700 36px "Geist Mono", "Noto Sans TC", monospace';
    [
      '---',
      'name: 財經新聞拆解',
      'description: 貼上財經新聞',
      '  想知道錢流向時自動啟動',
      '---',
    ].forEach((ln, i) => ctx.fillText(ln, 114, 386 + i * 58));

    ctx.fillStyle = '#171412';
    ctx.font = '700 46px "Noto Serif TC", serif';
    ctx.fillText('# 固定步驟', 80, 745);

    ctx.fillStyle = '#2d2823';
    ctx.font = '600 38px "Geist", "Noto Sans TC", sans-serif';
    [
      '1. 畫出每筆資金方向與金額',
      '2. 逐題檢驗四個問題',
      '3. 沒寫一律標「新聞未提及」',
      '4. 不預測股價與買賣建議',
    ].forEach((ln, i) => ctx.fillText(ln, 80, 835 + i * 86));

    ctx.fillStyle = '#5e554b';
    ctx.font = '600 32px "Geist", "Noto Sans TC", sans-serif';
    ctx.fillText('Gemini ⇄ Antigravity 通用（100 MB）', 80, 1265);
  } else {
    ctx.fillStyle = '#b03420';
    ctx.fillRect(108, 82, 840, 14);

    ctx.fillStyle = '#b03420';
    ctx.font = '700 40px "Geist Mono", "Noto Sans TC", monospace';
    ctx.fillText('RULES  ・  永久規則', 108, 168);

    ctx.fillStyle = '#141210';
    ctx.font = '700 66px "Noto Serif TC", serif';
    ctx.fillText('每次對話自動生效', 108, 260);

    ctx.fillStyle = '#2d2823';
    ctx.font = '600 40px "Geist", "Noto Sans TC", sans-serif';
    [
      '• 一律繁體中文、不擅自刪檔',
      '• 技能只記標題，對上才讀全文',
    ].forEach((ln, i) => ctx.fillText(ln, 108, 382 + i * 82));

    ctx.fillStyle = '#171412';
    ctx.font = '700 46px "Noto Serif TC", serif';
    ctx.fillText('內建三道安全保護', 108, 632);

    const guards = [
      ['01 帳密付款禁區', '登入與結帳頁面禁止代操'],
      ['02 工作資料夾界線', '跨出指定資料夾必先詢問'],
      ['03 獨立隔離沙盒', '安全環境執行不波及系統'],
    ];
    guards.forEach(([t, d], i) => {
      const y = 706 + i * 184;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(108, y, 840, 148);
      ctx.fillStyle = '#1b7a5a';
      ctx.fillRect(108, y, 16, 148);
      ctx.strokeStyle = 'rgba(20, 18, 16, 0.16)';
      ctx.lineWidth = 3;
      ctx.strokeRect(108, y, 840, 148);
      ctx.fillStyle = '#14664a';
      ctx.font = '700 40px "Geist", "Noto Sans TC", sans-serif';
      ctx.fillText(t, 152, y + 60);
      ctx.fillStyle = '#151311';
      ctx.font = '600 34px "Geist", "Noto Sans TC", sans-serif';
      ctx.fillText(d, 152, y + 114);
    });
  }

  return finalizeTexture(canvas);
}

/**
 * Scene 07 精密 300mm 蝕刻矽晶圓紋理（具真實晶粒格線 Die Grid、金屬同心反光與微雕字標！）
 */
export function createSiliconWaferTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(1024, 1024);
  const cx = 512;
  const cy = 512;

  // 翡翠×虹彩矽晶圓放射金屬底色
  const rg = ctx.createRadialGradient(cx - 120, cy - 120, 40, cx, cy, 512);
  rg.addColorStop(0, '#36b58b');
  rg.addColorStop(0.45, '#19694f');
  rg.addColorStop(0.82, '#0f3d30');
  rg.addColorStop(1, '#08211b');
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, 1024, 1024);

  // 圓形遮罩內精細蝕刻 Die Grid 晶粒陣列
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 486, 0, Math.PI * 2);
  ctx.clip();

  const step = 44;
  for (let x = 26; x < 1000; x += step) {
    for (let y = 26; y < 1000; y += step) {
      const dist = Math.hypot(x + step / 2 - cx, y + step / 2 - cy);
      if (dist < 462) {
        const bright = ((x * 3 + y * 7) % 5) === 0;
        ctx.fillStyle = bright ? 'rgba(218, 174, 86, 0.24)' : 'rgba(130, 232, 198, 0.08)';
        ctx.fillRect(x + 3, y + 3, step - 6, step - 6);
        ctx.strokeStyle = 'rgba(220, 248, 238, 0.26)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x + 2, y + 2, step - 4, step - 4);
      }
    }
  }

  // 對角線光刻虹彩折射帶
  const diag = ctx.createLinearGradient(0, 0, 1024, 1024);
  diag.addColorStop(0, 'rgba(255,255,255,0)');
  diag.addColorStop(0.46, 'rgba(229, 184, 92, 0.28)');
  diag.addColorStop(0.54, 'rgba(120, 240, 200, 0.24)');
  diag.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = diag;
  ctx.fillRect(0, 0, 1024, 1024);
  ctx.restore();

  // 外緣黃銅同心雙刻度環
  ctx.strokeStyle = '#e5b85c';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(cx, cy, 482, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(229, 184, 92, 0.55)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, 444, 0, Math.PI * 2);
  ctx.stroke();

  // 中央徽章銘牌
  ctx.fillStyle = 'rgba(9, 26, 22, 0.82)';
  ctx.beginPath();
  ctx.arc(cx, cy, 185, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e5b85c';
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#e5b85c';
  ctx.font = '700 44px "Geist Mono", monospace';
  ctx.fillText('TSMC', cx, cy - 32);
  ctx.fillStyle = '#f6f2ea';
  ctx.font = '700 66px "Geist Mono", "Noto Sans TC", sans-serif';
  ctx.fillText('2,342 億', cx, cy + 44);
  ctx.fillStyle = '#9fe3ca';
  ctx.font = '600 28px "Noto Sans TC", sans-serif';
  ctx.fillText('客戶預付款防線', cx, cy + 96);
  ctx.textAlign = 'left';

  return finalizeTexture(canvas);
}

/**
 * Scene 07 石碑正面清晰日期銘牌紋理
 */
export function createSteleDateTexture(date: string, accentHex: string): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(256, 128);
  ctx.fillStyle = '#181e28';
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, 256, 14);
  ctx.fillStyle = '#f5f1e8';
  ctx.font = '700 64px "Geist Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(date, 128, 92);
  ctx.textAlign = 'left';
  return finalizeTexture(canvas);
}

/**
 * Scene 12 六種真實簡報風格微縮貼圖陣列（讓 126 頁呈現豐富多變的原講義展牆！）
 */
export function createMiniSlideVariantTextures(): THREE.CanvasTexture[] {
  const variants = [
    { bg: '#faf6ee', bar: '#1c1916', accent: '#b9321b', kind: 'chart' },
    { bg: '#161c26', bar: '#f4efe6', accent: '#cfa04c', kind: 'ring' },
    { bg: '#f6f1e7', bar: '#1c1916', accent: '#207a5a', kind: 'cols' },
    { bg: '#192230', bar: '#eef3f9', accent: '#4c7ee3', kind: 'timeline' },
    { bg: '#f8f4ec', bar: '#1c1916', accent: '#cfa04c', kind: 'quote' },
    { bg: '#1e1918', bar: '#f5efe6', accent: '#cf4830', kind: 'bars' },
  ];

  return variants.map((v) => {
    const [canvas, ctx] = createCanvas(384, 240);
    ctx.fillStyle = v.bg;
    ctx.fillRect(0, 0, 384, 240);

    // 標題與眉線
    ctx.fillStyle = v.accent;
    ctx.fillRect(24, 24, 56, 6);
    ctx.fillStyle = v.bar;
    ctx.fillRect(24, 42, 210, 16);
    ctx.fillStyle = v.bar;
    ctx.globalAlpha = 0.28;
    ctx.fillRect(24, 68, 150, 8);
    ctx.globalAlpha = 1;

    if (v.kind === 'chart') {
      ctx.strokeStyle = v.accent;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(30, 120);
      ctx.lineTo(120, 134);
      ctx.lineTo(220, 150);
      ctx.lineTo(340, 206);
      ctx.stroke();
    } else if (v.kind === 'ring') {
      ctx.strokeStyle = v.accent;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(270, 145, 54, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = v.bar;
      ctx.globalAlpha = 0.4;
      ctx.fillRect(24, 110, 140, 10);
      ctx.fillRect(24, 134, 120, 10);
      ctx.fillRect(24, 158, 135, 10);
      ctx.globalAlpha = 1;
    } else if (v.kind === 'cols') {
      ctx.fillStyle = v.accent;
      ctx.fillRect(24, 104, 158, 108);
      ctx.fillStyle = v.bar;
      ctx.globalAlpha = 0.16;
      ctx.fillRect(198, 104, 160, 108);
      ctx.globalAlpha = 1;
    } else if (v.kind === 'timeline') {
      ctx.strokeStyle = v.accent;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(28, 155);
      ctx.lineTo(356, 155);
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = i === 5 ? '#cf4830' : v.accent;
        ctx.beginPath();
        ctx.arc(46 + i * 58, 155, 10, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (v.kind === 'quote') {
      ctx.fillStyle = v.accent;
      ctx.fillRect(24, 110, 8, 92);
      ctx.fillStyle = v.bar;
      ctx.fillRect(48, 118, 290, 20);
      ctx.fillRect(48, 152, 230, 20);
    } else {
      for (let i = 0; i < 5; i++) {
        const h = 36 + i * 20;
        ctx.fillStyle = i === 4 ? v.accent : v.bar;
        ctx.globalAlpha = i === 4 ? 1 : 0.45;
        ctx.fillRect(36 + i * 64, 212 - h, 42, h);
      }
      ctx.globalAlpha = 1;
    }

    ctx.strokeStyle = 'rgba(128,128,128,0.22)';
    ctx.lineWidth = 3;
    ctx.strokeRect(2, 2, 380, 236);
    return finalizeTexture(canvas);
  });
}
