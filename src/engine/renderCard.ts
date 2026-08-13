import { C } from './colors';
import {
  applyPhotoEffect,
  createArchPath,
  drawBarcode,
  drawCardBackSide,
  drawDevanagariGoaLogo,
  drawGoaArchFrame,
  drawHackerHouseTitle,
  drawHibiscusFlower,
  drawLeftBeachScenery,
  drawPostageStamp,
  drawQRPattern,
  drawRightChurchScenery,
  drawRoundRect,
  drawScanLines,
  drawTropicalSunset,
  smartCrop,
} from './helpers';
import { CardData, CustomizerOptions, RoleType } from './types';

export async function renderCardFormat(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement | null,
  options?: Partial<CustomizerOptions>,
  cardData?: Partial<CardData>
): Promise<void> {
  const WIDTH = 1400;
  const HEIGHT = 2100;
  canvas.width = WIDTH;
  canvas.height = HEIGHT;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  if (cardData?.isFlipped) {
    drawCardBackSide(ctx, WIDTH, HEIGHT, cardData);
    ctx.restore();
    return;
  }

  // Deep Green Background
  ctx.fillStyle = C.greenDark;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Card Outer Pass Margin
  const passMargin = 40;
  const passW = WIDTH - passMargin * 2;
  const passH = HEIGHT - passMargin * 2;
  const passX = passMargin;
  const passY = passMargin;
  const cornerR = 40;

  ctx.save();
  // Deep Leaf Green Card Fill
  ctx.fillStyle = C.greenDeep;
  ctx.strokeStyle = C.yellow;
  ctx.lineWidth = 14;
  drawRoundRect(ctx, passX, passY, passW, passH, cornerR);
  ctx.fill();
  ctx.stroke();

  // Inner thin gold border
  ctx.strokeStyle = C.yellow;
  ctx.lineWidth = 3;
  drawRoundRect(ctx, passX + 16, passY + 16, passW - 32, passH - 32, cornerR - 10);
  ctx.stroke();

  ctx.clip();

  // Optional scanlines
  if (options?.showScanlines !== false) {
    drawScanLines(ctx, passX, passY, passW, passH, 0.04);
  }

  // 1. Top Lanyard Cutout Slot (Capsule Notch)
  const lanyardW = 140;
  const lanyardH = 26;
  const lanyardX = (WIDTH - lanyardW) / 2;
  const lanyardY = passY + 22;
  ctx.fillStyle = C.cream;
  ctx.strokeStyle = C.black;
  ctx.lineWidth = 4;
  drawRoundRect(ctx, lanyardX, lanyardY, lanyardW, lanyardH, 13);
  ctx.fill();
  ctx.stroke();

  // 2. Top Center Sun Symbol & Title Row
  // Sun graphic
  ctx.fillStyle = C.yellow;
  ctx.beginPath();
  ctx.arc(WIDTH / 2, passY + 75, 20, Math.PI, 0);
  ctx.fill();
  ctx.strokeStyle = C.yellow;
  ctx.lineWidth = 3;
  for (let a = -Math.PI * 0.85; a <= -Math.PI * 0.15; a += Math.PI * 0.18) {
    ctx.beginPath();
    ctx.moveTo(WIDTH / 2 + Math.cos(a) * 25, passY + 75 + Math.sin(a) * 25);
    ctx.lineTo(WIDTH / 2 + Math.cos(a) * 35, passY + 75 + Math.sin(a) * 35);
    ctx.stroke();
  }

  // Header Title Row: "HACKER [Devanagari: Goa] HOUSE"
  drawHackerHouseTitle(ctx, WIDTH / 2, passY + 140, 84);
  drawDevanagariGoaLogo(ctx, WIDTH / 2, passY + 140, 68);

  // Decorative stars flanking title
  ctx.fillStyle = C.yellow;
  ctx.font = `32px sans-serif`;
  ctx.fillText('★', passX + 60, passY + 140);
  ctx.fillText('★', passX + passW - 60, passY + 140);

  // Top Right Vintage Postage Stamp
  drawPostageStamp(ctx, passX + passW - 170, passY + 45, 120, 135);

  // Subheader Text
  ctx.fillStyle = C.cream;
  ctx.font = `700 28px 'Space Grotesk', sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('GOA, INDIA  •  28–31 OCT 2026', WIDTH / 2, passY + 205);

  ctx.fillStyle = C.yellow;
  ctx.font = `800 24px 'Space Grotesk', sans-serif`;
  ctx.fillText('LESS NOISE. MORE SIGNAL.', WIDTH / 2, passY + 240);

  // 3. Central Goan Arch & Photo Window
  const archW = 520;
  const archH = 650;
  const archX = (WIDTH - archW) / 2;
  const archY = passY + 285;

  // Clip attendee photo INSIDE the Goan Arch Path
  ctx.save();
  createArchPath(ctx, archX, archY, archW, archH);
  ctx.clip();

  if (img) {
    const crop = smartCrop(
      img.naturalWidth || img.width,
      img.naturalHeight || img.height,
      archW,
      archH
    );
    const scale = cardData?.zoom || 1;
    const offsetX = (cardData?.offsetX || 0) * archW;
    const offsetY = (cardData?.offsetY || 0) * archH;

    const drawW = archW * scale;
    const drawH = archH * scale;
    const drawX = archX + offsetX - (drawW - archW) / 2;
    const drawY = archY + offsetY - (drawH - archH) / 2;

    ctx.drawImage(img, crop.sx, crop.sy, crop.sw, crop.sh, drawX, drawY, drawW, drawH);

    applyPhotoEffect(ctx, archX, archY, archW, archH, cardData?.photoEffect || 'normal');
  } else {
    // Default Beach Sunset Background inside arch window
    ctx.fillStyle = C.cream;
    ctx.fillRect(archX, archY, archW, archH);

    // Default Sun over Ocean illustration inside arch
    ctx.fillStyle = C.yellow;
    ctx.beginPath();
    ctx.arc(WIDTH / 2, archY + archH * 0.7, 160, Math.PI, 0);
    ctx.fill();

    ctx.fillStyle = C.ocean;
    ctx.fillRect(archX, archY + archH * 0.7, archW, archH * 0.3);
  }
  ctx.restore();

  // Draw Goan Arch Frame (Twisted Pillars & Shell Cap)
  drawGoaArchFrame(ctx, archX, archY, archW, archH);

  // Draw Side Scenery Symmetrically
  drawLeftBeachScenery(ctx, archX, archY, archH);
  drawRightChurchScenery(ctx, archX + archW, archY, archH);

  // 4. Name Box & Flanking Circular Stamps
  const nameBoxW = 660;
  const nameBoxH = 115;
  const nameBoxX = (WIDTH - nameBoxW) / 2;
  const nameBoxY = archY + archH + 35;

  ctx.fillStyle = C.cream;
  drawRoundRect(ctx, nameBoxX, nameBoxY, nameBoxW, nameBoxH, 25);
  ctx.fill();

  ctx.strokeStyle = C.black;
  ctx.lineWidth = 5;
  drawRoundRect(ctx, nameBoxX, nameBoxY, nameBoxW, nameBoxH, 25);
  ctx.stroke();

  // Inner gold border on name box
  ctx.strokeStyle = C.yellowDark;
  ctx.lineWidth = 2.5;
  drawRoundRect(ctx, nameBoxX + 6, nameBoxY + 6, nameBoxW - 12, nameBoxH - 12, 20);
  ctx.stroke();

  const name = cardData?.name || 'GE';
  ctx.fillStyle = C.greenDark;
  ctx.font = `900 68px 'Space Grotesk', sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(name.toUpperCase(), WIDTH / 2, nameBoxY + nameBoxH / 2);

  // Flanking Circle Stamps
  drawStampCircle(ctx, nameBoxX - 45, nameBoxY + nameBoxH / 2, 42, 'CHECK', 'HYPE', C.pink);
  drawStampCircle(ctx, nameBoxX + nameBoxW + 45, nameBoxY + nameBoxH / 2, 42, 'APPLY', 'ENERGY', C.yellow);

  // 5. Role / Badge Pill Banner
  const roleName = cardData?.teamName || cardData?.role || 'SOLO BUILDER';
  const pillW = 460;
  const pillH = 64;
  const pillX = (WIDTH - pillW) / 2;
  const pillY = nameBoxY + nameBoxH + 20;

  ctx.fillStyle = C.pink;
  drawRoundRect(ctx, pillX, pillY, pillW, pillH, 32);
  ctx.fill();

  ctx.strokeStyle = C.yellow;
  ctx.lineWidth = 4;
  drawRoundRect(ctx, pillX, pillY, pillW, pillH, 32);
  ctx.stroke();

  ctx.fillStyle = C.yellow;
  ctx.font = `900 32px 'Space Grotesk', sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`★  ${roleName.toUpperCase()}  ★`, WIDTH / 2, pillY + pillH / 2);

  // 6. Structured Info Box Grid
  const gridW = 1040;
  const gridH = 340;
  const gridX = (WIDTH - gridW) / 2;
  const gridY = pillY + pillH + 25;

  ctx.fillStyle = C.cream;
  drawRoundRect(ctx, gridX, gridY, gridW, gridH, 28);
  ctx.fill();

  ctx.strokeStyle = C.black;
  ctx.lineWidth = 5;
  drawRoundRect(ctx, gridX, gridY, gridW, gridH, 28);
  ctx.stroke();

  // Top Section: STACK / ROLE  |  BUILDER ID
  const role: RoleType = cardData?.role || 'Product';
  const builderId = cardData?.builderId || 'HH-GOA-PM-7310';

  const col1X = gridX + gridW * 0.28;
  const col2X = gridX + gridW * 0.72;
  const row1Y = gridY + 42;

  // Headers with dotted line
  ctx.fillStyle = C.greenDark;
  ctx.font = `700 22px 'Space Grotesk', sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('STACK / ROLE', col1X, row1Y);
  ctx.fillText('BUILDER ID', col2X, row1Y);

  // Dotted lines under headers
  ctx.strokeStyle = C.greenDark;
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 6]);

  ctx.beginPath();
  ctx.moveTo(col1X - 120, row1Y + 12);
  ctx.lineTo(col1X + 120, row1Y + 12);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(col2X - 120, row1Y + 12);
  ctx.lineTo(col2X + 120, row1Y + 12);
  ctx.stroke();

  ctx.setLineDash([]); // Reset dash

  // Header Values
  ctx.fillStyle = C.greenDeep;
  ctx.font = `900 38px 'Space Grotesk', sans-serif`;
  ctx.fillText(role.toUpperCase(), col1X, row1Y + 52);
  ctx.fillText(builderId, col2X, row1Y + 52);

  // Vertical Separator Line between columns
  ctx.strokeStyle = C.greenDark;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(gridX + gridW / 2, gridY + 20);
  ctx.lineTo(gridX + gridW / 2, gridY + 120);
  ctx.stroke();

  // Horizontal Separator Line
  ctx.beginPath();
  ctx.moveTo(gridX + 40, gridY + 130);
  ctx.lineTo(gridX + gridW - 40, gridY + 130);
  ctx.stroke();

  // Center Ornament Knot on divider line
  ctx.fillStyle = C.greenDeep;
  ctx.beginPath();
  ctx.arc(gridX + gridW / 2, gridY + 130, 8, 0, Math.PI * 2);
  ctx.fill();

  // Lower Row inside Info Box: QR Code (Left), Sunset (Center), Barcode (Right)
  // Left: QR Code Box
  const qrBoxW = 140;
  const qrBoxH = 140;
  const qrBoxX = gridX + 40;
  const qrBoxY = gridY + 160;

  ctx.fillStyle = C.white;
  ctx.strokeStyle = C.black;
  ctx.lineWidth = 3;
  drawRoundRect(ctx, qrBoxX, qrBoxY, qrBoxW, qrBoxH, 14);
  ctx.fill();
  ctx.stroke();
  drawQRPattern(ctx, qrBoxX + 10, qrBoxY + 10, qrBoxW - 20, qrBoxH - 20);

  // Center: Tropical Sunset
  drawTropicalSunset(ctx, gridX + gridW / 2, gridY + 180, 50);

  // Right: Barcode Box
  const barcodeW = 340;
  const barcodeH = 55;
  const barcodeX = gridX + gridW - barcodeW - 40;
  const barcodeY = gridY + 175;

  ctx.fillStyle = C.greenDark;
  ctx.font = `700 18px 'Space Grotesk', sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('★ BUILDER PASS ★', barcodeX + barcodeW / 2, barcodeY - 10);

  drawBarcode(ctx, barcodeX, barcodeY, barcodeW, barcodeH, C.black);

  ctx.fillText('★ HH-GOA-2026 ★', barcodeX + barcodeW / 2, barcodeY + barcodeH + 22);

  // 7. Footer Banner & Corner Hibiscus Flowers
  const footW = 1080;
  const footH = 55;
  const footX = (WIDTH - footW) / 2;
  const footY = passY + passH - 85;

  ctx.fillStyle = C.pink;
  drawRoundRect(ctx, footX, footY, footW, footH, 28);
  ctx.fill();

  ctx.strokeStyle = C.yellow;
  ctx.lineWidth = 4;
  drawRoundRect(ctx, footX, footY, footW, footH, 28);
  ctx.stroke();

  ctx.fillStyle = C.yellow;
  ctx.font = `900 26px 'Space Grotesk', sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('+ HHGOA.COM +   #FRAMEINGOA   28–31 OCT 2026', WIDTH / 2, footY + footH / 2);

  // Corner Hibiscus Flowers
  drawHibiscusFlower(ctx, passX + 65, passY + passH - 55, 36);
  drawHibiscusFlower(ctx, passX + passW - 65, passY + passH - 55, 36);

  ctx.restore();
}

function drawStampCircle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  t1: string,
  t2: string,
  bgColor: string
) {
  ctx.save();
  ctx.fillStyle = bgColor;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = C.black;
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.strokeStyle = C.black;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 5, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = bgColor === C.yellow ? C.black : C.white;
  ctx.font = `900 13px 'Space Grotesk', sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(t1, cx, cy - 7);
  ctx.fillText(t2, cx, cy + 8);
  ctx.restore();
}
