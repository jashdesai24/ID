// Pure Vector & Graphic Canvas Engine for Hacker House Goa 2026

export interface CardRenderOptions {
  name: string;
  role: string;
  teamName: string;
  builderTitle: string;
  builderId: string;
  photoFilter: 'normal' | 'pop' | 'pixel' | 'duotone';
  imageElement: HTMLImageElement | null;
  pan: { x: number; y: number };
  zoom: number;
  mode: 'portrait' | 'landscape' | 'pfp';
}

let cachedPortraitImg: HTMLImageElement | null = null;
let cachedLandscapeImg: HTMLImageElement | null = null;

function getPortraitImage(): Promise<HTMLImageElement | null> {
  if (cachedPortraitImg) return Promise.resolve(cachedPortraitImg);
  return new Promise((resolve) => {
    const img = new Image();
    img.src = '/goa-card-portrait.jpg';
    img.onload = () => {
      cachedPortraitImg = img;
      resolve(img);
    };
    img.onerror = () => resolve(null);
  });
}

function getLandscapeImage(): Promise<HTMLImageElement | null> {
  if (cachedLandscapeImg) return Promise.resolve(cachedLandscapeImg);
  return new Promise((resolve) => {
    const img = new Image();
    img.src = '/goa-card-landscape.jpg';
    img.onload = () => {
      cachedLandscapeImg = img;
      resolve(img);
    };
    img.onerror = () => resolve(null);
  });
}

export async function renderCardToCanvas(options: CardRenderOptions): Promise<HTMLCanvasElement> {
  const { mode } = options;
  if (mode === 'pfp') {
    return renderPFPMode(options);
  } else if (mode === 'landscape') {
    return renderLandscapeMode(options);
  } else {
    return renderPortraitMode(options);
  }
}

// -------------------------------------------------------------
// MODE 1: PORTRAIT BUILDER PASS (1200 x 1800 HD Output)
// -------------------------------------------------------------
async function renderPortraitMode(options: CardRenderOptions): Promise<HTMLCanvasElement> {
  const width = 1200;
  const height = 1800;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get 2d context');

  const baseImg = await getPortraitImage();

  if (baseImg) {
    // 1. Draw Base Graphic Template
    ctx.drawImage(baseImg, 0, 0, width, height);

    // 2. Arch Photo Cutout
    const archX = 330;
    const archY = 385;
    const archW = 540;
    const archH = 680;
    const archRadius = 265;

    if (options.imageElement) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(archX, archY + archH);
      ctx.lineTo(archX, archY + archRadius);
      ctx.arc(archX + archRadius, archY + archRadius, archRadius, Math.PI, 0, false);
      ctx.lineTo(archX + archW, archY + archH);
      ctx.closePath();
      ctx.clip();

      ctx.fillStyle = '#121815';
      ctx.fillRect(archX, archY, archW, archH);
      drawUserPhoto(ctx, options.imageElement, archX, archY, archW, archH, options.pan, options.zoom, options.photoFilter);
      ctx.restore();
    }
  } else {
    // Vector Fallback Background
    drawVectorPortraitBackground(ctx, width, height, options);
  }

  // 3. Dynamic Team Name Panel (Clean & Symmetrical)
  const teamBoxY = 1110;
  const teamBoxH = 100;
  ctx.fillStyle = '#f7f1e5';
  ctx.strokeStyle = '#c49a45';
  ctx.lineWidth = 4;
  roundRect(ctx, width / 2 - 400, teamBoxY, 800, teamBoxH, 20, true, true);

  ctx.fillStyle = '#6b7280';
  ctx.font = '700 16px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('TEAM NAME', width / 2, teamBoxY + 26);

  ctx.fillStyle = '#0c3629';
  ctx.font = '900 44px "Outfit", "Syne", sans-serif';
  ctx.fillText((options.teamName || 'BUILD SHIP REPEAT').toUpperCase(), width / 2, teamBoxY + 68);

  // 4. Dynamic Participant Class Ribbon
  const ribbonY = 1230;
  const ribbonH = 80;
  ctx.fillStyle = '#a64228';
  ctx.strokeStyle = '#f7f1e5';
  ctx.lineWidth = 3;
  roundRect(ctx, width / 2 - 410, ribbonY, 820, ribbonH, 18, true, true);

  ctx.fillStyle = '#f7f1e5';
  ctx.font = '800 38px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const roleTitle = (options.builderTitle || 'PARTICIPANT').toUpperCase();
  ctx.fillText(`★ ${roleTitle} ★`, width / 2, ribbonY + ribbonH / 2);

  // 5. Dynamic Ticket Details Container
  const ticketY = 1335;
  const ticketH = 370;
  ctx.fillStyle = '#f7f1e5';
  ctx.strokeStyle = '#0c3629';
  ctx.lineWidth = 4;
  roundRect(ctx, 100, ticketY, 1000, ticketH, 24, true, true);

  // Inner dashed border
  ctx.strokeStyle = '#c49a45';
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 8]);
  roundRect(ctx, 112, ticketY + 12, 976, ticketH - 24, 18, false, true);
  ctx.setLineDash([]);

  // Divider Line
  ctx.beginPath();
  ctx.moveTo(600, ticketY + 30);
  ctx.lineTo(600, ticketY + 230);
  ctx.strokeStyle = '#d1c7b7';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Participant Name Field
  ctx.fillStyle = '#6b7280';
  ctx.font = '700 18px "Space Mono", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('PARTICIPANT NAME', 150, ticketY + 70);

  ctx.fillStyle = '#0c3629';
  ctx.font = '900 42px "Outfit", sans-serif';
  ctx.fillText((options.name || 'JASH DESAI').toUpperCase(), 150, 1475);

  // Role Field
  ctx.fillStyle = '#6b7280';
  ctx.font = '700 18px "Space Mono", monospace';
  ctx.fillText('ROLE', 640, ticketY + 70);

  ctx.fillStyle = '#0c3629';
  ctx.font = '900 42px "Outfit", sans-serif';
  ctx.fillText((options.role || 'FULL STACK').toUpperCase(), 640, 1475);

  // Horizontal Divider Line
  ctx.beginPath();
  ctx.moveTo(140, ticketY + 220);
  ctx.lineTo(1060, ticketY + 220);
  ctx.strokeStyle = '#d1c7b7';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Builder ID Field
  ctx.fillStyle = '#6b7280';
  ctx.font = '700 16px "Space Mono", monospace';
  ctx.fillText('BUILDER ID', 150, ticketY + 265);

  ctx.fillStyle = '#0c3629';
  ctx.font = '800 36px "Space Mono", monospace';
  ctx.fillText((options.builderId || 'HH-GOA-PM-7310').toUpperCase(), 150, ticketY + 315);

  // Right Side Barcode & Pass Label
  ctx.fillStyle = '#6b7280';
  ctx.font = '700 16px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('★ BUILDER PASS ★', 840, ticketY + 255);

  // Draw Barcode Lines
  drawBarcode(ctx, 680, ticketY + 270, 320, 45);

  ctx.fillStyle = '#0c3629';
  ctx.font = '700 16px "Space Mono", monospace';
  ctx.fillText('★ HH-GOA-2026 ★', 840, ticketY + 342);

  return canvas;
}

// -------------------------------------------------------------
// MODE 2: LANDSCAPE BUILDER PASS (1800 x 1012 HD Output)
// -------------------------------------------------------------
async function renderLandscapeMode(options: CardRenderOptions): Promise<HTMLCanvasElement> {
  const width = 1800;
  const height = 1012;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get 2d context');

  const baseImg = await getLandscapeImage();

  if (baseImg) {
    ctx.drawImage(baseImg, 0, 0, width, height);

    // Left Photo Slot
    const photoX = 416;
    const photoY = 466;
    const photoW = 320;
    const photoH = 452;
    const photoRadius = 35;

    if (options.imageElement) {
      ctx.save();
      roundRect(ctx, photoX, photoY, photoW, photoH, photoRadius, false, false);
      ctx.clip();

      ctx.fillStyle = '#121815';
      ctx.fillRect(photoX, photoY, photoW, photoH);
      drawUserPhoto(ctx, options.imageElement, photoX, photoY, photoW, photoH, options.pan, options.zoom, options.photoFilter);
      ctx.restore();
    }
  } else {
    drawVectorLandscapeBackground(ctx, width, height, options);
  }

  // Right Side Fields - Team Name Box
  const teamBoxY = 440;
  ctx.fillStyle = '#f7f1e5';
  ctx.strokeStyle = '#c49a45';
  ctx.lineWidth = 4;
  roundRect(ctx, 950, teamBoxY, 750, 100, 20, true, true);

  ctx.fillStyle = '#6b7280';
  ctx.font = '700 16px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('TEAM NAME', 1325, teamBoxY + 26);

  ctx.fillStyle = '#0c3629';
  ctx.font = '900 44px "Outfit", "Syne", sans-serif';
  ctx.fillText((options.teamName || 'BUILD SHIP REPEAT').toUpperCase(), 1325, teamBoxY + 68);

  // Participant Class Ribbon
  const ribbonY = 560;
  ctx.fillStyle = '#a64228';
  ctx.strokeStyle = '#f7f1e5';
  ctx.lineWidth = 3;
  roundRect(ctx, 950, ribbonY, 750, 80, 18, true, true);

  ctx.fillStyle = '#f7f1e5';
  ctx.font = '800 36px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const roleTitle = (options.builderTitle || 'PARTICIPANT').toUpperCase();
  ctx.fillText(`★ ${roleTitle} ★`, 1325, ribbonY + 40);

  // Ticket Container
  const ticketY = 660;
  const ticketH = 290;
  ctx.fillStyle = '#f7f1e5';
  ctx.strokeStyle = '#0c3629';
  ctx.lineWidth = 4;
  roundRect(ctx, 950, ticketY, 750, ticketH, 20, true, true);

  // Participant Name Field
  ctx.fillStyle = '#6b7280';
  ctx.font = '700 16px "Space Mono", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('PARTICIPANT NAME', 980, ticketY + 45);

  ctx.fillStyle = '#0c3629';
  ctx.font = '900 36px "Outfit", sans-serif';
  ctx.fillText((options.name || 'JASH DESAI').toUpperCase(), 980, ticketY + 95);

  // Role Field
  ctx.fillStyle = '#6b7280';
  ctx.font = '700 16px "Space Mono", monospace';
  ctx.fillText('ROLE', 1360, ticketY + 45);

  ctx.fillStyle = '#0c3629';
  ctx.font = '900 36px "Outfit", sans-serif';
  ctx.fillText((options.role || 'FULL STACK').toUpperCase(), 1360, ticketY + 95);

  // Builder ID Field
  ctx.fillStyle = '#6b7280';
  ctx.font = '700 16px "Space Mono", monospace';
  ctx.fillText('BUILDER ID', 980, ticketY + 160);

  ctx.fillStyle = '#0c3629';
  ctx.font = '800 32px "Space Mono", monospace';
  ctx.fillText((options.builderId || 'HH-GOA-PM-7310').toUpperCase(), 980, ticketY + 205);

  // Barcode Section
  drawBarcode(ctx, 1360, ticketY + 140, 300, 40);
  ctx.fillStyle = '#0c3629';
  ctx.font = '700 14px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('★ BUILDER PASS ★', 1510, ticketY + 200);

  return canvas;
}

// -------------------------------------------------------------
// MODE 3: PFP AVATAR FRAME (1080 x 1080 Output)
// -------------------------------------------------------------
async function renderPFPMode(options: CardRenderOptions): Promise<HTMLCanvasElement> {
  const size = 1080;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get 2d context');

  ctx.fillStyle = '#044326';
  ctx.fillRect(0, 0, size, size);

  const cx = size / 2;
  const cy = size / 2;
  const photoRadius = 380;

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, photoRadius, 0, Math.PI * 2);
  ctx.clip();

  if (options.imageElement) {
    const cropX = cx - photoRadius;
    const cropY = cy - photoRadius;
    const cropDim = photoRadius * 2;
    drawUserPhoto(ctx, options.imageElement, cropX, cropY, cropDim, cropDim, options.pan, options.zoom, options.photoFilter);
  } else {
    ctx.fillStyle = '#095232';
    ctx.fillRect(cx - photoRadius, cy - photoRadius, photoRadius * 2, photoRadius * 2);
  }
  ctx.restore();

  ctx.strokeStyle = '#ffe500';
  ctx.lineWidth = 24;
  ctx.beginPath();
  ctx.arc(cx, cy, photoRadius + 12, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#ff007f';
  ctx.lineWidth = 8;
  ctx.setLineDash([20, 15]);
  ctx.beginPath();
  ctx.arc(cx, cy, photoRadius + 32, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#ffe500';
  ctx.font = '900 48px "Syne", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HACKER HOUSE GOA 2026', cx, 90);

  ctx.fillStyle = '#ff007f';
  ctx.strokeStyle = '#ffe500';
  ctx.lineWidth = 4;
  roundRect(ctx, cx - 280, size - 150, 560, 90, 20, true, true);

  ctx.fillStyle = '#ffe500';
  ctx.font = '800 36px "Space Mono", monospace';
  ctx.fillText('#FRAMEINGOA', cx, size - 95);

  return canvas;
}

function drawBarcode(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.fillStyle = '#0c3629';
  const barWidths = [3, 1, 4, 2, 1, 3, 2, 4, 1, 2, 3, 1, 2, 4, 2, 1, 3, 2, 1, 4, 2, 3, 1, 2];
  const totalUnits = barWidths.reduce((a, b) => a + b, 0);
  const unitW = w / totalUnits;
  let currX = x;
  for (let i = 0; i < barWidths.length; i++) {
    const bw = barWidths[i] * unitW;
    if (i % 2 === 0) {
      ctx.fillRect(currX, y, bw, h);
    }
    currX += bw;
  }
}

function drawUserPhoto(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  pan: { x: number; y: number },
  zoom: number,
  filter: 'normal' | 'pop' | 'pixel' | 'duotone'
) {
  ctx.save();
  if (filter === 'pop') {
    ctx.filter = 'contrast(125%) saturate(140%) brightness(105%)';
  } else if (filter === 'duotone') {
    ctx.filter = 'contrast(150%) hue-rotate(80deg) saturate(200%)';
  } else if (filter === 'pixel') {
    ctx.imageSmoothingEnabled = false;
  }

  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let renderW = w;
  let renderH = h;
  let offsetX = 0;
  let offsetY = 0;

  if (imgRatio > boxRatio) {
    renderH = h;
    renderW = h * imgRatio;
    offsetX = (w - renderW) / 2;
  } else {
    renderW = w;
    renderH = w / imgRatio;
    offsetY = (h - renderH) / 2;
  }

  const finalW = renderW * zoom;
  const finalH = renderH * zoom;
  const finalX = x + offsetX + (w - finalW) / 2 + pan.x;
  const finalY = y + offsetY + (h - finalH) / 2 + pan.y;

  ctx.drawImage(img, finalX, finalY, finalW, finalH);
  ctx.restore();
}

function drawVectorPortraitBackground(ctx: CanvasRenderingContext2D, width: number, height: number, _options: CardRenderOptions) {
  ctx.fillStyle = '#f5ebd9';
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = '#0c3629';
  ctx.lineWidth = 12;
  ctx.strokeRect(20, 20, width - 40, height - 40);

  ctx.fillStyle = '#0c3629';
  ctx.font = '900 72px "Bodoni Moda", serif';
  ctx.textAlign = 'center';
  ctx.fillText('HACK WITH GOA', width / 2, 160);

  ctx.fillStyle = '#a64228';
  ctx.font = '700 24px "Space Mono", monospace';
  ctx.fillText('GOA, INDIA  •  28-31 OCT 2026', width / 2, 220);
}

function drawVectorLandscapeBackground(ctx: CanvasRenderingContext2D, width: number, height: number, _options: CardRenderOptions) {
  ctx.fillStyle = '#f5ebd9';
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = '#0c3629';
  ctx.lineWidth = 12;
  ctx.strokeRect(20, 20, width - 40, height - 40);
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: boolean,
  stroke: boolean
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  if (fill) ctx.fill();
  if (stroke) ctx.stroke();
}
