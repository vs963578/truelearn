import * as THREE from 'three';

export interface ProceduralTextureBundle {
  whiteboardMap: THREE.CanvasTexture;
  protractorMap: THREE.CanvasTexture;
  globeMap: THREE.CanvasTexture;
  bookPageMap: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
  floorGridMap: THREE.CanvasTexture;
  dispose: () => void;
}

function configureColorTexture(
  canvas: HTMLCanvasElement,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(maxAnisotropy, 16);
  texture.needsUpdate = true;
  return texture;
}

function createWhiteboardCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // Deep slate-emerald matte digital board surface
  const bg = ctx.createLinearGradient(0, 0, 1024, 640);
  bg.addColorStop(0, '#0f172a');
  bg.addColorStop(1, '#162338');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 640);

  // Subtle coordinate grid
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 1024; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 640);
    ctx.stroke();
  }
  for (let y = 0; y <= 640; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1024, y);
    ctx.stroke();
  }

  // Top classroom header bar
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 1024, 68);
  ctx.fillStyle = '#ea580c';
  ctx.fillRect(0, 66, 1024, 3);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('TrueLearn · 1-on-1 Interactive Mentor Board', 32, 42);

  ctx.fillStyle = '#fdba74';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText('Class 10 · CBSE / ICSE', 748, 42);

  // Left quadrant: Quadratic graph
  const ox = 280;
  const oy = 420;
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(72, oy);
  ctx.lineTo(488, oy);
  ctx.moveTo(ox, 130);
  ctx.lineTo(ox, 560);
  ctx.stroke();

  // Parabola curve y = 0.008 * x^2
  ctx.strokeStyle = '#f97316';
  ctx.lineWidth = 5;
  ctx.beginPath();
  for (let dx = -165; dx <= 165; dx += 5) {
    const px = ox + dx;
    const py = oy - (dx * dx) * 0.0095 + 65;
    if (dx === -165) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  // Vertex highlight & tangent line
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(130, oy + 65);
  ctx.lineTo(430, oy + 65);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#fb923c';
  ctx.beginPath();
  ctx.arc(ox, oy + 65, 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillText('f(x) = ax² + bx + c', 82, 165);
  ctx.fillStyle = '#38bdf8';
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText('Vertex (-b/2a, -D/4a)', 82, 198);

  // Right quadrant: Geometric theorem & step derivation
  ctx.strokeStyle = '#34d399';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(575, 430);
  ctx.lineTo(915, 430);
  ctx.lineTo(700, 175);
  ctx.closePath();
  ctx.stroke();

  // Altitude drop
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(700, 175);
  ctx.lineTo(700, 430);
  ctx.stroke();
  ctx.setLineDash([]);

  // Right angle box
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2;
  ctx.strokeRect(700, 408, 22, 22);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('A', 692, 162);
  ctx.fillText('B', 552, 444);
  ctx.fillText('C', 926, 444);
  ctx.fillText('D', 693, 458);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.fillText('Area(△ABC) = ½ · BC · AD', 575, 515);
  ctx.fillStyle = '#34d399';
  ctx.fillText('✓ Verified Step-by-Step Proof', 575, 552);

  return canvas;
}

function createProtractorCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.fillStyle = '#d99b43';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle brushed metal radial grain
  for (let i = 0; i < 160; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(60,35,10,0.04)';
    ctx.fillRect(0, i * 3.2, 512, 1.5);
  }

  // Degree ruler ticks along horizontal edge
  ctx.strokeStyle = '#3b240b';
  for (let x = 24; x <= 488; x += 8) {
    const major = (x - 24) % 40 === 0;
    ctx.lineWidth = major ? 3 : 1.5;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, major ? 44 : 24);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x, 512);
    ctx.lineTo(x, major ? 468 : 488);
    ctx.stroke();
  }

  ctx.fillStyle = '#3b240b';
  ctx.font = '700 24px "JetBrains Mono", monospace';
  ctx.fillText('30°   60°   90°   120°   150°', 42, 265);

  return canvas;
}

function createGlobeCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // Deep ocean cerulean gradient
  const ocean = ctx.createLinearGradient(0, 0, 0, 512);
  ocean.addColorStop(0, '#0f3d68');
  ocean.addColorStop(0.5, '#155e8a');
  ocean.addColorStop(1, '#0c355c');
  ctx.fillStyle = ocean;
  ctx.fillRect(0, 0, 1024, 512);

  // Graticule grid
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.2)';
  ctx.lineWidth = 1.2;
  for (let lon = 0; lon <= 1024; lon += 64) {
    ctx.beginPath();
    ctx.moveTo(lon, 0);
    ctx.lineTo(lon, 512);
    ctx.stroke();
  }
  for (let lat = 0; lat <= 512; lat += 64) {
    ctx.beginPath();
    ctx.moveTo(0, lat);
    ctx.lineTo(1024, lat);
    ctx.stroke();
  }

  // Stylized warm parchment/sage continents
  const drawLand = (pts: [number, number][], fill: string) => {
    ctx.fillStyle = fill;
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    pts.forEach(([x, y], idx) => {
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  };

  // North America
  drawLand(
    [
      [90, 95], [220, 82], [295, 130], [260, 210], [205, 240], [160, 220], [115, 155],
    ],
    '#d9b98b',
  );
  // South America
  drawLand(
    [
      [235, 265], [305, 290], [320, 360], [275, 445], [240, 415], [220, 325],
    ],
    '#cfb082',
  );
  // Europe & Africa
  drawLand(
    [
      [445, 92], [555, 86], [585, 150], [525, 185], [460, 165],
    ],
    '#dec294',
  );
  drawLand(
    [
      [460, 195], [565, 200], [600, 275], [555, 395], [500, 388], [462, 292],
    ],
    '#d6b37c',
  );
  // Asia + prominent India peninsula
  drawLand(
    [
      [575, 85], [840, 92], [895, 165], [835, 245], [765, 250], [728, 302],
      [698, 255], [648, 232], [595, 185],
    ],
    '#e4c590',
  );
  // Highlight India in warm TrueLearn terracotta-gold
  drawLand(
    [
      [692, 205], [744, 208], [752, 252], [724, 304], [696, 254],
    ],
    '#ea580c',
  );
  // Australia
  drawLand(
    [
      [785, 325], [888, 328], [902, 398], [820, 412], [776, 370],
    ],
    '#d4b483',
  );

  // Equator highlight
  ctx.strokeStyle = 'rgba(251, 146, 60, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, 256);
  ctx.lineTo(1024, 256);
  ctx.stroke();

  return canvas;
}

function createBookPageCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // Warm archival paper
  ctx.fillStyle = '#fbf7ef';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle page gutter shadow
  const gutter = ctx.createLinearGradient(0, 0, 64, 0);
  gutter.addColorStop(0, 'rgba(30, 41, 59, 0.2)');
  gutter.addColorStop(1, 'rgba(30, 41, 59, 0)');
  ctx.fillStyle = gutter;
  ctx.fillRect(0, 0, 64, 512);

  // Header & accent line
  ctx.fillStyle = '#9a3412';
  ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('CHAPTER IV · RHETORIC & GRAMMAR', 64, 68);
  ctx.fillStyle = '#ea580c';
  ctx.fillRect(64, 82, 384, 3);

  // Simulated crisp lines of typography
  ctx.fillStyle = '#334155';
  const lineWidths = [368, 382, 344, 376, 310, 0, 372, 360, 384, 355, 290, 0, 378, 362, 340, 374, 240];
  let y = 122;
  lineWidths.forEach((w) => {
    if (w > 0) {
      ctx.fillRect(64, y, w, 7);
    }
    y += 20;
  });

  // Footer page number
  ctx.fillStyle = '#64748b';
  ctx.font = '600 16px "JetBrains Mono", monospace';
  ctx.fillText('42', 428, 474);

  return canvas;
}

function createContactShadowCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const grad = ctx.createRadialGradient(256, 256, 24, 256, 256, 250);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.52)');
  grad.addColorStop(0.52, 'rgba(15, 23, 42, 0.22)');
  grad.addColorStop(0.82, 'rgba(15, 23, 42, 0.05)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);
  return canvas;
}

function createFloorGridCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.clearRect(0, 0, 1024, 1024);

  // Concentric architectural rings
  const cx = 512;
  const cy = 512;
  [120, 220, 330, 445].forEach((r, idx) => {
    ctx.strokeStyle =
      idx === 1 ? 'rgba(234, 88, 12, 0.22)' : 'rgba(100, 116, 139, 0.16)';
    ctx.lineWidth = idx === 1 ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Cardinal axis ticks
  ctx.strokeStyle = 'rgba(100, 116, 139, 0.15)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 120, cy + Math.sin(a) * 120);
    ctx.lineTo(cx + Math.cos(a) * 445, cy + Math.sin(a) * 445);
    ctx.stroke();
  }

  return canvas;
}

export function createProceduralTextures(
  renderer: THREE.WebGLRenderer,
): ProceduralTextureBundle {
  const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

  const whiteboardMap = configureColorTexture(createWhiteboardCanvas(), maxAnisotropy);
  const protractorMap = configureColorTexture(createProtractorCanvas(), maxAnisotropy);
  const globeMap = configureColorTexture(createGlobeCanvas(), maxAnisotropy);
  const bookPageMap = configureColorTexture(createBookPageCanvas(), maxAnisotropy);

  const contactShadowMap = new THREE.CanvasTexture(createContactShadowCanvas());
  contactShadowMap.needsUpdate = true;

  const floorGridMap = new THREE.CanvasTexture(createFloorGridCanvas());
  floorGridMap.anisotropy = Math.min(maxAnisotropy, 16);
  floorGridMap.needsUpdate = true;

  return {
    whiteboardMap,
    protractorMap,
    globeMap,
    bookPageMap,
    contactShadowMap,
    floorGridMap,
    dispose: () => {
      whiteboardMap.dispose();
      protractorMap.dispose();
      globeMap.dispose();
      bookPageMap.dispose();
      contactShadowMap.dispose();
      floorGridMap.dispose();
    },
  };
}
