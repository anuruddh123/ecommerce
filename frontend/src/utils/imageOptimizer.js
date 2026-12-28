// Optimize external image URLs (Unsplash & Cloudinary) for modern formats (AVIF/WebP) and responsive sizing

export function optimizeImageUrl(url, { width, quality = 75 } = {}) {
  if (!url || typeof url !== 'string') return url;

  try {
    if (url.includes('images.unsplash.com')) {
      const parsed = new URL(url);
      if (width) parsed.searchParams.set('w', String(width));
      parsed.searchParams.set('q', String(quality));
      parsed.searchParams.set('auto', 'format');
      parsed.searchParams.set('fit', 'crop');
      return parsed.toString();
    }

    if (url.includes('res.cloudinary.com') && url.includes('/upload/')) {
      const transforms = ['f_auto', `q_${quality === 75 ? 'auto' : quality}`];
      if (width) transforms.push(`w_${width}`, 'c_limit');
      return url.replace('/upload/', `/upload/${transforms.join(',')}/`);
    }
  } catch {
    return url;
  }

  return url;
}

export function buildImageSrcSet(url, widths = [480, 768, 1200], quality = 75) {
  if (!url || typeof url !== 'string') return undefined;
  if (!url.includes('images.unsplash.com') && !(url.includes('res.cloudinary.com') && url.includes('/upload/'))) {
    return undefined;
  }
  return widths
    .map((w) => `${optimizeImageUrl(url, { width: w, quality })} ${w}w`)
    .join(', ');
}
