const MAX_RAW_FILE_BYTES = 15 * 1024 * 1024; // 15 MB
const IMAGE_EXT_REGEX = /\.(png|jpe?g|webp|gif|bmp|heic|heif)$/i;

/**
 * Resize and compress a user-selected image File into a lightweight raster Data URL
 * suitable for IndexedDB storage and JSON backups.
 */
export async function compressImageFile(file, { maxSize = 600, quality = 0.82 } = {}) {
  if (!file) {
    throw new Error('Tidak ada file gambar yang dipilih.');
  }

  const hasImageMime = typeof file.type === 'string' && file.type.startsWith('image/');
  const hasImageExt = typeof file.name === 'string' && IMAGE_EXT_REGEX.test(file.name);
  if (!hasImageMime && !hasImageExt) {
    throw new Error('File yang dipilih harus berupa gambar (JPG, PNG, WEBP, atau GIF).');
  }

  if (file.type === 'image/svg+xml' || /\.svg$/i.test(file.name || '')) {
    throw new Error('Format SVG tidak didukung. Gunakan foto JPG, PNG, atau WEBP.');
  }

  if (file.size > MAX_RAW_FILE_BYTES) {
    throw new Error('Ukuran file gambar terlalu besar (maksimal 15 MB).');
  }

  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Gagal membaca file gambar. Pastikan file tidak rusak.'));
      image.src = objectUrl;
    });

    const srcWidth = img.naturalWidth || img.width;
    const srcHeight = img.naturalHeight || img.height;

    if (!srcWidth || !srcHeight) {
      throw new Error('Dimensi gambar tidak valid.');
    }

    const scale = Math.min(1, maxSize / Math.max(srcWidth, srcHeight));
    const targetWidth = Math.max(1, Math.round(srcWidth * scale));
    const targetHeight = Math.max(1, Math.round(srcHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Browser tidak mendukung pemrosesan gambar.');
    }

    // Prefer WebP for smaller size and transparency support; fallback to JPEG
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
    const webpDataUrl = canvas.toDataURL('image/webp', quality);
    if (webpDataUrl.startsWith('data:image/webp')) {
      return webpDataUrl;
    }

    // Fill white background before JPEG encoding so transparent areas don't turn black
    ctx.globalCompositeOperation = 'destination-over';
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, targetWidth, targetHeight);
    return canvas.toDataURL('image/jpeg', quality);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
