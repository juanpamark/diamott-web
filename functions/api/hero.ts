import Papa from "papaparse";
import {
  normalizeCleanText,
  normalizeGoogleSheetsCsvUrl,
  parseBooleanFlag,
  sanitizeHref,
  sanitizeText,
} from "../../lib/catalog-utils";
import { optimizeCloudinaryUrl, optimizeCloudinaryVideoUrl } from "../../lib/cloudinary";

interface Env {
  SHEETS_HERO_CSV_URL?: string;
}

function heroErrorResponse(message: string, status: number) {
  return new Response(
    JSON.stringify({
      heroSlides: [],
      heroConfig: null,
      error: message,
    }),
    {
      status,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
      },
    }
  );
}

export async function onRequestGet(context: { request: Request; env: Env }) {
  const sheetUrl = normalizeGoogleSheetsCsvUrl(context.env?.SHEETS_HERO_CSV_URL);

  if (!sheetUrl) {
    return heroErrorResponse(
      "Variable de entorno SHEETS_HERO_CSV_URL no configurada en Cloudflare Pages.",
      503
    );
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
      return heroErrorResponse(
        `Origen de Hero no disponible (${res.status})`,
        res.ok ? 502 : res.status
      );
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

    const heroSlides = activeRows
      .map((row) => {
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
          titulo: sanitizeText(row.titulo),
          subtitulo: sanitizeText(row.subtitulo),
          texto_boton: sanitizeText(row.texto_boton),
          enlace_boton: sanitizeHref(row.enlace_boton, "/#imperdibles"),
        };
      })
      .filter((slide) => Boolean(slide.media_url || slide.titulo));

    return new Response(
      JSON.stringify({
        heroSlides,
        heroConfig: heroSlides[0] || null,
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control":
            heroSlides.length > 0
              ? "public, max-age=60, s-maxage=60, stale-while-revalidate=120"
              : "no-store",
        },
      }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error interno al leer Hero";
    return heroErrorResponse(message, 500);
  }
}
