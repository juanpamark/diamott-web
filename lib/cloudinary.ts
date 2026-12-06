/**
 * Inyecta parámetros de transformación automática f_auto,q_auto a URLs de Cloudinary
 * para servir formatos de próxima generación (AVIF/WebP) y compresión perceptiva.
 * Reduce el peso de las imágenes entre un 60% y 85% sin pérdida visible de calidad.
 */
export function optimizeCloudinaryUrl(url: string | undefined | null): string {
  if (!url || typeof url !== "string") return "";

  const trimmed = url.trim();
  if (!trimmed) return "";

  // Si no es Cloudinary o no es una imagen subida, retornar la URL limpia original
  if (!trimmed.includes("res.cloudinary.com") || !trimmed.includes("/image/upload/")) {
    return trimmed;
  }

  // Si ya tiene f_auto o q_auto, no duplicar las transformaciones
  if (trimmed.includes("f_auto") || trimmed.includes("q_auto")) {
    return trimmed;
  }

  // Insertar /f_auto,q_auto/ justo después de /image/upload/
  return trimmed.replace("/image/upload/", "/image/upload/f_auto,q_auto/");
}

/**
 * Optimiza videos alojados en Cloudinary manteniendo compatibilidad universal MP4
 * (especialmente iOS/Safari con <source type="video/mp4" />) y compresión adaptativa q_auto.
 */
export function optimizeCloudinaryVideoUrl(url: string | undefined | null): string {
  if (!url || typeof url !== "string") return "";

  const trimmed = url.trim();
  if (!trimmed) return "";

  if (!trimmed.includes("res.cloudinary.com") || !trimmed.includes("/video/upload/")) {
    return trimmed;
  }

  if (trimmed.includes("q_auto")) {
    return trimmed;
  }

  return trimmed.replace("/video/upload/", "/video/upload/f_mp4,q_auto/");
}
