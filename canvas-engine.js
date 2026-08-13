/* =============================================================
   HH GOA 2026 — CANVAS ENGINE v2.0  (PREMIUM POLISH)
   Renders Format A (PFP Frame) and Format B (Builder ID Card)
   ============================================================= */

'use strict';

/* ---- roundRect polyfill ---- */
if (!CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
    r = typeof r === 'number' ? [r, r, r, r] : (r || [0, 0, 0, 0]);
    this.beginPath();
    this.moveTo(x + r[0], y);
    this.lineTo(x + w - r[1], y);
    this.quadraticCurveTo(x + w, y, x + w, y + r[1]);
    this.lineTo(x + w, y + h - r[2]);
    this.quadraticCurveTo(x + w, y + h, x + w - r[2], y + h);
    this.lineTo(x + r[3], y + h);
    this.quadraticCurveTo(x, y + h, x, y + h - r[3]);
    this.lineTo(x, y + r[0]);
    this.quadraticCurveTo(x, y, x + r[0], y);
    this.closePath();
  };
}

/* ============================================================
   BRAND COLOURS
   ============================================================ */
const C = {
  greenDeep:   '#0B5C2E',  // main background
  greenMid:    '#1A7A40',  // secondary
  greenLight:  '#2D9B5E',  // highlights
  greenDark:   '#073D1E',  // shadows
  yellow:      '#F5C500',  // primary accent
  yellowLight: '#FFE066',  // soft yellow
  yellowDark:  '#C49B00',  // shadow on yellow
  pink:        '#E8186D',  // accent / गोवा
  pinkLight:   '#FF4D95',  // light pink
  white:       '#FFFFFF',
  cream:       '#FFF8E7',
  sand:        '#E8D9A0',  // beach sand — warm cream-gold
  sandLight:   '#F5ECC8',  // lighter sand
  ocean:       '#1B6B8A',  // deep teal blue for the sea
  oceanLight:  '#2C8FAA',  // horizon ocean
  sky:         '#1A7A55',  // slightly lighter green sky
  black:       '#060F08',
};

/* ============================================================
   HELPER: Smart Center Crop
   ============================================================ */
function smartCrop(imgW, imgH, targetW, targetH) {
  const srcR = imgW / imgH;
  const dstR = targetW / targetH;
  let sx, sy, sw, sh;
  if (srcR > dstR) {
    sh = imgH; sw = imgH * dstR;
    sx = (imgW - sw) / 2; sy = 0;
  } else {
    sw = imgW; sh = imgW / dstR;
    sx = 0;
    sy = Math.max(0, (imgH - sh) * 0.32); // bias toward top for faces
  }
  return { sx, sy, sw, sh };
}

/* ============================================================
   HELPER: Draw × × × Ticker Band
   ============================================================ */
function drawXBand(ctx, x, y, w, h, color = C.yellow, alpha = 0.28) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  const fs = Math.round(h * 0.75);
  ctx.font = `700 ${fs}px 'Space Grotesk', sans-serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const step = fs * 1.4;
  for (let px = x - step; px < x + w + step; px += step) {
    ctx.fillText('×', px, y + h / 2);
  }
  ctx.restore();
}

/* ============================================================
   HELPER: Draw Dashed Scan-line Texture (subtle grain)
   ============================================================ */
function drawScanLines(ctx, x, y, w, h, alpha = 0.06) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 1;
  for (let iy = y; iy < y + h; iy += 4) {
    ctx.beginPath();
    ctx.moveTo(x, iy);
    ctx.lineTo(x + w, iy);
    ctx.stroke();
  }
  ctx.restore();
}

/* ============================================================
   HELPER: Draw Radiating Sun Burst
   cx, cy = centre; innerR = disc radius; outerR = ray end
   ============================================================ */
function drawSunBurst(ctx, cx, cy, innerR, outerR, rayCount = 16, color = C.yellow) {
  ctx.save();

  // Glow
  const glow = ctx.createRadialGradient(cx, cy, innerR * 0.5, cx, cy, outerR * 1.6);
  glow.addColorStop(0, 'rgba(245,197,0,0.32)');
  glow.addColorStop(0.5, 'rgba(245,197,0,0.12)');
  glow.addColorStop(1, 'rgba(245,197,0,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, outerR * 1.6, 0, Math.PI * 2);
  ctx.fill();

  // Rays
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(2, innerR * 0.06);
  ctx.lineCap = 'round';
  ctx.globalAlpha = 0.8;
  for (let i = 0; i < rayCount; i++) {
    const a = (i / rayCount) * Math.PI * 2 - Math.PI / 2;
    const gap = innerR * 1.18;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * gap, cy + Math.sin(a) * gap);
    ctx.lineTo(cx + Math.cos(a) * outerR, cy + Math.sin(a) * outerR);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Disc
  const discGrad = ctx.createRadialGradient(cx - innerR * 0.2, cy - innerR * 0.25, 0, cx, cy, innerR);
  discGrad.addColorStop(0, C.yellowLight);
  discGrad.addColorStop(0.55, C.yellow);
  discGrad.addColorStop(1, C.yellowDark);
  ctx.fillStyle = discGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
  ctx.fill();

  // Disc shimmer highlight
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
  ctx.clip();
  const shine = ctx.createLinearGradient(cx - innerR, cy - innerR, cx + innerR * 0.3, cy + innerR * 0.3);
  shine.addColorStop(0, 'rgba(255,255,255,0.28)');
  shine.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = shine;
  ctx.fillRect(cx - innerR, cy - innerR, innerR * 2, innerR * 2);
  ctx.restore();

  ctx.restore();
}

/* ============================================================
   HELPER: Draw Lush Palm Tree
   baseX, baseY = trunk bottom; h = trunk height
   ============================================================ */
function drawPalmTree(ctx, baseX, baseY, h, color = C.white, thickness = 2.5) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // --- Trunk (curved, tapering) ---
  // Trunk is slightly thicker at base
  const trunkBaseW = thickness * 2.2;
  const trunkTopW  = thickness * 0.9;
  const topX = baseX + h * 0.08;
  const topY = baseY - h;

  // Trunk gradient (dark->light-dark texture)
  const trunkGrad = ctx.createLinearGradient(baseX - trunkBaseW, 0, baseX + trunkBaseW, 0);
  trunkGrad.addColorStop(0, 'rgba(0,0,0,0.35)');
  trunkGrad.addColorStop(0.4, color);
  trunkGrad.addColorStop(0.75, 'rgba(255,255,255,0.7)');
  trunkGrad.addColorStop(1, 'rgba(0,0,0,0.2)');

  // Draw trunk as filled bezier path
  ctx.beginPath();
  ctx.moveTo(baseX - trunkBaseW, baseY);
  ctx.bezierCurveTo(
    baseX - trunkBaseW, baseY - h * 0.3,
    topX - trunkTopW,  topY + h * 0.3,
    topX - trunkTopW, topY
  );
  ctx.lineTo(topX + trunkTopW, topY);
  ctx.bezierCurveTo(
    topX + trunkTopW, topY + h * 0.3,
    baseX + trunkBaseW, baseY - h * 0.3,
    baseX + trunkBaseW, baseY
  );
  ctx.closePath();
  ctx.fillStyle = trunkGrad;
  ctx.fill();

  // Trunk rings / segments
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 0.8;
  for (let t = 0.15; t < 0.95; t += 0.12) {
    const ry = baseY - h * t;
    const rx = baseX + (topX - baseX) * t;
    const rw = trunkBaseW - (trunkBaseW - trunkTopW) * t;
    ctx.beginPath();
    ctx.moveTo(rx - rw, ry + 4);
    ctx.quadraticCurveTo(rx, ry, rx + rw, ry + 4);
    ctx.stroke();
  }

  // --- Fronds (8 coconut palm leaves) ---
  const frondLen = h * 0.68;
  const frondConfigs = [
    { angleDeg: -100, droop: 0.45, len: 0.82 },
    { angleDeg: -72,  droop: 0.38, len: 0.90 },
    { angleDeg: -44,  droop: 0.28, len: 1.00 },
    { angleDeg: -18,  droop: 0.22, len: 0.95 },
    { angleDeg: 10,   droop: 0.22, len: 0.90 },
    { angleDeg: 38,   droop: 0.30, len: 0.95 },
    { angleDeg: 62,   droop: 0.40, len: 0.85 },
    { angleDeg: 88,   droop: 0.50, len: 0.75 },
  ];

  frondConfigs.forEach(({ angleDeg, droop, len }) => {
    const a = (angleDeg * Math.PI) / 180;
    const fl = frondLen * len;
    const ex = topX + Math.cos(a) * fl;
    const ey = topY + Math.sin(a) * fl + fl * droop;
    const midX = (topX + ex) / 2 + Math.cos(a + Math.PI / 2) * fl * 0.06;
    const midY = (topY + ey) / 2 + fl * droop * 0.4;

    // Frond stem
    ctx.strokeStyle = color;
    ctx.lineWidth = thickness * 0.75;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(midX, midY, ex, ey);
    ctx.stroke();

    // Leaflets along frond
    const steps = 7;
    for (let s = 1; s < steps; s++) {
      const t = s / steps;
      const lx = topX + (midX - topX) * t * 2 > ex ?
                 topX + (ex - topX) * t :
                 topX + (midX - topX) * t * 2;
      // Simple bezier point approximation
      const tt = t;
      const bx = (1-tt)*(1-tt)*topX + 2*(1-tt)*tt*midX + tt*tt*ex;
      const by = (1-tt)*(1-tt)*topY + 2*(1-tt)*tt*midY + tt*tt*ey;
      const leafLen = fl * 0.14 * (1 - t * 0.4);
      const perpA = a + Math.PI / 2;
      ctx.lineWidth = thickness * 0.45;
      ctx.globalAlpha = 0.6;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(perpA) * leafLen, by + Math.sin(perpA) * leafLen);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx - Math.cos(perpA) * leafLen, by - Math.sin(perpA) * leafLen);
      ctx.stroke();
    }
  });

  ctx.globalAlpha = 1;

  // Coconuts at crown
  const coconutColors = [C.yellowDark, '#8B6914', C.yellow];
  for (let c = 0; c < 3; c++) {
    const ca = ((c - 1) * 30 * Math.PI) / 180;
    const cr = thickness * 1.8;
    const cx_ = topX + Math.cos(ca) * cr * 2;
    const cy_ = topY + Math.sin(ca) * cr * 2 + cr;
    ctx.fillStyle = coconutColors[c];
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.arc(cx_, cy_, cr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

/* ============================================================
   HELPER: Draw Colorful Beach Umbrella
   ============================================================ */
function drawUmbrella(ctx, cx, groundY, scale = 1) {
  ctx.save();
  const r     = 38 * scale;
  const poleH = 62 * scale;
  const poleW = 3.5 * scale;
  const top   = groundY - poleH;

  // Shadow
  ctx.save();
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = '#000000';
  ctx.beginPath();
  ctx.ellipse(cx + 4 * scale, groundY, r * 0.9, 6 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Pole
  const poleGrad = ctx.createLinearGradient(cx - poleW, 0, cx + poleW, 0);
  poleGrad.addColorStop(0, 'rgba(200,200,200,0.6)');
  poleGrad.addColorStop(0.5, C.white);
  poleGrad.addColorStop(1, 'rgba(150,150,150,0.5)');
  ctx.fillStyle = poleGrad;
  ctx.beginPath();
  ctx.roundRect(cx - poleW / 2, top, poleW, poleH, poleW / 2);
  ctx.fill();

  // Canopy — 4 segments alternating yellow/pink
  const segments = 4;
  const segColors = [C.yellow, C.pink, C.yellow, C.pink];
  for (let i = 0; i < segments; i++) {
    const startA = -Math.PI + (i / segments) * Math.PI;
    const endA   = -Math.PI + ((i + 1) / segments) * Math.PI;

    // Fill
    ctx.fillStyle = segColors[i];
    ctx.beginPath();
    ctx.moveTo(cx, top);
    ctx.arc(cx, top, r, startA, endA);
    ctx.closePath();
    ctx.fill();

    // Subtle inner shadow
    ctx.save();
    ctx.clip();
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.beginPath();
    ctx.moveTo(cx, top);
    ctx.arc(cx, top, r, startA, endA);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Canopy rim
  ctx.strokeStyle = C.white;
  ctx.lineWidth   = 2.5 * scale;
  ctx.globalAlpha = 0.8;
  ctx.beginPath();
  ctx.arc(cx, top, r, -Math.PI, 0);
  ctx.stroke();

  // Spoke lines
  ctx.globalAlpha = 0.35;
  ctx.strokeStyle = C.white;
  ctx.lineWidth   = 1.5 * scale;
  for (let i = 0; i <= segments; i++) {
    const a = -Math.PI + (i / segments) * Math.PI;
    ctx.beginPath();
    ctx.moveTo(cx, top);
    ctx.lineTo(cx + Math.cos(a) * r, top + Math.sin(a) * r);
    ctx.stroke();
  }

  // Tip finial
  ctx.globalAlpha = 1;
  ctx.fillStyle = C.yellow;
  ctx.beginPath();
  ctx.arc(cx, top - 4 * scale, 5 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = C.white;
  ctx.lineWidth   = 1.5 * scale;
  ctx.stroke();

  ctx.restore();
}

/* ============================================================
   HELPER: Draw Stylish Beach Chair
   ============================================================ */
function drawChair(ctx, x, groundY, scale = 1, lean = 0) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.rotate(lean);

  const w = 30 * scale;
  const h = 22 * scale;

  // Shadow
  ctx.globalAlpha = 0.15;
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.ellipse(0, 2 * scale, w * 0.6, 4 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Legs
  ctx.strokeStyle = '#C49B00';
  ctx.lineWidth = 2.5 * scale;
  ctx.lineCap = 'round';
  // Back legs
  ctx.beginPath();
  ctx.moveTo(-w * 0.4, 0);
  ctx.lineTo(-w * 0.45, -h * 0.55);
  ctx.moveTo(w * 0.35, 0);
  ctx.lineTo(w * 0.3, -h * 0.55);
  ctx.stroke();
  // Front legs
  ctx.beginPath();
  ctx.moveTo(-w * 0.38, 0);
  ctx.lineTo(-w * 0.3, -h * 0.2);
  ctx.moveTo(w * 0.32, 0);
  ctx.lineTo(w * 0.23, -h * 0.2);
  ctx.stroke();

  // Seat
  const seatGrad = ctx.createLinearGradient(0, -h * 0.55, 0, -h * 0.3);
  seatGrad.addColorStop(0, C.yellow);
  seatGrad.addColorStop(1, C.yellowDark);
  ctx.fillStyle = seatGrad;
  ctx.strokeStyle = C.yellowDark;
  ctx.lineWidth = 1.5 * scale;
  ctx.beginPath();
  ctx.roundRect(-w * 0.45, -h * 0.55, w * 0.9, h * 0.22, 3 * scale);
  ctx.fill(); ctx.stroke();

  // Backrest (angled)
  ctx.save();
  ctx.rotate(-0.35);
  const backGrad = ctx.createLinearGradient(0, -h, 0, -h * 0.5);
  backGrad.addColorStop(0, C.yellow);
  backGrad.addColorStop(1, C.yellowDark);
  ctx.fillStyle = backGrad;
  ctx.strokeStyle = C.yellowDark;
  ctx.lineWidth = 1.5 * scale;
  ctx.beginPath();
  ctx.roundRect(-w * 0.43, -h * 0.98, w * 0.88, h * 0.45, 3 * scale);
  ctx.fill(); ctx.stroke();

  // Slats on backrest
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 1 * scale;
  for (let s = 0; s < 3; s++) {
    const sy = -h * 0.88 + s * h * 0.14;
    ctx.beginPath();
    ctx.moveTo(-w * 0.4, sy);
    ctx.lineTo(w * 0.4, sy);
    ctx.stroke();
  }
  ctx.restore();

  ctx.restore();
}

/* ============================================================
   HELPER: Draw Cute Goa Scooter (pink + yellow)
   ============================================================ */
function drawScooter(ctx, x, groundY, scale = 1) {
  ctx.save();
  const W  = 72 * scale;
  const H  = 48 * scale;
  const WR = 14 * scale; // wheel radius

  // Shadow
  ctx.globalAlpha = 0.2;
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.ellipse(x + W * 0.5, groundY + 2 * scale, W * 0.46, 5 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // --- Body ---
  const bodyGrad = ctx.createLinearGradient(x, groundY - H, x + W, groundY);
  bodyGrad.addColorStop(0, C.pinkLight);
  bodyGrad.addColorStop(0.55, C.pink);
  bodyGrad.addColorStop(1, '#A01050');
  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 1.5 * scale;

  ctx.beginPath();
  ctx.moveTo(x + WR * 1.2, groundY - WR * 1.1);
  // Bottom edge
  ctx.lineTo(x + W - WR * 1.2, groundY - WR * 1.1);
  // Tail rise
  ctx.lineTo(x + W - WR * 1.4, groundY - H * 0.72);
  // Top curve
  ctx.bezierCurveTo(
    x + W * 0.6, groundY - H * 0.88,
    x + W * 0.38, groundY - H * 0.90,
    x + WR * 1.5, groundY - H * 0.62
  );
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  // Seat
  ctx.fillStyle = C.yellow;
  ctx.strokeStyle = C.yellowDark;
  ctx.lineWidth = 1.5 * scale;
  ctx.beginPath();
  ctx.roundRect(x + W * 0.28, groundY - H * 0.94, W * 0.38, H * 0.22, 6 * scale);
  ctx.fill(); ctx.stroke();

  // Handlebar
  ctx.strokeStyle = C.yellow;
  ctx.lineWidth = 3.5 * scale;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + W * 0.72, groundY - H * 0.72);
  ctx.lineTo(x + W * 0.82, groundY - H * 1.15);
  ctx.lineTo(x + W * 0.94, groundY - H * 1.15);
  ctx.stroke();

  // Handlebar grips
  ctx.fillStyle = C.greenDeep;
  ctx.beginPath();
  ctx.arc(x + W * 0.94, groundY - H * 1.15, 4 * scale, 0, Math.PI * 2);
  ctx.fill();

  // Headlamp
  ctx.fillStyle = C.yellowLight;
  ctx.strokeStyle = C.yellow;
  ctx.lineWidth = 1.5 * scale;
  ctx.beginPath();
  ctx.roundRect(x + W - WR * 1.2, groundY - H * 0.65, 8 * scale, 10 * scale, 2 * scale);
  ctx.fill(); ctx.stroke();

  // Windshield
  ctx.fillStyle = 'rgba(150,220,255,0.35)';
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 1 * scale;
  ctx.beginPath();
  ctx.roundRect(x + W * 0.5, groundY - H * 0.88, W * 0.14, H * 0.35, 4 * scale);
  ctx.fill(); ctx.stroke();

  // Body panel detail lines
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 1.5 * scale;
  ctx.beginPath();
  ctx.moveTo(x + W * 0.22, groundY - H * 0.45);
  ctx.bezierCurveTo(x + W * 0.35, groundY - H * 0.55, x + W * 0.5, groundY - H * 0.58, x + W * 0.62, groundY - H * 0.52);
  ctx.stroke();

  // --- Wheels ---
  const wheelPositions = [
    { wx: x + WR * 1.05, wy: groundY - WR * 0.9 },  // rear
    { wx: x + W - WR * 1.05, wy: groundY - WR * 0.9 }  // front
  ];

  wheelPositions.forEach(({ wx, wy }) => {
    // Tyre
    const tyreGrad = ctx.createRadialGradient(wx - WR * 0.2, wy - WR * 0.2, 0, wx, wy, WR);
    tyreGrad.addColorStop(0, '#555');
    tyreGrad.addColorStop(0.65, '#1a1a1a');
    tyreGrad.addColorStop(1, '#000');
    ctx.fillStyle = tyreGrad;
    ctx.beginPath();
    ctx.arc(wx, wy, WR, 0, Math.PI * 2);
    ctx.fill();

    // Tyre tread
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth   = WR * 0.18;
    ctx.beginPath();
    ctx.arc(wx, wy, WR * 0.85, 0, Math.PI * 2);
    ctx.stroke();

    // Rim
    ctx.fillStyle = C.white;
    ctx.beginPath();
    ctx.arc(wx, wy, WR * 0.52, 0, Math.PI * 2);
    ctx.fill();

    // Rim spokes
    ctx.strokeStyle = '#ccc';
    ctx.lineWidth = 1.2 * scale;
    for (let s = 0; s < 5; s++) {
      const sa = (s / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(wx + Math.cos(sa) * WR * 0.15, wy + Math.sin(sa) * WR * 0.15);
      ctx.lineTo(wx + Math.cos(sa) * WR * 0.48, wy + Math.sin(sa) * WR * 0.48);
      ctx.stroke();
    }

    // Hub
    const hubGrad = ctx.createRadialGradient(wx - 1, wy - 1, 0, wx, wy, WR * 0.18);
    hubGrad.addColorStop(0, C.yellow);
    hubGrad.addColorStop(1, C.yellowDark);
    ctx.fillStyle = hubGrad;
    ctx.beginPath();
    ctx.arc(wx, wy, WR * 0.16, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.restore();
}

/* ============================================================
   HELPER: Draw Ocean Waves (layered, bright)
   ============================================================ */
function drawWaves(ctx, x, y, w, amplitude, period, color, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth   = 2.2;
  ctx.lineCap     = 'round';
  ctx.shadowColor = color;
  ctx.shadowBlur  = 4;
  ctx.beginPath();
  ctx.moveTo(x, y);
  for (let px = x; px <= x + w; px += 3) {
    const oy = Math.sin(((px - x) / period) * Math.PI * 2) * amplitude;
    ctx.lineTo(px, y + oy);
  }
  ctx.stroke();
  ctx.restore();
}

/* ============================================================
   HELPER: Draw Birds (lazy V silhouettes)
   ============================================================ */
function drawBirds(ctx, birds, color = C.white, alpha = 0.55) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth   = 2;
  ctx.lineCap     = 'round';
  ctx.globalAlpha = alpha;
  birds.forEach(([bx, by, sz]) => {
    ctx.beginPath();
    ctx.moveTo(bx - sz, by);
    ctx.quadraticCurveTo(bx - sz * 0.3, by - sz * 0.5, bx, by);
    ctx.quadraticCurveTo(bx + sz * 0.3, by - sz * 0.5, bx + sz, by);
    ctx.stroke();
  });
  ctx.restore();
}

/* ============================================================
   HELPER: Draw a Surfboard leaning against a spot
   ============================================================ */
function drawSurfboard(ctx, x, groundY, scale = 1, angle = -0.3) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.rotate(angle);

  const len = 60 * scale;
  const wid = 12 * scale;

  const grad = ctx.createLinearGradient(-wid/2, -len, wid/2, 0);
  grad.addColorStop(0, C.pink);
  grad.addColorStop(0.5, C.pinkLight);
  grad.addColorStop(1, C.pink);

  ctx.fillStyle = grad;
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 1.5 * scale;

  ctx.beginPath();
  ctx.moveTo(0, -len);
  ctx.bezierCurveTo(-wid*0.6, -len*0.65, -wid*0.75, -len*0.3, -wid*0.5, 0);
  ctx.lineTo(wid*0.5, 0);
  ctx.bezierCurveTo(wid*0.75, -len*0.3, wid*0.6, -len*0.65, 0, -len);
  ctx.fill(); ctx.stroke();

  // Stripe
  ctx.strokeStyle = C.yellow;
  ctx.lineWidth = 2.5 * scale;
  ctx.beginPath();
  ctx.moveTo(-wid*0.35, -len*0.3);
  ctx.lineTo(wid*0.35, -len*0.3);
  ctx.stroke();

  ctx.restore();
}

/* ============================================================
   MASTER BEACH SCENE
   ============================================================ */
function drawBeachScene(ctx, x, y, w, h) {
  ctx.save();

  // ---- SKY ----
  const skyGrad = ctx.createLinearGradient(x, y, x, y + h * 0.55);
  skyGrad.addColorStop(0,   '#0D6B3A');  // deeper forest green
  skyGrad.addColorStop(0.5, '#1B8A50');  // midtone
  skyGrad.addColorStop(1,   C.ocean);    // horizon bleeds to ocean blue
  ctx.fillStyle = skyGrad;
  ctx.fillRect(x, y, w, h * 0.62);

  // ---- OCEAN ----
  const seaGrad = ctx.createLinearGradient(x, y + h * 0.38, x, y + h * 0.62);
  seaGrad.addColorStop(0, C.oceanLight);
  seaGrad.addColorStop(0.5, C.ocean);
  seaGrad.addColorStop(1, '#14536D');
  ctx.fillStyle = seaGrad;
  // Slight wave on top edge
  ctx.beginPath();
  ctx.moveTo(x, y + h * 0.42);
  for (let px = x; px <= x + w; px += 4) {
    const oy = Math.sin(((px - x) / (w * 0.18)) * Math.PI * 2) * (h * 0.012);
    ctx.lineTo(px, y + h * 0.42 + oy);
  }
  ctx.lineTo(x + w, y + h * 0.62);
  ctx.lineTo(x, y + h * 0.62);
  ctx.closePath();
  ctx.fill();

  // ---- SAND ----
  const sandGrad = ctx.createLinearGradient(x, y + h * 0.58, x, y + h);
  sandGrad.addColorStop(0, C.sandLight);
  sandGrad.addColorStop(0.4, C.sand);
  sandGrad.addColorStop(1, C.yellowDark + '80');
  ctx.fillStyle = sandGrad;
  // Curved sand top edge
  ctx.beginPath();
  ctx.moveTo(x, y + h * 0.59);
  ctx.bezierCurveTo(
    x + w * 0.15, y + h * 0.54,
    x + w * 0.48, y + h * 0.60,
    x + w * 0.72, y + h * 0.56
  );
  ctx.bezierCurveTo(
    x + w * 0.86, y + h * 0.53,
    x + w * 0.94, y + h * 0.57,
    x + w, y + h * 0.56
  );
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.fill();

  // Sand texture (subtle dashes)
  ctx.save();
  ctx.globalAlpha = 0.12;
  ctx.fillStyle = C.yellowDark;
  for (let i = 0; i < 18; i++) {
    const sx = x + (i * 0.06 * w + (i % 3) * w * 0.08) % w;
    const sy = y + h * 0.68 + Math.random() * h * 0.22;
    ctx.beginPath();
    ctx.ellipse(sx, sy, w * 0.012, 2, Math.random() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // ---- HORIZON GLOW ----
  const hGlow = ctx.createLinearGradient(x + w * 0.3, y + h * 0.4, x + w * 0.7, y + h * 0.4);
  hGlow.addColorStop(0, 'rgba(245,197,0,0)');
  hGlow.addColorStop(0.5, 'rgba(245,197,0,0.18)');
  hGlow.addColorStop(1, 'rgba(245,197,0,0)');
  ctx.fillStyle = hGlow;
  ctx.fillRect(x, y + h * 0.38, w, h * 0.06);

  // ---- SUN ----
  const sunR     = Math.max(28, h * 0.13);
  const sunCX    = x + w * 0.50;
  const sunCY    = y + h * 0.36;
  drawSunBurst(ctx, sunCX, sunCY, sunR, sunR * 1.85);

  // ---- SUN REFLECTION on water ----
  ctx.save();
  const reflGrad = ctx.createLinearGradient(sunCX, y + h * 0.44, sunCX, y + h * 0.58);
  reflGrad.addColorStop(0, 'rgba(245,197,0,0.55)');
  reflGrad.addColorStop(1, 'rgba(245,197,0,0)');
  ctx.fillStyle = reflGrad;
  ctx.fillRect(sunCX - w * 0.05, y + h * 0.44, w * 0.10, h * 0.14);
  ctx.restore();

  // ---- WAVES (3 rows) ----
  drawWaves(ctx, x, y + h * 0.505, w, h * 0.014, w * 0.14, C.white, 0.55);
  drawWaves(ctx, x, y + h * 0.527, w, h * 0.010, w * 0.17, C.white, 0.38);
  drawWaves(ctx, x, y + h * 0.548, w, h * 0.007, w * 0.12, C.white, 0.25);

  // ---- BIRDS ----
  const birdSize = Math.max(7, h * 0.022);
  drawBirds(ctx, [
    [x + w * 0.68, y + h * 0.16, birdSize],
    [x + w * 0.74, y + h * 0.12, birdSize * 0.8],
    [x + w * 0.80, y + h * 0.17, birdSize * 0.65],
    [x + w * 0.22, y + h * 0.19, birdSize * 0.9],
    [x + w * 0.28, y + h * 0.15, birdSize * 0.7],
  ]);

  // ---- PALM TREES ----
  const palmH = h * 0.72;
  const palmThick = Math.max(2.5, h * 0.008);
  // Far left (shorter, behind)
  ctx.globalAlpha = 0.75;
  drawPalmTree(ctx, x + w * 0.06, y + h * 0.62, palmH * 0.62, C.white, palmThick * 0.75);
  ctx.globalAlpha = 1;
  // Main left
  drawPalmTree(ctx, x + w * 0.11, y + h * 0.64, palmH * 0.82, C.white, palmThick);
  // Far right (shorter, behind)
  ctx.globalAlpha = 0.75;
  drawPalmTree(ctx, x + w * 0.94, y + h * 0.62, palmH * 0.62, C.white, palmThick * 0.75);
  ctx.globalAlpha = 1;
  // Main right
  drawPalmTree(ctx, x + w * 0.89, y + h * 0.64, palmH * 0.82, C.white, palmThick);

  // ---- UMBRELLA + CHAIRS ----
  const umbScale = Math.max(0.6, h / 340);
  const umbX = x + w * 0.31;
  const umbGround = y + h * 0.68;
  drawUmbrella(ctx, umbX, umbGround, umbScale);
  drawChair(ctx, umbX - 36 * umbScale, umbGround, umbScale * 0.85, 0.08);
  drawChair(ctx, umbX + 18 * umbScale, umbGround, umbScale * 0.85, -0.05);

  // ---- SURFBOARD ----
  const sbScale = Math.max(0.55, h / 380);
  drawSurfboard(ctx, x + w * 0.22, y + h * 0.66, sbScale, -0.28);

  // ---- SCOOTER ----
  const scScale = Math.max(0.55, h / 370);
  drawScooter(ctx, x + w * 0.57, y + h * 0.69, scScale);

  ctx.restore();
}

/* ============================================================
   HELPER: "HACKER HOUSE" yellow headline
   ============================================================ */
function drawBigTitle(ctx, line1, line2, x, y, fontSize, align = 'left') {
  ctx.save();
  ctx.textAlign    = align;
  ctx.textBaseline = 'top';
  ctx.font         = `900 ${fontSize}px 'Playfair Display', Georgia, serif`;

  // Drop shadow
  ctx.shadowColor   = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur    = 18;
  ctx.shadowOffsetX = 5;
  ctx.shadowOffsetY = 6;

  // Main fill (yellow)
  ctx.fillStyle = C.yellow;
  if (line1) ctx.fillText(line1, x, y);
  if (line2) ctx.fillText(line2, x, y + fontSize * 1.05);

  ctx.restore();
}

/* ============================================================
   HELPER: गोवा badge
   ============================================================ */
function drawGoaBadge(ctx, cx, cy, bW, bH, fontSize) {
  ctx.save();

  // Shadow
  ctx.shadowColor   = 'rgba(0,0,0,0.4)';
  ctx.shadowBlur    = 12;
  ctx.shadowOffsetX = 4;
  ctx.shadowOffsetY = 5;

  // Pink fill
  ctx.fillStyle = C.pink;
  ctx.beginPath();
  ctx.roundRect(cx - bW / 2, cy - bH / 2, bW, bH, bH * 0.2);
  ctx.fill();

  ctx.shadowBlur = 0;

  // Inset pink gradient
  const bg = ctx.createLinearGradient(cx, cy - bH/2, cx, cy + bH/2);
  bg.addColorStop(0, C.pinkLight);
  bg.addColorStop(1, C.pink);
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(cx - bW / 2, cy - bH / 2, bW, bH, bH * 0.2);
  ctx.fill();

  // Yellow border (double line)
  ctx.strokeStyle = C.yellow;
  ctx.lineWidth   = Math.max(2.5, bH * 0.07);
  ctx.beginPath();
  ctx.roundRect(cx - bW / 2, cy - bH / 2, bW, bH, bH * 0.2);
  ctx.stroke();

  // Inner border
  ctx.strokeStyle = 'rgba(255,230,102,0.45)';
  ctx.lineWidth   = Math.max(1, bH * 0.035);
  const pad = bH * 0.1;
  ctx.beginPath();
  ctx.roundRect(cx - bW/2 + pad, cy - bH/2 + pad, bW - pad*2, bH - pad*2, bH * 0.12);
  ctx.stroke();

  // Text
  ctx.fillStyle    = C.yellow;
  ctx.font         = `900 ${fontSize}px 'Noto Sans Devanagari', sans-serif`;
  ctx.textAlign    = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor  = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur   = 5;
  ctx.fillText('गोवा', cx, cy + fontSize * 0.04);

  ctx.restore();
}

/* ============================================================
   HELPER: Wrap text
   ============================================================ */
function wrapText(ctx, text, x, y, maxW, lineH) {
  if (!text) return y;
  const words = text.split(' ');
  let line = '', curY = y;
  words.forEach((word, i) => {
    const test = line + (line ? ' ' : '') + word;
    if (ctx.measureText(test).width > maxW && i > 0) {
      ctx.fillText(line, x, curY);
      line = word; curY += lineH;
    } else { line = test; }
  });
  ctx.fillText(line, x, curY);
  return curY;
}

/* ============================================================
   FORMAT A — PFP FRAME  (960 × 960 px)
   ============================================================ */
async function renderFormatA(canvas, userImage) {
  const S = 960;
  canvas.width  = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');
  await document.fonts.ready;

  const cx = S / 2, cy = S / 2;
  const outerR = S / 2 - 4;

  // ---- Full green bg ----
  ctx.fillStyle = C.greenDeep;
  ctx.fillRect(0, 0, S, S);

  // ---- Clip everything to outer circle ----
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
  ctx.clip();

  // Background + scanlines inside circle
  ctx.fillStyle = C.greenDeep;
  ctx.fillRect(0, 0, S, S);
  drawScanLines(ctx, 0, 0, S, S, 0.04);

  // Beach scene in lower half (clipped to circle)
  drawBeachScene(ctx, 0, S * 0.48, S, S * 0.52);

  // × × top band (inside circle)
  drawXBand(ctx, 0, S * 0.045, S, S * 0.032, C.yellow, 0.22);
  // × × bottom band (inside circle)
  drawXBand(ctx, 0, S * 0.865, S, S * 0.032, C.yellow, 0.22);

  ctx.restore();

  // ---- Outer yellow ring ----
  ctx.strokeStyle = C.yellow;
  ctx.lineWidth   = 16;
  ctx.shadowColor = C.yellow;
  ctx.shadowBlur  = 20;
  ctx.beginPath();
  ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.shadowBlur = 0;

  // ---- Inner pink ring ----
  ctx.strokeStyle = C.pink;
  ctx.lineWidth   = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, outerR - 14, 0, Math.PI * 2);
  ctx.stroke();

  // ---- User photo circle ----
  const photoR = S * 0.34;
  const photoCY = cy - 16;

  // Pink glow ring around photo
  ctx.shadowColor = C.pink;
  ctx.shadowBlur  = 28;
  ctx.strokeStyle = C.pink;
  ctx.lineWidth   = 7;
  ctx.beginPath();
  ctx.arc(cx, photoCY, photoR + 11, 0, Math.PI * 2);
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Yellow ring
  ctx.strokeStyle = C.yellow;
  ctx.lineWidth   = 4.5;
  ctx.beginPath();
  ctx.arc(cx, photoCY, photoR + 16, 0, Math.PI * 2);
  ctx.stroke();

  // Photo clip + draw
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, photoCY, photoR, 0, Math.PI * 2);
  ctx.clip();
  if (userImage) {
    const { sx, sy, sw, sh } = smartCrop(userImage.width, userImage.height, 1, 1);
    ctx.drawImage(userImage, sx, sy, sw, sh, cx - photoR, photoCY - photoR, photoR * 2, photoR * 2);
  } else {
    // Placeholder gradient circle
    const pg = ctx.createRadialGradient(cx, photoCY - photoR * 0.2, 0, cx, photoCY, photoR);
    pg.addColorStop(0, C.greenLight);
    pg.addColorStop(1, C.greenMid);
    ctx.fillStyle = pg;
    ctx.fillRect(cx - photoR, photoCY - photoR, photoR * 2, photoR * 2);
    // Silhouette hint
    ctx.fillStyle = 'rgba(245,197,0,0.15)';
    ctx.font = `${photoR * 0.8}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('👤', cx, photoCY + photoR * 0.08);
  }
  ctx.restore();

  // Subtle vignette on photo
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, photoCY, photoR, 0, Math.PI * 2);
  ctx.clip();
  const vig = ctx.createRadialGradient(cx, photoCY, photoR * 0.55, cx, photoCY, photoR);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.32)');
  ctx.fillStyle = vig;
  ctx.fillRect(cx - photoR, photoCY - photoR, photoR * 2, photoR * 2);
  ctx.restore();

  // ---- "HACKER HOUSE" top arced text ----
  ctx.save();
  ctx.fillStyle    = C.yellow;
  ctx.font         = `900 ${S * 0.072}px 'Playfair Display', Georgia, serif`;
  ctx.textAlign    = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor  = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur   = 14;
  ctx.shadowOffsetX = 3;
  ctx.shadowOffsetY = 4;
  ctx.fillText('HACKER HOUSE', cx, S * 0.088);
  ctx.restore();

  // ---- गोवा badge (bottom centre) ----
  const badgeW = S * 0.19, badgeH = S * 0.076;
  drawGoaBadge(ctx, cx, S * 0.9, badgeW, badgeH, badgeH * 0.44);

  // ---- Date line ----
  ctx.fillStyle  = C.white;
  ctx.globalAlpha = 0.6;
  ctx.font       = `600 ${S * 0.018}px 'Space Grotesk', sans-serif`;
  ctx.textAlign  = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('GOA, INDIA  ·  28–31 OCT 2026', cx, S * 0.945);
  ctx.globalAlpha = 1;

  // ---- Hashtag watermark ----
  ctx.fillStyle   = C.yellow;
  ctx.globalAlpha = 0.45;
  ctx.font        = `600 ${S * 0.016}px 'Space Grotesk', sans-serif`;
  ctx.textAlign   = 'right';
  ctx.textBaseline = 'bottom';
  ctx.fillText('#FrameInGoa', S - 24, S - 22);
  ctx.globalAlpha = 1;
}

/* ============================================================
   FORMAT B — BUILDER ID CARD  (1080 × 1350 px)
   ============================================================ */
async function renderFormatB(canvas, userImage, { name, role, handle, title }) {
  const W = 1080, H = 1350;
  canvas.width  = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  await document.fonts.ready;

  // ---- Background gradient ----
  const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
  bgGrad.addColorStop(0, '#0A5429');
  bgGrad.addColorStop(0.55, C.greenDeep);
  bgGrad.addColorStop(1, '#062B17');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Scan lines
  drawScanLines(ctx, 0, 0, W, H * 0.62, 0.035);

  // Top yellow stripe
  ctx.fillStyle = C.yellow;
  ctx.fillRect(0, 0, W, 8);

  // ---- Studio label ----
  ctx.fillStyle   = C.yellow;
  ctx.globalAlpha = 0.75;
  ctx.font        = `700 20px 'Space Grotesk', sans-serif`;
  ctx.textAlign   = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('2:47 PM STUDIO', 48, 24);
  ctx.globalAlpha = 1;

  // ---- × band top ----
  drawXBand(ctx, 0, 60, W, 28, C.yellow, 0.28);

  // ---- "HACKER HOUSE" ----
  drawBigTitle(ctx, 'HACKER', 'HOUSE', 48, 104, 118);

  // ---- गोवा badge ----
  drawGoaBadge(ctx, W - 148, 188, 210, 96, 58);

  // ---- Event meta ----
  ctx.fillStyle   = C.white;
  ctx.globalAlpha = 0.55;
  ctx.font        = `500 21px 'Space Grotesk', sans-serif`;
  ctx.textAlign   = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('GOA, INDIA  ·  28–31 OCT 2026', 48, 358);
  ctx.globalAlpha = 1;

  // ---- × mid-divider ----
  drawXBand(ctx, 0, 398, W, 28, C.yellow, 0.28);

  // ---- Photo area ----
  const photoSize = 380;
  const photoX    = 48;
  const photoY    = 445;

  // Photo outer glow
  ctx.shadowColor = C.yellow;
  ctx.shadowBlur  = 24;
  ctx.strokeStyle = C.yellow;
  ctx.lineWidth   = 5;
  ctx.beginPath();
  ctx.roundRect(photoX - 12, photoY - 12, photoSize + 24, photoSize + 24, 10);
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Pink border frame
  ctx.fillStyle = C.pink;
  ctx.beginPath();
  ctx.roundRect(photoX - 6, photoY - 6, photoSize + 12, photoSize + 12, 7);
  ctx.fill();

  // Draw photo
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(photoX, photoY, photoSize, photoSize, 4);
  ctx.clip();
  if (userImage) {
    const { sx, sy, sw, sh } = smartCrop(userImage.width, userImage.height, 1, 1);
    ctx.drawImage(userImage, sx, sy, sw, sh, photoX, photoY, photoSize, photoSize);
  } else {
    const pg = ctx.createLinearGradient(photoX, photoY, photoX, photoY + photoSize);
    pg.addColorStop(0, C.greenLight);
    pg.addColorStop(1, C.greenMid);
    ctx.fillStyle = pg;
    ctx.fillRect(photoX, photoY, photoSize, photoSize);
    ctx.fillStyle = 'rgba(245,197,0,0.25)';
    ctx.font = `${photoSize * 0.35}px sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('📸', photoX + photoSize / 2, photoY + photoSize / 2);
  }
  // Vignette on photo
  const vig = ctx.createRadialGradient(
    photoX + photoSize*0.5, photoY + photoSize*0.5, photoSize*0.28,
    photoX + photoSize*0.5, photoY + photoSize*0.5, photoSize*0.72
  );
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.38)');
  ctx.fillStyle = vig;
  ctx.fillRect(photoX, photoY, photoSize, photoSize);
  ctx.restore();

  // ---- INFO PANEL (right of photo) ----
  const infoX = photoX + photoSize + 44;
  const infoW = W - infoX - 48;
  let curY    = photoY + 16;

  // Name
  ctx.save();
  ctx.shadowColor   = 'rgba(0,0,0,0.4)';
  ctx.shadowBlur    = 10;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle    = C.white;
  ctx.font         = `700 ${name && name.length > 10 ? 52 : 60}px 'Playfair Display', serif`;
  ctx.textAlign    = 'left';
  ctx.textBaseline = 'top';
  curY = wrapText(ctx, name || 'Your Name', infoX, curY, infoW, 68);
  ctx.restore();

  curY += 32;

  // Role pill
  ctx.font = `700 18px 'Space Grotesk', sans-serif`;
  const roleStr = role || 'Builder';
  const roleTW  = Math.min(ctx.measureText(roleStr).width + 46, infoW);
  ctx.fillStyle = C.yellow;
  ctx.shadowColor = 'rgba(0,0,0,0.3)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
  ctx.beginPath();
  ctx.roundRect(infoX, curY, roleTW, 42, 21);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle    = C.greenDeep;
  ctx.textAlign    = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(roleStr, infoX + 23, curY + 21);
  curY += 58;

  // Builder title (italic cream)
  if (title) {
    ctx.fillStyle   = C.cream;
    ctx.globalAlpha = 0.82;
    ctx.font        = `italic 700 26px 'Playfair Display', serif`;
    ctx.textAlign   = 'left';
    ctx.textBaseline = 'top';
    curY = wrapText(ctx, `"${title}"`, infoX, curY, infoW, 36);
    ctx.globalAlpha = 1;
    curY += 20;
  }

  // Handle
  if (handle) {
    const h_ = handle.startsWith('@') ? handle : '@' + handle;
    ctx.fillStyle   = C.yellow;
    ctx.globalAlpha = 0.7;
    ctx.font        = `600 20px 'Space Grotesk', sans-serif`;
    ctx.textAlign   = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(h_, infoX, curY + 8);
    ctx.globalAlpha = 1;
  }

  // ---- × band above beach scene ----
  const beachTop = Math.round(H * 0.618);
  drawXBand(ctx, 0, beachTop, W, 28, C.yellow, 0.28);

  // ---- BEACH SCENE ----
  drawBeachScene(ctx, 0, beachTop + 28, W, H - beachTop - 28);

  // ---- BOTTOM BAR ----
  ctx.fillStyle   = C.yellow;
  ctx.globalAlpha = 0.8;
  ctx.font        = `700 16px 'Space Grotesk', sans-serif`;
  ctx.textAlign   = 'left';
  ctx.textBaseline = 'bottom';
  ctx.fillText('#FrameInGoa', 48, H - 16);
  ctx.textAlign   = 'right';
  ctx.fillText('2:47 PM STUDIO', W - 48, H - 16);
  ctx.globalAlpha = 1;

  // Bottom yellow stripe
  ctx.fillStyle   = C.yellow;
  ctx.globalAlpha = 0.45;
  ctx.fillRect(0, H - 7, W, 7);
  ctx.globalAlpha = 1;
}
