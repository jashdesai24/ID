// Canvas Renderer Engine for Hacker House Goa 2026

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

function getPortraitImage(): Promise<HTMLImageElement> {
  if (cachedPortraitImg) return Promise.resolve(cachedPortraitImg);
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.src = '/goa-card-portrait.jpg';
    img.onload = () => {
      cachedPortraitImg = img;
      resolve(img);
    };
    img.onerror = () => reject(new Error('Failed to load portrait template image'));
  });
}

function getLandscapeImage(): Promise<HTMLImageElement> {
  if (cachedLandscapeImg) return Promise.resolve(cachedLandscapeImg);
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.src = '/goa-card-landscape.jpg';
    img.onload = () => {
      cachedLandscapeImg = img;
      resolve(img);
    };
    img.onerror = () => reject(new Error('Failed to load landscape template image'));
  });
}

// Generates a canvas element rendered with HD graphics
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

  let templateImg: HTMLImageElement | null = null;
  try {
    templateImg = await getPortraitImage();
  } catch (err) {
    console.warn('Portrait image load fallback:', err);
  }

  if (templateImg) {
    // 1. Draw Base Template Image
    ctx.drawImage(templateImg, 0, 0, width, height);

    // 2. Arch Photo Cutout Region
    const archX = 330;
    const archY = 385;
    const archW = 540;
    const archH = 680;
    const archRadius = 270;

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

    // 3. Dynamic Team Name Overlay
    const teamY = 1260;
    ctx.fillStyle = '#f4ece1';
    roundRect(ctx, width / 2 - 370, teamY - 45, 740, 90, 20, true, false);

    ctx.fillStyle = '#0c3629';
    ctx.font = '900 48px "Outfit", "Syne", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const displayTeam = (options.teamName || 'BUILD SHIP REPEAT').toUpperCase();
    ctx.fillText(displayTeam, width / 2, teamY);

    // 4. Dynamic Participant Ribbon Overlay
    const titleY = 1390;
    ctx.fillStyle = '#a64228';
    roundRect(ctx, width / 2 - 380, titleY - 40, 760, 80, 18, true, false);

    ctx.fillStyle = '#f4ece1';
    ctx.font = '800 38px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const roleTitle = (options.builderTitle || 'PARTICIPANT').toUpperCase();
    ctx.fillText(`★ ${roleTitle} ★`, width / 2, titleY);

    // 5. Dynamic Participant Name Field
    ctx.fillStyle = '#f4ece1';
    ctx.fillRect(110, 1495, 480, 85);

    ctx.fillStyle = '#6b7280';
    ctx.font = '700 18px "Space Mono", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('PARTICIPANT NAME', 130, 1520);

    ctx.fillStyle = '#0c3629';
    ctx.font = '900 36px "Outfit", sans-serif';
    ctx.fillText((options.name || 'JASH DESAI').toUpperCase(), 130, 1565);

    // 6. Dynamic Role Field
    ctx.fillStyle = '#f4ece1';
    ctx.fillRect(600, 1495, 500, 85);

    ctx.fillStyle = '#6b7280';
    ctx.font = '700 18px "Space Mono", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('ROLE', 630, 1520);

    ctx.fillStyle = '#0c3629';
    ctx.font = '900 36px "Outfit", sans-serif';
    ctx.fillText((options.role || 'FULL STACK').toUpperCase(), 630, 1565);

    // 7. Dynamic Builder ID Field
    ctx.fillStyle = '#f4ece1';
    ctx.fillRect(140, 1610, 360, 60);

    ctx.fillStyle = '#0c3629';
    ctx.font = '800 32px "Space Mono", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText((options.builderId || 'HH-GOA-PM-7310').toUpperCase(), 140, 1640);
  } else {
    drawFallbackPassMode(ctx, width, height);
  }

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

  let templateImg: HTMLImageElement | null = null;
  try {
    templateImg = await getLandscapeImage();
  } catch (err) {
    console.warn('Landscape image load fallback:', err);
  }

  if (templateImg) {
    // 1. Draw Base Template Image
    ctx.drawImage(templateImg, 0, 0, width, height);

    // 2. Photo Slot Cutout (Vertical Rounded Rect on Left Side)
    const photoX = 380;
    const photoY = 450;
    const photoW = 350;
    const photoH = 490;
    const photoRadius = 40;

    if (options.imageElement) {
      ctx.save();
      roundRect(ctx, photoX, photoY, photoW, photoH, photoRadius, false, false);
      ctx.clip();

      ctx.fillStyle = '#121815';
      ctx.fillRect(photoX, photoY, photoW, photoH);
      drawUserPhoto(ctx, options.imageElement, photoX, photoY, photoW, photoH, options.pan, options.zoom, options.photoFilter);
      ctx.restore();
    }

    // 3. Dynamic Team Name Overlay (Right side top box)
    const teamY = 260;
    ctx.fillStyle = '#f4ece1';
    roundRect(ctx, 800, teamY - 40, 680, 80, 18, true, false);

    ctx.fillStyle = '#0c3629';
    ctx.font = '900 42px "Outfit", "Syne", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const displayTeam = (options.teamName || 'BUILD SHIP REPEAT').toUpperCase();
    ctx.fillText(displayTeam, 1140, teamY);

    // 4. Dynamic Participant Ribbon Overlay
    const titleY = 370;
    ctx.fillStyle = '#a64228';
    roundRect(ctx, 800, titleY - 35, 680, 70, 16, true, false);

    ctx.fillStyle = '#f4ece1';
    ctx.font = '800 36px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const roleTitle = (options.builderTitle || 'PARTICIPANT').toUpperCase();
    ctx.fillText(`★ ${roleTitle} ★`, 1140, titleY);

    // 5. Dynamic Participant Name Field
    ctx.fillStyle = '#f4ece1';
    ctx.fillRect(790, 460, 360, 75);

    ctx.fillStyle = '#6b7280';
    ctx.font = '700 16px "Space Mono", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('PARTICIPANT NAME', 800, 482);

    ctx.fillStyle = '#0c3629';
    ctx.font = '900 32px "Outfit", sans-serif';
    ctx.fillText((options.name || 'JASH DESAI').toUpperCase(), 800, 522);

    // 6. Dynamic Role Field
    ctx.fillStyle = '#f4ece1';
    ctx.fillRect(1170, 460, 360, 75);

    ctx.fillStyle = '#6b7280';
    ctx.font = '700 16px "Space Mono", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('ROLE', 1180, 482);

    ctx.fillStyle = '#0c3629';
    ctx.font = '900 32px "Outfit", sans-serif';
    ctx.fillText((options.role || 'FULL STACK').toUpperCase(), 1180, 522);

    // 7. Dynamic Builder ID Field
    ctx.fillStyle = '#f4ece1';
    ctx.fillRect(790, 560, 320, 60);

    ctx.fillStyle = '#0c3629';
    ctx.font = '800 28px "Space Mono", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText((options.builderId || 'HH-GOA-PM-7310').toUpperCase(), 800, 590);
  } else {
    drawFallbackPassMode(ctx, width, height);
  }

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

function drawFallbackPassMode(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.fillStyle = '#044326';
  ctx.fillRect(0, 0, width, height);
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
