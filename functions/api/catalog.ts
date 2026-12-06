import Papa from "papaparse";
import {
  normalizeCleanText,
  normalizeGoogleSheetsCsvUrl,
  parseAvailability,
  parseBooleanFlag,
  sanitizeText,
} from "../../lib/catalog-utils";
import { optimizeCloudinaryUrl } from "../../lib/cloudinary";
import { formatCurrency } from "../../lib/formatters";

interface Env {
  SHEETS_CSV_URL?: string;
}

const FALLBACK_IMAGE_URL = optimizeCloudinaryUrl(
  "https://res.cloudinary.com/xdjdubsz/image/upload/v1792697255/clogodia.png"
);

export async function onRequestGet(context: { request: Request; env: Env }) {
  const sheetUrl = normalizeGoogleSheetsCsvUrl(context.env?.SHEETS_CSV_URL);

  if (!sheetUrl) {
    return new Response(
      JSON.stringify({
        error: "Variable de entorno SHEETS_CSV_URL no configurada en Cloudflare Pages.",
      }),
      {
        status: 503,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "no-store",
        },
      }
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
      return new Response(
        JSON.stringify({
          error: `Origen de catálogo no disponible (${res.status})`,
        }),
        {
          status: res.ok ? 502 : res.status,
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Cache-Control": "no-store",
          },
        }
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

    // 1. Identificar fila de configuración de la creadora si existe
    const creatorRow = results.data.find(
      (row) =>
        sanitizeText(row.id).toLowerCase() === "config_creadora" ||
        sanitizeText(row.pagina).toLowerCase() === "config"
    );
    const rawCreatorImg = sanitizeText(
      creatorRow?.imagen_principal_url || creatorRow?.imagen_url
    );
    const creatorImageUrl =
      rawCreatorImg.startsWith("http://") || rawCreatorImg.startsWith("https://")
        ? optimizeCloudinaryUrl(rawCreatorImg)
        : null;

    // 2. Filtrar y sanitizar únicamente columnas públicas
    const products = results.data
      .filter((row) => {
        if (!row.id || !row.nombre_producto) return false;
        if (
          sanitizeText(row.id).toLowerCase() === "config_creadora" ||
          sanitizeText(row.pagina).toLowerCase() === "config"
        ) {
          return false;
        }
        return parseAvailability(row.disponible);
      })
      .map((row, index) => {
        const rawPriceStr = String(row.precio ?? "0").trim();
        const withoutDecimals = rawPriceStr.replace(/[.,]\d{2}$/, "");
        const cleanDigits = withoutDecimals.replace(/[^0-9]/g, "");
        const numericPrice = parseInt(cleanDigits, 10) || 0;

        const rawRating = parseFloat(String(row.calificacion ?? "5").replace(",", "."));
        const numericRating = Math.min(5, Math.max(1, isNaN(rawRating) ? 5 : rawRating));
        const numericReviews = parseInt(String(row.numero_resenas ?? "0"), 10) || 0;

        const rawMain = sanitizeText(row.imagen_principal_url || row.imagen_url);
        const isMainValid = rawMain.startsWith("http://") || rawMain.startsWith("https://");
        const mainImageUrl = isMainValid ? optimizeCloudinaryUrl(rawMain) : FALLBACK_IMAGE_URL;

        const rawSec = sanitizeText(row.imagen_secundaria_url);
        const isSecValid = rawSec.startsWith("http://") || rawSec.startsWith("https://");
        const secondaryImageUrl = isSecValid ? optimizeCloudinaryUrl(rawSec) : undefined;

        return {
          id: sanitizeText(row.id) || `prod-${index}`,
          nombre_producto: sanitizeText(row.nombre_producto),
          pagina: sanitizeText(row.pagina),
          subcategoria: sanitizeText(row.subcategoria),
          precio: numericPrice,
          precioFormateado: formatCurrency(numericPrice),
          calificacion: numericRating,
          numero_resenas: numericReviews,
          imagen_principal_url: mainImageUrl,
          imagen_secundaria_url: secondaryImageUrl,
          imagen_url: mainImageUrl,
          descripcion_corta: sanitizeText(row.descripcion_corta),
          disponible: true,
          es_nuevo: parseBooleanFlag(row.es_nuevo),
          es_mas_vendido: parseBooleanFlag(row.es_mas_vendido),
          es_promocion_banner: parseBooleanFlag(row.es_promocion_banner),
        };
      });

    // Evitar envenenamiento de caché CDN si el CSV llegó vacío
    const cacheHeader =
      products.length > 0
        ? "public, max-age=600, s-maxage=600, stale-while-revalidate=1200"
        : "no-store";

    return new Response(JSON.stringify({ products, creatorImageUrl }), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": cacheHeader,
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error interno al procesar catálogo";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });
  }
}
