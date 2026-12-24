const MAX_FILE_MB = 15;

export function formatSize(bytes) {
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// File ko bitmap banao (phone photo ki rotation bhi sahi rahe)
async function loadBitmap(file) {
  if ("createImageBitmap" in window) {
    try {
      return await createImageBitmap(file, { imageOrientation: "from-image" });
    } catch {
      // purane browser ke liye neeche fallback chalega
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}

// Image ko chhota karke JPEG Blob deta hai
export async function compressImage(file, { maxSize = 1280, quality = 0.72 } = {}) {
  if (!file.type.startsWith("image/")) {
    throw new Error("Sirf image file chuno (JPG, PNG, WebP)");
  }
  if (file.size > MAX_FILE_MB * 1024 * 1024) {
    throw new Error(`File bahut badi hai (max ${MAX_FILE_MB}MB)`);
  }

  let bitmap;
  try {
    bitmap = await loadBitmap(file);
  } catch {
    throw new Error("Ye image khul nahi paayi. JPG ya PNG try karo");
  }

  const srcW = bitmap.naturalWidth || bitmap.width;
  const srcH = bitmap.naturalHeight || bitmap.height;

  // Badi side maxSize se zyada ho to proportion mein chhota karo
  const scale = Math.min(1, maxSize / Math.max(srcW, srcH));
  const w = Math.round(srcW * scale);
  const h = Math.round(srcH * scale);

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;

  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffffff"; // PNG ka transparent hissa JPEG mein kala na ho
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close?.();

  const blob = await new Promise((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", quality)
  );
  if (!blob) throw new Error("Image compress nahi ho payi");
  return blob;
}