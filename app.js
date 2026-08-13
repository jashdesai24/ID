/* =============================================================
   HH GOA 2026 — APP LOGIC
   Handles: upload, tabs, form, rendering, download, share
   ============================================================= */

'use strict';

/* ============================================================
   BUILDER TITLE GENERATOR
   ============================================================ */
const TITLE_ADJECTIVES = [
  'Sunset', 'Wave', 'Palm', 'Coastal', 'Solar', 'Monsoon',
  'Barefoot', 'Midnight', 'Offshore', 'Goa', 'Tropical',
  'Legendary', 'Electric', 'Infinite', 'Wild', 'Zero-Latency',
  'Terminal', 'Open-Source', 'Deep-Sea', 'Neon', 'Atomic',
  'Unstoppable', 'Chief Vibe', 'Full-Stack', 'Serverless',
];

const TITLE_NOUNS = [
  'Hacker', 'Builder', 'Shipper', 'Deployer', 'Debugger',
  'Architect', 'Wizard', 'Founder', 'Engineer', 'Maker',
  'Coder', 'Disruptor', 'Pioneer', 'Operator', 'Tinkerer',
  'Officer', 'Overlord', 'Researcher', 'Visionary',
];

function generateBuilderTitle() {
  const adj  = TITLE_ADJECTIVES[Math.floor(Math.random() * TITLE_ADJECTIVES.length)];
  const noun = TITLE_NOUNS[Math.floor(Math.random() * TITLE_NOUNS.length)];
  return `${adj} ${noun}`;
}

/* ============================================================
   STATE
   ============================================================ */
let currentFormat   = 'pfp';
let userImage       = null;
let currentTitle    = generateBuilderTitle();
let isRendering     = false;
let toastTimerId    = null;
let renderDebounce  = null;

/* ============================================================
   DOM REFS
   ============================================================ */
const $ = id => document.getElementById(id);

const uploadZone    = $('uploadZone');
const fileInput     = $('fileInput');
const mainCanvas    = $('mainCanvas');
const canvasPlaceholder = $('canvasPlaceholder');
const previewActions = $('previewActions');
const cardFields    = $('cardFields');
const nameInput     = $('nameInput');
const roleSelect    = $('roleSelect');
const handleInput   = $('handleInput');
const generateBtn   = $('generateBtn');
const downloadBtn   = $('downloadBtn');
const shareBtn      = $('shareBtn');
const toast         = $('toast');
const titleDisplay  = $('titleDisplay');
const refreshTitleBtn = $('refreshTitleBtn');
const tabPfp        = $('tabPfp');
const tabCard       = $('tabCard');
const tabDesc       = $('tabDesc');

/* ============================================================
   TABS
   ============================================================ */
const TAB_DESCRIPTIONS = {
  pfp:  'Turn your photo into a shareable HH Goa 2026 profile picture',
  card: 'Build your Hacker House Goa 2026 builder ID card',
};

function switchTab(format) {
  currentFormat = format;

  // Update tab buttons
  tabPfp.classList.toggle('active', format === 'pfp');
  tabPfp.setAttribute('aria-selected', format === 'pfp');
  tabCard.classList.toggle('active', format === 'card');
  tabCard.setAttribute('aria-selected', format === 'card');

  // Update description
  tabDesc.textContent = TAB_DESCRIPTIONS[format];

  // Show/hide card-specific fields
  if (format === 'pfp') {
    cardFields.classList.remove('visible');
    generateBtn.style.display = 'none';
    cardFields.style.display  = 'none';
  } else {
    cardFields.style.display  = 'flex';
    // Small delay to trigger CSS animation
    requestAnimationFrame(() => cardFields.classList.add('visible'));
    generateBtn.style.display = 'block';
    generateBtn.classList.add('visible');
  }

  // Re-render if photo already uploaded, otherwise show dimmed preview
  if (userImage) {
    if (format === 'pfp') {
      render();
    }
    // Card: user clicks Generate
  } else {
    // Render a dim preview so users can see the card format before uploading
    mainCanvas.style.opacity = '0.55';
    if (format === 'pfp') {
      renderFormatA(mainCanvas, null).then(() => mainCanvas.classList.add('visible'));
    } else {
      const previewData = {
        name: 'Your Name',
        role: nameInput?.value || 'Builder',
        handle: '',
        title: currentTitle
      };
      renderFormatB(mainCanvas, null, previewData).then(() => mainCanvas.classList.add('visible'));
    }
  }
}


tabPfp.addEventListener('click',  () => switchTab('pfp'));
tabCard.addEventListener('click', () => switchTab('card'));

/* ============================================================
   UPLOAD HANDLING
   ============================================================ */

// Click to open file picker
uploadZone.addEventListener('click', (e) => {
  // Don't trigger if clicking the hidden input directly
  if (e.target === fileInput) return;
  fileInput.click();
});

// Keyboard accessibility
uploadZone.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    fileInput.click();
  }
});

// Drag & Drop
uploadZone.addEventListener('dragover',  (e) => { e.preventDefault(); uploadZone.classList.add('drag-over'); });
uploadZone.addEventListener('dragleave', ()  => uploadZone.classList.remove('drag-over'));
uploadZone.addEventListener('drop', (e) => {
  e.preventDefault();
  uploadZone.classList.remove('drag-over');
  const file = e.dataTransfer.files[0];
  if (file) processFile(file);
});

// File input change
fileInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (file) processFile(file);
  // Reset input so same file can be re-selected
  fileInput.value = '';
});

async function processFile(file) {
  if (!file) return;

  // Validate size (25 MB max)
  if (file.size > 25 * 1024 * 1024) {
    showToast('File too large. Please use a photo under 25MB.', 'error');
    return;
  }

  uploadZone.classList.add('loading');
  showToast('Loading your photo…', 'info');

  try {
    let blob = file;

    // HEIC → PNG conversion
    const lname = file.name.toLowerCase();
    const isHeic = lname.endsWith('.heic') || lname.endsWith('.heif')
      || file.type === 'image/heic' || file.type === 'image/heif';

    if (isHeic) {
      showToast('Converting iPhone photo…', 'info');
      const result = await heic2any({ blob: file, toType: 'image/png', quality: 0.95 });
      blob = Array.isArray(result) ? result[0] : result;
    }

    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      userImage = img;
      uploadZone.classList.remove('loading');
      showUploadThumbnail(url);

      if (currentFormat === 'pfp') {
        render();
      } else {
        showToast('Photo ready! Fill in your details below.', 'success');
      }
    };
    img.onerror = () => {
      uploadZone.classList.remove('loading');
      showToast('Could not load image. Try a JPG or PNG file.', 'error');
    };
    img.src = url;

  } catch (err) {
    uploadZone.classList.remove('loading');
    console.error('Upload error:', err);
    showToast('Error loading photo. Try JPG or PNG.', 'error');
  }
}

function showUploadThumbnail(url) {
  // Remove old thumb
  uploadZone.querySelector('.upload-thumb')?.remove();
  uploadZone.querySelector('.upload-change-hint')?.remove();

  // Hide default content
  const content = uploadZone.querySelector('.upload-content');
  if (content) content.style.display = 'none';

  // Add thumbnail
  const thumb = document.createElement('img');
  thumb.src = url;
  thumb.className = 'upload-thumb';
  thumb.alt = 'Uploaded photo preview';
  uploadZone.appendChild(thumb);

  // "Change photo" hint
  const hint = document.createElement('div');
  hint.className = 'upload-change-hint';
  hint.textContent = '↑ Tap to change photo';
  uploadZone.appendChild(hint);
}

/* ============================================================
   RENDER
   ============================================================ */
async function render() {
  if (!userImage || isRendering) return;
  isRendering = true;
  mainCanvas.classList.remove('visible');

  try {
    if (currentFormat === 'pfp') {
      await renderFormatA(mainCanvas, userImage);
    } else {
      const name   = nameInput.value.trim();
      const role   = roleSelect.value;
      const handle = handleInput.value.trim();
      await renderFormatB(mainCanvas, userImage, { name, role, handle, title: currentTitle });
    }

    // Show canvas at full opacity
    mainCanvas.classList.add('visible');
    mainCanvas.style.opacity = '1';
    canvasPlaceholder.classList.add('hidden');
    previewActions.classList.add('visible');

  } catch (err) {
    console.error('Render error:', err);
    showToast('Rendering failed. Please try again.', 'error');
  }

  isRendering = false;
}

/* Live re-render (debounced) when form fields change */
function debouncedRender() {
  clearTimeout(renderDebounce);
  renderDebounce = setTimeout(() => {
    if (userImage && currentFormat === 'card') render();
  }, 420);
}

nameInput?.addEventListener('input',   debouncedRender);
handleInput?.addEventListener('input', debouncedRender);
roleSelect?.addEventListener('change', () => { if (userImage && currentFormat === 'card') render(); });

/* ============================================================
   GENERATE BUTTON (Format B)
   ============================================================ */
generateBtn.addEventListener('click', async () => {
  if (!userImage) {
    uploadZone.classList.add('shake');
    setTimeout(() => uploadZone.classList.remove('shake'), 500);
    showToast('Upload a photo first! 📸', 'warning');
    return;
  }
  if (!nameInput.value.trim()) {
    nameInput.focus();
    showToast('Enter your name to generate the card.', 'warning');
    return;
  }

  generateBtn.disabled = true;
  generateBtn.textContent = '⏳ GENERATING…';
  await render();
  generateBtn.disabled = false;
  generateBtn.textContent = '⚡ GENERATE MY CARD';

  showConfetti();
  showToast('Your ID card is ready! 🌴', 'success');
});

/* ============================================================
   BUILDER TITLE REFRESH
   ============================================================ */
if (refreshTitleBtn) {
  // Set initial title display
  titleDisplay.textContent = `"${currentTitle}"`;

  refreshTitleBtn.addEventListener('click', () => {
    currentTitle = generateBuilderTitle();
    titleDisplay.textContent = `"${currentTitle}"`;
    if (userImage && currentFormat === 'card') render();
    showToast(`New title: ${currentTitle} 🎲`, 'info');
  });
}

/* ============================================================
   DOWNLOAD
   ============================================================ */
downloadBtn.addEventListener('click', () => {
  if (!userImage) return;

  mainCanvas.toBlob((blob) => {
    if (!blob) {
      showToast('Could not export image. Try again.', 'error');
      return;
    }
    const url  = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const fmt  = currentFormat === 'pfp' ? 'PFP-Frame' : 'ID-Card';
    link.href     = url;
    link.download = `HHGoa2026-${fmt}.png`;
    link.click();
    URL.revokeObjectURL(url);

    // Button feedback
    downloadBtn.textContent = '✓ DOWNLOADED!';
    downloadBtn.classList.add('success');
    setTimeout(() => {
      downloadBtn.textContent = '↓ DOWNLOAD PNG';
      downloadBtn.classList.remove('success');
    }, 2200);

    showToast('Image saved to your device! 🎉', 'success');
  }, 'image/png');
});

/* ============================================================
   SHARE TO X
   Strategy:
   - Mobile: Web Share API (file attached → native share sheet → X)
   - Desktop: auto-download PNG → open twitter intent URL
   ============================================================ */
shareBtn.addEventListener('click', async () => {
  if (!userImage) return;

  const role = roleSelect?.value || 'Builder';
  const caption = currentFormat === 'pfp'
    ? `Just got my Hacker House Goa 2026 frame! Joining 500 builders in Goa this October 🌴 #FrameInGoa #HackerHouseGoa`
    : `I'm shipping as a ${role} at Hacker House Goa 2026! 🌴\n28-31 Oct · Goa, India\n#FrameInGoa #HackerHouseGoa`;

  const tweetUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(caption)}`;

  mainCanvas.toBlob(async (blob) => {
    if (!blob) {
      showToast('Could not export image.', 'error');
      return;
    }
    const file = new File([blob], 'HHGoa2026.png', { type: 'image/png' });

    // --- Mobile: Web Share API with file ---
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], text: caption });
        showToast('Shared! 🌴', 'success');
        return;
      } catch (err) {
        // User cancelled → don't show error
        if (err.name === 'AbortError') return;
        // Otherwise fall through to desktop flow
      }
    }

    // --- Desktop fallback ---
    // Step 1: Download the image
    const imgUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href     = imgUrl;
    link.download = 'HHGoa2026.png';
    link.click();
    URL.revokeObjectURL(imgUrl);

    // Step 2: Show instruction toast
    showToast('Image downloaded! Opening X to tweet it… 🐦', 'info');

    // Step 3: Open tweet composer after brief delay
    setTimeout(() => {
      window.open(tweetUrl, '_blank', 'noopener,noreferrer');
    }, 1200);

  }, 'image/png');
});

/* ============================================================
   TOAST
   ============================================================ */
function showToast(message, type = 'info') {
  clearTimeout(toastTimerId);
  toast.textContent = message;
  toast.className   = `toast toast-${type} visible`;
  toastTimerId = setTimeout(() => {
    toast.classList.remove('visible');
  }, 3600);
}

/* ============================================================
   CONFETTI (yellow + green + pink burst)
   ============================================================ */
function showConfetti() {
  if (typeof confetti !== 'function') return;
  confetti({
    particleCount: 90,
    spread:        72,
    origin:        { y: 0.55 },
    colors:        ['#F5C500', '#E8186D', '#0B5C2E', '#FFFFFF', '#FFE066'],
    ticks:         180,
  });
}

/* ============================================================
   INIT — Render the actual PFP frame on load (no photo)
   so users see a real preview instantly
   ============================================================ */
(async function init() {
  // Set initial tab
  switchTab('pfp');

  // Set initial title display
  if (titleDisplay) titleDisplay.textContent = `"${currentTitle}"`;

  try {
    // Render real Format A (no user photo) so the circular frame
    // is immediately visible — users see the actual product
    await renderFormatA(mainCanvas, null);
    mainCanvas.classList.add('visible');
    mainCanvas.style.opacity = '0.55';
    // The placeholder sits behind (z-index: 1) and shows "Upload a photo"
    // Once user uploads, we re-render at full opacity and hide placeholder
  } catch (e) {
    console.warn('Init render failed:', e);
  }
})();

