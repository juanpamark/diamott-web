import { BRAND } from "@/lib/constants";

/**
 * Devuelve únicamente dígitos del número oficial de WhatsApp configurado.
 */
export function getWhatsAppPhoneDigits(): string {
  const digits = BRAND.whatsappNumber.replace(/\D/g, "");
  return digits || "573170593785";
}

/**
 * Construye una URL oficial de WhatsApp con mensaje prellenado opcional.
 */
export function buildWhatsAppUrl(message?: string): string {
  const phone = getWhatsAppPhoneDigits();
  if (!message) {
    return `https://wa.me/${phone}`;
  }
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

/**
 * Abre WhatsApp de forma compatible tanto en escritorio como en WebViews móviles
 * (Instagram, TikTok, Facebook), evitando bloqueadores de popups.
 */
export function openWhatsAppChat(message: string): void {
  if (typeof window === "undefined") return;

  const url = buildWhatsAppUrl(message);
  const isMobileOrWebView = /iPhone|iPad|iPod|Android|Instagram|FBAN|FBAV|TikTok/i.test(
    navigator.userAgent
  );

  if (isMobileOrWebView) {
    window.location.href = url;
    return;
  }

  const win = window.open(url, "_blank", "noopener,noreferrer");
  if (!win || win.closed || typeof win.closed === "undefined") {
    window.location.href = url;
  }
}
