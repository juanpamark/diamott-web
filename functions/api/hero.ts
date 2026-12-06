import Papa from "papaparse";
import {
  normalizeCleanText,
  parseBooleanFlag,
  sanitizeHref,
  sanitizeText,
} from "../../lib/catalog-utils";
import { optimizeCloudinaryUrl, optimizeCloudinaryVideoUrl } from "../../lib/cloudinary";

interface Env {
  SHEETS_HERO_CSV_URL?: string;
}

const DEFAULT_HERO_CONFIG = {
  activo: true,
  tipo_fondo: "video" as const,
  media_url: optimizeCloudinaryVideoUrl(
    "https://res.cloudinary.com/xdjdubsz/video/upload/v1792198504/hero2.mp4"
  ),
  titulo: "Luce tu belleza con estilo propio",
  subtitulo: "Maquillaje, fragancias y accesorios en tendencia",
  texto_boton: "Descubre",
  enlace_boton: "/#imperdibles",
};

function fallbackHeroResponse() {
  return new Response(
    JSON.stringify({
      heroSlides: [DEFAULT_HERO_CONFIG],
      heroConfig: DEFAULT_HERO_CONFIG,
    }),
    {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
      },
    }
  );
}

export async function onRequestGet(context: { request: Request; env: Env }) {
  const sheetUrl = context.env?.SHEETS_HERO_CSV_URL?.trim();

  if (!sheetUrl) {
    return fallbackHeroResponse();
  }

  try {
    const res = await fetch(sheetUrl, {
      headers: {
        Accept: "text/csv, text/plain, */*",
      },
      signal: AbortSignal.timeout(8000),
    });

    const contentType = res.headers.get("content-type") || "";
    if (!res.ok || contentType.includes("text/html")) {
      return fallbackHeroResponse();
    }

    const csvText = await res.text();
    const results = Papa.parse<Record<string, string>>(csvText, {
      header: true,
      skipEmptyLines: "greedy",
      dynamicTyping: false,
      transformHeader: (header: string) =>
        normalizeCleanText(header).toLowerCase().replace(/\s+/g, "_"),
      transform: (val: string) => (typeof val === "string" ? val.trim() : val),
    });

    const activeRows = results.data.filter((row) => row && parseBooleanFlag(row.activo));

    const heroSlides = activeRows.map((row) => {
      const rawMedia = sanitizeText(row.media_url);
      const isValidMedia =
        (rawMedia.startsWith("http://") || rawMedia.startsWith("https://")) &&
        !rawMedia.includes("[PEGAR");

      const fondoLower = sanitizeText(row.tipo_fondo).toLowerCase();
      const isVideo =
        fondoLower === "video" ||
        rawMedia.endsWith(".mp4") ||
        rawMedia.endsWith(".webm") ||
        rawMedia.includes("/video/");

      const optimizedMedia = isValidMedia
        ? isVideo
          ? optimizeCloudinaryVideoUrl(rawMedia)
          : optimizeCloudinaryUrl(rawMedia)
        : "";

      return {
        activo: true,
        tipo_fondo: (isVideo ? "video" : "imagen") as "video" | "imagen",
        media_url: optimizedMedia,
        titulo: sanitizeText(row.titulo) || DEFAULT_HERO_CONFIG.titulo,
        subtitulo: sanitizeText(row.subtitulo) || DEFAULT_HERO_CONFIG.subtitulo,
        texto_boton: sanitizeText(row.texto_boton) || DEFAULT_HERO_CONFIG.texto_boton,
        enlace_boton: sanitizeHref(row.enlace_boton, DEFAULT_HERO_CONFIG.enlace_boton),
      };
    });

    const primaryHero = heroSlides.length > 0 ? heroSlides[0] : DEFAULT_HERO_CONFIG;

    return new Response(
      JSON.stringify({
        heroSlides: heroSlides.length > 0 ? heroSlides : [DEFAULT_HERO_CONFIG],
        heroConfig: primaryHero,
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control":
            heroSlides.length > 0
              ? "public, max-age=600, s-maxage=600, stale-while-revalidate=1200"
              : "no-store",
        },
      }
    );
  } catch {
    return fallbackHeroResponse();
  }
}
