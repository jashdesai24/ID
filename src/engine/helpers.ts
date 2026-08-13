import { C } from './colors';
import { CardData, PhotoEffect, SmartCropResult } from './types';

export function smartCrop(imgW: number, imgH: number, targetW: number, targetH: number): SmartCropResult {
  const srcR = imgW / imgH;
  const dstR = targetW / targetH;
  let sx: number, sy: number, sw: number, sh: number;

  if (srcR > dstR) {
    sh = imgH;
    sw = imgH * dstR;
    sx = (imgW - sw) / 2;
    sy = 0;
  } else {
    sw = imgW;
    sh = imgW / dstR;
    sx = 0;
    sy = Math.max(0, (imgH - sh) * 0.32);
  }

  return { sx, sy, sw, sh };
}

export function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number | number[]
) {
  if (typeof ctx.roundRect === 'function') {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    return;
  }
  const radii = typeof r === 'number' ? [r, r, r, r] : r || [0, 0, 0, 0];
  ctx.beginPath();
  ctx.moveTo(x + radii[0], y);
  ctx.lineTo(x + w - radii[1], y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radii[1]);
  ctx.lineTo(x + w, y + h - radii[2]);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radii[2], y + h);
  ctx.lineTo(x + radii[3], y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radii[3]);
  ctx.lineTo(x, y + radii[0]);
  ctx.quadraticCurveTo(x, y, x + radii[0], y);
  ctx.closePath();
}

export function drawScanLines(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  alpha: number = 0.04
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 1.5;
  for (let iy = y; iy < y + h; iy += 5) {
    ctx.beginPath();
    ctx.moveTo(x, iy);
    ctx.lineTo(x + w, iy);
    ctx.stroke();
  }
  ctx.restore();
}

export function applyPhotoEffect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  effect: PhotoEffect
) {
  if (effect === 'normal') return;

  const imageData = ctx.getImageData(x, y, w, h);
  const data = imageData.data;

  if (effect === 'duotone') {
    for (let i = 0; i < data.length; i += 4) {
      const avg = (data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114) / 255;
      data[i] = 11 + avg * (255 - 11);       // R
      data[i + 1] = 70 + avg * (238 - 70);   // G
      data[i + 2] = 41 + avg * (0 - 41);     // B
    }
    ctx.putImageData(imageData, x, y);
  } else if (effect === 'pop') {
    for (let i = 0; i < data.length; i += 4) {
      data[i] = Math.min(255, Math.max(0, (data[i] - 128) * 1.4 + 128));
      data[i + 1] = Math.min(255, Math.max(0, (data[i + 1] - 128) * 1.4 + 128));
      data[i + 2] = Math.min(255, Math.max(0, (data[i + 2] - 128) * 1.4 + 128));
    }
    ctx.putImageData(imageData, x, y);
  } else if (effect === 'pixel') {
    const size = 12;
    for (let py = 0; py < h; py += size) {
      for (let px = 0; px < w; px += size) {
        const i = (py * w + px) * 4;
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(x + px, y + py, size, size);
      }
    }
  }
}

/**
 * Creates the exact Goan Arch Path (semi-circle dome top + straight vertical walls)
 */
export function createArchPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const r = w / 2;
  const archTopCY = y + r;

  ctx.beginPath();
  // Move to bottom-left of arch
  ctx.moveTo(x, y + h);
  // Straight up left wall to arch springing point
  ctx.lineTo(x, archTopCY);
  // Arch dome top semi-circle
  ctx.arc(x + r, archTopCY, r, Math.PI, 0, false);
  // Straight down right wall to bottom-right
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
}

/**
 * Draws the ornate Goan Arch Doorway frame around the photo window
 */
export function drawGoaArchFrame(
  ctx: CanvasRenderingContext2D,
  archX: number,
  archY: number,
  archW: number,
  archH: number
) {
  ctx.save();

  const colW = 60;
  const colLeftX = archX - colW + 8;
  const colRightX = archX + archW - 8;
  const colH = archH * 0.72;
  const colY = archY + archH - colH;

  // Draw Pillars Base & Capital
  const drawColumn = (colX: number) => {
    // Base
    ctx.fillStyle = C.yellow;
    ctx.strokeStyle = C.black;
    ctx.lineWidth = 4;
    drawRoundRect(ctx, colX - 8, colY + colH - 25, colW + 16, 28, 6);
    ctx.fill();
    ctx.stroke();

    // Capital Top
    drawRoundRect(ctx, colX - 8, colY - 10, colW + 16, 25, 6);
    ctx.fill();
    ctx.stroke();

    // Twisted Column Body
    drawRoundRect(ctx, colX, colY, colW, colH - 25, 8);
    ctx.fillStyle = C.cream;
    ctx.fill();
    ctx.stroke();

    // Spiral stripes on column
    ctx.save();
    drawRoundRect(ctx, colX, colY, colW, colH - 25, 8);
    ctx.clip();
    ctx.fillStyle = C.yellow;
    ctx.strokeStyle = C.black;
    ctx.lineWidth = 2.5;

    for (let sy = colY - 50; sy < colY + colH; sy += 38) {
      ctx.beginPath();
      ctx.moveTo(colX - 10, sy);
      ctx.lineTo(colX + colW + 10, sy + 30);
      ctx.lineTo(colX + colW + 10, sy + 48);
      ctx.lineTo(colX - 10, sy + 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  };

  drawColumn(colLeftX);
  drawColumn(colRightX);

  // Outer Arch Frame Border
  const outerR = archW / 2 + 35;
  const outerCX = archX + archW / 2;
  const outerCY = archY + archW / 2;

  ctx.strokeStyle = C.yellow;
  ctx.lineWidth = 24;
  ctx.beginPath();
  ctx.arc(outerCX, outerCY, outerR, Math.PI * 0.96, 0.04 * Math.PI, false);
  ctx.stroke();

  ctx.strokeStyle = C.black;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(outerCX, outerCY, outerR + 12, Math.PI * 0.96, 0.04 * Math.PI, false);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(outerCX, outerCY, outerR - 12, Math.PI * 0.96, 0.04 * Math.PI, false);
  ctx.stroke();

  // Green ornate pattern dots on arch ring
  ctx.fillStyle = C.greenDeep;
  const dotCount = 14;
  for (let i = 0; i <= dotCount; i++) {
    const angle = Math.PI + (i / dotCount) * Math.PI;
    const dx = outerCX + Math.cos(angle) * outerR;
    const dy = outerCY + Math.sin(angle) * outerR;
    ctx.beginPath();
    ctx.arc(dx, dy, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  // Scalloped Shell Top Ornament at Apex
  const apexY = outerCY - outerR - 15;
  ctx.fillStyle = C.yellow;
  ctx.strokeStyle = C.black;
  ctx.lineWidth = 4;

  ctx.beginPath();
  ctx.arc(outerCX, apexY, 45, Math.PI * 1.1, Math.PI * 1.9, false);
  ctx.lineTo(outerCX + 35, apexY + 20);
  ctx.lineTo(outerCX - 35, apexY + 20);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Shell ribs
  ctx.strokeStyle = C.black;
  ctx.lineWidth = 2.5;
  for (let a = -Math.PI * 0.8; a <= -Math.PI * 0.2; a += Math.PI * 0.15) {
    ctx.beginPath();
    ctx.moveTo(outerCX, apexY + 18);
    ctx.lineTo(outerCX + Math.cos(a) * 42, apexY + Math.sin(a) * 42);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Left Side Scenery: Palm trees, Sailboat on Teal Ocean, Beach Chair & Umbrella, 3-tier Signpost
 */
export function drawLeftBeachScenery(
  ctx: CanvasRenderingContext2D,
  archLeftX: number,
  archY: number,
  archH: number
) {
  ctx.save();

  const groundY = archY + archH + 30;

  // Sailboat & Beach
  const waterY = archY + archH * 0.65;
  ctx.fillStyle = C.ocean;
  ctx.beginPath();
  ctx.ellipse(archLeftX - 180, waterY + 40, 160, 45, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sailboat
  const boatX = archLeftX - 210;
  const boatY = waterY + 20;
  ctx.fillStyle = C.cream;
  ctx.strokeStyle = C.black;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(boatX, boatY);
  ctx.lineTo(boatX + 60, boatY);
  ctx.lineTo(boatX + 45, boatY + 25);
  ctx.lineTo(boatX + 15, boatY + 25);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sail
  ctx.fillStyle = C.white;
  ctx.beginPath();
  ctx.moveTo(boatX + 35, boatY - 2);
  ctx.lineTo(boatX + 35, boatY - 60);
  ctx.lineTo(boatX + 65, boatY - 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Beach umbrella & chair
  const umbX = archLeftX - 250;
  const umbY = groundY - 30;
  ctx.strokeStyle = C.black;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(umbX, umbY);
  ctx.lineTo(umbX + 15, umbY - 65);
  ctx.stroke();

  // Umbrella canopy
  ctx.fillStyle = C.pink;
  ctx.beginPath();
  ctx.arc(umbX + 15, umbY - 65, 38, Math.PI, 0);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = C.cream;
  for (let i = 0; i < 3; i++) {
    const a1 = Math.PI + (i / 3) * Math.PI;
    const a2 = Math.PI + ((i + 0.5) / 3) * Math.PI;
    ctx.beginPath();
    ctx.moveTo(umbX + 15, umbY - 65);
    ctx.arc(umbX + 15, umbY - 65, 38, a1, a2);
    ctx.closePath();
    ctx.fill();
  }

  // 3-Tier Wooden Directional Signpost
  const signX = archLeftX - 110;
  const signY = archY + archH * 0.35;

  // Wooden pole
  ctx.fillStyle = '#8B5A2B';
  ctx.strokeStyle = C.black;
  ctx.lineWidth = 3;
  ctx.fillRect(signX - 6, signY, 12, 180);
  ctx.strokeRect(signX - 6, signY, 12, 180);

  // Plaque 1 (Yellow "BEACH")
  drawSignPlaque(ctx, signX - 70, signY + 15, 120, 36, C.yellow, 'BEACH', 'left');
  // Plaque 2 (Pink "HACK")
  drawSignPlaque(ctx, signX - 50, signY + 60, 115, 36, C.pink, 'HACK', 'right');
  // Plaque 3 (Dark Green "GOA")
  drawSignPlaque(ctx, signX - 65, signY + 105, 120, 36, C.greenDeep, 'GOA', 'left');

  // Left Palm Trees framing edge
  drawPalmTree(ctx, 110, archY - 40, 1.25);

  ctx.restore();
}

function drawSignPlaque(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  bgColor: string,
  text: string,
  dir: 'left' | 'right'
) {
  ctx.save();
  ctx.fillStyle = bgColor;
  ctx.strokeStyle = C.black;
  ctx.lineWidth = 3.5;

  ctx.beginPath();
  if (dir === 'left') {
    ctx.moveTo(x + 15, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x + 15, y + h);
    ctx.lineTo(x, y + h / 2);
  } else {
    ctx.moveTo(x, y);
    ctx.lineTo(x + w - 15, y);
    ctx.lineTo(x + w, y + h / 2);
    ctx.lineTo(x + w - 15, y + h);
    ctx.lineTo(x, y + h);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = bgColor === C.yellow ? C.black : C.cream;
  ctx.font = `900 18px 'Space Grotesk', sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + h / 2);

  ctx.restore();
}

/**
 * Right Side Scenery: Goan White Church facade with Bell Tower & Cross, Magenta Vespa, Palm Trees
 */
export function drawRightChurchScenery(
  ctx: CanvasRenderingContext2D,
  archRightX: number,
  archY: number,
  archH: number
) {
  ctx.save();

  const churchX = archRightX + 50;
  const churchY = archY + archH * 0.18;
  const churchW = 210;
  const churchH2 = archH * 0.78;

  // Church Main Body (Cream/White Portuguese Baroque Facade)
  ctx.fillStyle = C.cream;
  ctx.strokeStyle = C.black;
  ctx.lineWidth = 4;

  drawRoundRect(ctx, churchX, churchY + 100, churchW, churchH2 - 100, 10);
  ctx.fill();
  ctx.stroke();

  // Ochre Trim Bands
  ctx.fillStyle = C.yellowDark;
  ctx.fillRect(churchX, churchY + 100, churchW, 16);
  ctx.strokeRect(churchX, churchY + 100, churchW, 16);

  // Church Bell Tower Center Gables
  ctx.fillStyle = C.cream;
  ctx.beginPath();
  ctx.moveTo(churchX + 45, churchY + 100);
  ctx.lineTo(churchX + churchW / 2, churchY + 15);
  ctx.lineTo(churchX + churchW - 45, churchY + 100);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bell Tower Opening & Hanging Bell
  const bellX = churchX + churchW / 2;
  const bellY = churchY + 60;
  ctx.fillStyle = C.greenDark;
  drawRoundRect(ctx, bellX - 18, bellY - 20, 36, 50, [18, 18, 0, 0]);
  ctx.fill();
  ctx.stroke();

  // Bell
  ctx.fillStyle = C.yellow;
  ctx.beginPath();
  ctx.arc(bellX, bellY + 5, 12, Math.PI, 0);
  ctx.lineTo(bellX + 15, bellY + 22);
  ctx.lineTo(bellX - 15, bellY + 22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cross on Top
  ctx.fillStyle = C.yellow;
  ctx.strokeStyle = C.black;
  ctx.lineWidth = 3;
  const crossX = bellX;
  const crossY = churchY + 5;
  ctx.fillRect(crossX - 5, crossY - 25, 10, 35);
  ctx.fillRect(crossX - 18, crossY - 18, 36, 10);
  ctx.strokeRect(crossX - 5, crossY - 25, 10, 35);
  ctx.strokeRect(crossX - 18, crossY - 18, 36, 10);

  // Main Door (Green arched doorway)
  ctx.fillStyle = C.greenDeep;
  drawRoundRect(ctx, churchX + churchW / 2 - 28, churchY + churchH2 - 80, 56, 80, [28, 28, 0, 0]);
  ctx.fill();
  ctx.stroke();

  // Pink Vintage Vespa Scooter parked in front
  const vespaX = archRightX + 60;
  const vespaY = archY + archH + 10;
  drawVespaScooter(ctx, vespaX, vespaY);

  // Right Palm Trees framing right edge
  drawPalmTree(ctx, 1290, archY - 40, 1.25, true);

  ctx.restore();
}

/**
 * Draws a detailed Palm Tree
 */
function drawPalmTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number = 1,
  flip: boolean = false
) {
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);

  // Trunk
  ctx.strokeStyle = C.black;
  ctx.lineWidth = 4 * scale;
  ctx.fillStyle = '#7A4B1D';

  ctx.beginPath();
  ctx.moveTo(-10 * scale, 380 * scale);
  ctx.quadraticCurveTo(30 * scale, 200 * scale, 5 * scale, 0);
  ctx.lineTo(25 * scale, 0);
  ctx.quadraticCurveTo(50 * scale, 200 * scale, 15 * scale, 380 * scale);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Trunk segment rings
  ctx.strokeStyle = '#523110';
  ctx.lineWidth = 3 * scale;
  for (let i = 40; i < 360; i += 30) {
    ctx.beginPath();
    ctx.moveTo(0 * scale, i * scale);
    ctx.lineTo(25 * scale, (i + 12) * scale);
    ctx.stroke();
  }

  // Palm Fronds / Leaves
  const leaves = [
    { a: -0.2, len: 140, curve: -80 },
    { a: -0.6, len: 160, curve: -60 },
    { a: -1.1, len: 170, curve: -40 },
    { a: -1.7, len: 165, curve: 40 },
    { a: -2.3, len: 150, curve: 60 },
    { a: -2.8, len: 130, curve: 80 },
  ];

  ctx.fillStyle = C.greenDeep;
  ctx.strokeStyle = C.black;
  ctx.lineWidth = 3.5 * scale;

  leaves.forEach((l) => {
    ctx.save();
    ctx.rotate(l.a);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(l.len * 0.5, l.curve, l.len, l.curve * 1.5);
    ctx.quadraticCurveTo(l.len * 0.5, l.curve * 0.5, 0, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });

  ctx.restore();
}

/**
 * Draws a Pink Vintage Vespa Scooter
 */
export function drawVespaScooter(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();
  ctx.translate(x, y);

  // Wheels
  ctx.fillStyle = C.black;
  ctx.strokeStyle = C.cream;
  ctx.lineWidth = 4;

  ctx.beginPath();
  ctx.arc(25, 45, 18, 0, Math.PI * 2);
  ctx.arc(85, 45, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Scooter Body (Magenta / Pink)
  ctx.fillStyle = C.pink;
  ctx.strokeStyle = C.black;
  ctx.lineWidth = 4;

  ctx.beginPath();
  ctx.moveTo(10, 30);
  ctx.quadraticCurveTo(35, 10, 60, 25);
  ctx.lineTo(85, 25);
  ctx.quadraticCurveTo(105, 30, 95, 45);
  ctx.lineTo(15, 45);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Seat
  ctx.fillStyle = C.black;
  drawRoundRect(ctx, 40, 12, 45, 14, 6);
  ctx.fill();
  ctx.stroke();

  // Handlebars & Headlight
  ctx.strokeStyle = C.black;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(25, 25);
  ctx.lineTo(20, -5);
  ctx.stroke();

  ctx.fillStyle = C.yellow;
  ctx.beginPath();
  ctx.arc(18, -6, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

/**
 * Postage Stamp at top right
 */
export function drawPostageStamp(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.save();

  // Stamp base with serrated edges
  ctx.fillStyle = C.cream;
  ctx.strokeStyle = C.black;
  ctx.lineWidth = 3.5;

  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.fill();
  ctx.stroke();

  // Perforated stamp holes along edge
  ctx.fillStyle = C.greenDark;
  const perfSize = 5;
  for (let px = x + 8; px < x + w - 4; px += 14) {
    ctx.beginPath();
    ctx.arc(px, y, perfSize, 0, Math.PI * 2);
    ctx.arc(px, y + h, perfSize, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let py = y + 8; py < y + h - 4; py += 14) {
    ctx.beginPath();
    ctx.arc(x, py, perfSize, 0, Math.PI * 2);
    ctx.arc(x + w, py, perfSize, 0, Math.PI * 2);
    ctx.fill();
  }

  // Inner Frame Artwork
  ctx.strokeStyle = C.pink;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 10, y + 10, w - 20, h - 20);

  ctx.fillStyle = C.pink;
  ctx.font = `900 16px 'Space Grotesk', sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('GOA', x + w / 2, y + 30);
  ctx.fillText('INDIA', x + w / 2, y + 46);

  // Tiny Palm Tree graphic in stamp
  ctx.fillStyle = C.greenDeep;
  ctx.beginPath();
  ctx.arc(x + w / 2, y + 70, 16, Math.PI, 0);
  ctx.fill();

  ctx.restore();
}

/**
 * Tropical Sunset Graphic for bottom info box center slot
 */
export function drawTropicalSunset(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.save();

  // Glowing Sun
  ctx.fillStyle = C.yellow;
  ctx.beginPath();
  ctx.arc(cx, cy + 15, r, Math.PI, 0);
  ctx.fill();

  // Sun rays
  ctx.strokeStyle = C.yellow;
  ctx.lineWidth = 3.5;
  for (let a = -Math.PI * 0.85; a <= -Math.PI * 0.15; a += Math.PI * 0.14) {
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (r * 1.15), cy + 15 + Math.sin(a) * (r * 1.15));
    ctx.lineTo(cx + Math.cos(a) * (r * 1.55), cy + 15 + Math.sin(a) * (r * 1.55));
    ctx.stroke();
  }

  // Ocean Water Waves
  ctx.fillStyle = C.ocean;
  ctx.fillRect(cx - r * 1.6, cy + 15, r * 3.2, 30);

  ctx.strokeStyle = C.yellow;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(cx - r * 1.4, cy + 24);
  ctx.lineTo(cx + r * 1.4, cy + 24);
  ctx.moveTo(cx - r * 1.0, cy + 32);
  ctx.lineTo(cx + r * 1.0, cy + 32);
  ctx.stroke();

  // Flanking Palm silhouettes
  drawPalmSil(ctx, cx - r * 1.2, cy + 15, false);
  drawPalmSil(ctx, cx + r * 1.2, cy + 15, true);

  ctx.restore();
}

function drawPalmSil(ctx: CanvasRenderingContext2D, x: number, y: number, flip: boolean) {
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);

  ctx.fillStyle = C.black;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(15, -35, 5, -70);
  ctx.lineTo(12, -70);
  ctx.quadraticCurveTo(25, -35, 8, 0);
  ctx.closePath();
  ctx.fill();

  // Leaves
  for (let a of [-0.2, -0.8, -1.4, -2.0, -2.5]) {
    ctx.save();
    ctx.translate(8, -70);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(25, -10, 45, 0);
    ctx.quadraticCurveTo(20, 8, 0, 0);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

export function drawDevanagariGoaLogo(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  fontSize: number = 90
) {
  ctx.save();
  ctx.font = `900 ${fontSize}px 'Noto Sans Devanagari', sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.strokeStyle = C.pink;
  ctx.lineWidth = fontSize * 0.34;
  ctx.lineJoin = 'round';
  ctx.strokeText('गोवा', cx, cy);

  ctx.strokeStyle = C.pinkLight;
  ctx.lineWidth = fontSize * 0.18;
  ctx.strokeText('गोवा', cx, cy);

  ctx.fillStyle = C.yellow;
  ctx.fillText('गोवा', cx, cy);

  ctx.restore();
}

export function drawHackerHouseTitle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  fontSize: number = 100
) {
  ctx.save();
  ctx.font = `900 ${fontSize}px 'Playfair Display', serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.strokeStyle = C.black;
  ctx.lineWidth = fontSize * 0.08;
  ctx.strokeText('HACKER HOUSE', cx, cy);

  ctx.fillStyle = C.yellow;
  ctx.fillText('HACKER HOUSE', cx, cy);

  ctx.restore();
}

export function drawCardBackSide(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  cardData?: Partial<CardData>
) {
  ctx.save();
  ctx.fillStyle = C.greenDark;
  ctx.fillRect(0, 0, w, h);

  const passW = w - 140;
  const passH = h - 140;
  const passX = 70;
  const passY = 70;

  ctx.fillStyle = C.greenDeep;
  ctx.strokeStyle = C.yellow;
  ctx.lineWidth = 8;
  drawRoundRect(ctx, passX, passY, passW, passH, 35);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = C.yellow;
  ctx.font = `900 64px 'Playfair Display', serif`;
  ctx.textAlign = 'center';
  ctx.fillText('HACKER HOUSE GOA 2026', w / 2, passY + 120);

  ctx.fillStyle = C.pink;
  ctx.font = `900 48px 'Noto Sans Devanagari', sans-serif`;
  ctx.fillText('गोवा 2026 · VERIFICATION PASS', w / 2, passY + 190);

  const qrW = 420;
  const qrH = 420;
  const qrX = (w - qrW) / 2;
  const qrY = passY + 260;

  ctx.fillStyle = C.white;
  drawRoundRect(ctx, qrX, qrY, qrW, qrH, 20);
  ctx.fill();

  ctx.fillStyle = C.black;
  drawQRPattern(ctx, qrX + 30, qrY + 30, qrW - 60, qrH - 60);

  ctx.fillStyle = C.white;
  ctx.font = `700 36px 'Space Grotesk', sans-serif`;
  ctx.fillText(`ID: ${cardData?.builderId || 'HH-GOA-PM-7310'}`, w / 2, qrY + qrH + 60);
  ctx.fillStyle = C.yellow;
  ctx.font = `600 32px 'Space Grotesk', sans-serif`;
  ctx.fillText(`ATTENDEE: ${(cardData?.name || 'ALEX').toUpperCase()}`, w / 2, qrY + qrH + 115);
  ctx.fillText(`ROLE: ${cardData?.role || 'Product'}`, w / 2, qrY + qrH + 165);

  ctx.fillStyle = C.cream;
  ctx.font = `500 28px 'Space Grotesk', sans-serif`;
  ctx.fillText('OCTOBER 28–31, 2026 · GOA, INDIA', w / 2, qrY + qrH + 240);
  ctx.fillText('OFFICIAL NON-TRANSFERABLE BADGE', w / 2, qrY + qrH + 285);

  ctx.restore();
}

export function drawQRPattern(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, _h?: number) {
  ctx.save();
  ctx.fillStyle = C.black;
  const cols = 12;
  const cellSize = w / cols;
  for (let r = 0; r < cols; r++) {
    for (let c = 0; c < cols; c++) {
      if ((r + c * 3) % 2 === 0 || (r === 0 && c === 0) || (r === 0 && c === cols - 1) || (r === cols - 1 && c === 0)) {
        ctx.fillRect(x + c * cellSize, y + r * cellSize, cellSize - 1, cellSize - 1);
      }
    }
  }
  ctx.restore();
}

export function drawBarcode(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  barH: number,
  color: string = C.black
) {
  ctx.save();
  ctx.fillStyle = color;
  let currX = x;
  const bars = [2, 4, 1, 3, 5, 2, 1, 4, 2, 3, 1, 5, 3, 2, 4, 1, 3, 2, 5, 1];
  const barUnit = w / 60;
  bars.forEach((b) => {
    ctx.fillRect(currX, y, b * barUnit, barH);
    currX += (b + 1.5) * barUnit;
  });
  ctx.restore();
}

export function drawHibiscusFlower(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.save();
  // Multi-petal pink hibiscus flower
  ctx.fillStyle = C.pink;
  ctx.strokeStyle = C.black;
  ctx.lineWidth = 3;

  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * r * 0.7, cy + Math.sin(a) * r * 0.7, r * 0.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Yellow center stamen
  ctx.fillStyle = C.yellow;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}
