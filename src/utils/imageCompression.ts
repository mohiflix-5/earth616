const MAX_DIMENSION = 1000;
const MAX_DATA_URL_LENGTH = 650_000; // Safely below Firestore's 1 MB document limit

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string' && reader.result) {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read image data'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to decode image'));
    img.src = src;
  });
}

export async function compressImageFileToDataUrl(file: File): Promise<string> {
  const originalDataUrl = await readFileAsDataUrl(file);
  if (file.type === 'image/gif' && originalDataUrl.length <= MAX_DATA_URL_LENGTH) {
    return originalDataUrl;
  }

  const img = await loadImage(originalDataUrl);
  let width = img.naturalWidth || img.width;
  let height = img.naturalHeight || img.height;

  if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
    const scale = Math.min(MAX_DIMENSION / width, MAX_DIMENSION / height);
    width = Math.max(1, Math.round(width * scale));
    height = Math.max(1, Math.round(height * scale));
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return originalDataUrl;

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  const qualities = [0.8, 0.68, 0.56, 0.45];
  for (const quality of qualities) {
    const compressed = canvas.toDataURL('image/jpeg', quality);
    if (compressed.length <= MAX_DATA_URL_LENGTH) {
      return compressed;
    }
  }

  // Final downscale pass for very dense images
  const smallerCanvas = document.createElement('canvas');
  smallerCanvas.width = Math.max(1, Math.round(width * 0.72));
  smallerCanvas.height = Math.max(1, Math.round(height * 0.72));
  const smallCtx = smallerCanvas.getContext('2d');
  if (!smallCtx) return canvas.toDataURL('image/jpeg', 0.45);
  smallCtx.fillStyle = '#FFFFFF';
  smallCtx.fillRect(0, 0, smallerCanvas.width, smallerCanvas.height);
  smallCtx.drawImage(img, 0, 0, smallerCanvas.width, smallerCanvas.height);
  return smallerCanvas.toDataURL('image/jpeg', 0.62);
}
