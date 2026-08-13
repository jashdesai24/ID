import { C } from './colors';
import { applyPhotoEffect, drawRoundRect, smartCrop } from './helpers';
import { CardData, CustomizerOptions } from './types';

export async function renderPfpFormat(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement | null,
  _options?: Partial<CustomizerOptions>,
  cardData?: Partial<CardData>
): Promise<void> {
  const SIZE = 2000;
  canvas.width = SIZE;
  canvas.height = SIZE;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  ctx.fillStyle = C.greenDeep;
  ctx.fillRect(0, 0, SIZE, SIZE);

  const cx = SIZE / 2;
  const cy = SIZE / 2;
  const avatarR = SIZE * 0.38;

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, avatarR, 0, Math.PI * 2);
  ctx.fillStyle = C.greenDark;
  ctx.fill();

  if (img) {
    ctx.save();
    ctx.clip();

    const crop = smartCrop(
      img.naturalWidth || img.width,
      img.naturalHeight || img.height,
      avatarR * 2,
      avatarR * 2
    );
    const scale = cardData?.zoom || 1;
    const offsetX = (cardData?.offsetX || 0) * (avatarR * 2);
    const offsetY = (cardData?.offsetY || 0) * (avatarR * 2);

    const drawW = avatarR * 2 * scale;
    const drawH = avatarR * 2 * scale;
    const drawX = cx - avatarR + offsetX - (drawW - avatarR * 2) / 2;
    const drawY = cy - avatarR + offsetY - (drawH - avatarR * 2) / 2;

    ctx.drawImage(img, crop.sx, crop.sy, crop.sw, crop.sh, drawX, drawY, drawW, drawH);

    applyPhotoEffect(ctx, cx - avatarR, cy - avatarR, avatarR * 2, avatarR * 2, cardData?.photoEffect || 'normal');
    ctx.restore();
  } else {
    ctx.save();
    ctx.clip();
    const sunR = avatarR * 0.45;
    const sunCY = cy + avatarR * 0.55;
    ctx.fillStyle = C.cream;
    ctx.beginPath();
    ctx.arc(cx, sunCY, sunR, Math.PI, 0);
    ctx.fill();

    ctx.strokeStyle = C.cream;
    ctx.lineWidth = 6;
    for (let a = -Math.PI * 0.85; a <= -Math.PI * 0.15; a += Math.PI * 0.14) {
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * (sunR * 1.15), sunCY + Math.sin(a) * (sunR * 1.15));
      ctx.lineTo(cx + Math.cos(a) * (sunR * 1.6), sunCY + Math.sin(a) * (sunR * 1.6));
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.strokeStyle = C.greenDark;
  ctx.lineWidth = 45;
  ctx.beginPath();
  ctx.arc(cx, cy, avatarR + 22, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = C.yellow;
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.arc(cx, cy, avatarR + 22, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = C.greenLight;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(cx, cy, avatarR - 10, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = C.pink;
  ctx.beginPath();
  ctx.arc(cx - avatarR - 22, cy, 18, 0, Math.PI * 2);
  ctx.arc(cx + avatarR + 22, cy, 18, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.fillStyle = C.yellow;
  ctx.font = `900 68px 'Space Grotesk', sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const textTop = 'HACKER HOUSE GOA 2026';
  const angleStep = 0.08;
  const startAngle = -Math.PI / 2 - (textTop.length / 2) * angleStep;

  for (let i = 0; i < textTop.length; i++) {
    const angle = startAngle + i * angleStep;
    const char = textTop[i];
    const tx = cx + Math.cos(angle) * (avatarR + 22);
    const ty = cy + Math.sin(angle) * (avatarR + 22);

    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(angle + Math.PI / 2);
    ctx.fillText(char, 0, 0);
    ctx.restore();
  }
  ctx.restore();

  const pillW = 460;
  const pillH = 90;
  const pillX = (SIZE - pillW) / 2;
  const pillY = cy + avatarR - 45;

  ctx.save();
  ctx.fillStyle = C.greenDark;
  drawRoundRect(ctx, pillX, pillY, pillW, pillH, 45);
  ctx.fill();

  ctx.strokeStyle = C.yellow;
  ctx.lineWidth = 8;
  drawRoundRect(ctx, pillX, pillY, pillW, pillH, 45);
  ctx.stroke();

  ctx.fillStyle = C.yellow;
  ctx.font = `900 52px 'Space Grotesk', sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('#FRAMEINGOA', cx, pillY + pillH / 2);
  ctx.restore();

  ctx.restore();
}
