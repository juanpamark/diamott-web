"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronLeft, ChevronRight, ChevronDown } from "lucide-react";
import { BRAND } from "@/lib/constants";
import { useCatalog } from "@/context/CatalogContext";
import { sanitizeHref } from "@/lib/catalog-utils";
import { optimizeCloudinaryUrl, optimizeCloudinaryVideoUrl } from "@/lib/cloudinary";

export default function HeroVideo() {
  const { heroSlides, isHeroLoading } = useCatalog();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [failedImages, setFailedImages] = useState<{ [src: string]: boolean }>({});
  const touchStartXRef = useRef<number | null>(null);

  // Mostrar exclusivamente los slides activos provenientes del Excel
  const slides = heroSlides;
  const hasMultipleSlides = slides.length > 1;

  // Rotación automática cada 6 segundos si hay 2 o más slides activas (tiempo ideal para apreciar la imagen)
  useEffect(() => {
    if (!hasMultipleSlides || isPaused) return;

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, 6000);

    return () => clearInterval(timer);
  }, [hasMultipleSlides, slides.length, isPaused]);

  const activeIndex = currentIndex < slides.length ? currentIndex : 0;

  const handlePrev = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setCurrentIndex((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  const handleNext = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
    setIsPaused(true);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const diff = touchStartXRef.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) {
        handleNext();
      } else {
        handlePrev();
      }
    }
    touchStartXRef.current = null;
    setIsPaused(false);
  };

  // 1. Estado de carga inicial limpio (sin video provisional para evitar parpadeos)
  if (isHeroLoading) {
    return (
      <section className="relative w-full h-[85vh] sm:h-[90vh] flex items-center justify-center bg-[#FAF8F5]">
        <div className="flex flex-col items-center justify-center space-y-3">
          <div className="w-8 h-8 border-2 border-[#D89BA3] border-t-transparent rounded-full animate-spin" />
          <span className="text-[11px] font-medium tracking-[0.25em] uppercase text-neutral-400">
            {BRAND.name}
          </span>
        </div>
      </section>
    );
  }

  // 2. Si en el Excel no hay ningún Hero activo seleccionado, conservar solo el H1 SEO sin mostrar un Hero predefinido
  if (slides.length === 0) {
    return (
      <h1 className="sr-only">
        Di&apos;amott | Eleva tu estilo. Maquillaje, Fragancias y Accesorios. Jeniffer Motato
      </h1>
    );
  }

  return (
    <section
      className="relative w-full h-[85vh] sm:h-[90vh] overflow-hidden bg-[#1C1A1C] text-white"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* ============================================================ */}
      {/* SEO H1 (Oculto visualmente con sr-only para motores de búsqueda) */}
      {/* ============================================================ */}
      <h1 className="sr-only">
        Di&apos;amott | Eleva tu estilo. Maquillaje, Fragancias y Accesorios. Jeniffer Motato
      </h1>

      {/* ============================================================ */}
      {/* Pista Deslizante Horizontal (Opción 2 - Slide Cinemático)    */}
      {/* ============================================================ */}
      <div
        className="flex w-full h-full transition-transform duration-700 ease-out"
        style={{ transform: `translateX(-${activeIndex * 100}%)` }}
      >
        {slides.map((slide, idx) => {
          const isVideo = slide.tipo_fondo === "video";
          const mediaSource = slide.media_url
            ? isVideo
              ? optimizeCloudinaryVideoUrl(slide.media_url)
              : optimizeCloudinaryUrl(slide.media_url)
            : "";
          const isImageBroken = Boolean(mediaSource && failedImages[mediaSource]);
          const buttonText = slide.texto_boton;
          const buttonHref = sanitizeHref(slide.enlace_boton, "/#imperdibles");

          return (
            <div
              key={`hero-slide-${idx}-${mediaSource}`}
              className="relative w-full h-full flex-shrink-0 flex items-center justify-center overflow-hidden"
            >
              {/* Fondo Imagen o Video */}
              {mediaSource && !isImageBroken ? (
                isVideo ? (
                  <video
                    autoPlay
                    loop
                    muted
                    playsInline
                    preload="metadata"
                    className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                  >
                    <source src={mediaSource} type="video/mp4" />
                    Tu navegador no soporta el formato de video.
                  </video>
                ) : (
                  <div className="absolute inset-0 w-full h-full pointer-events-none">
                    <Image
                      src={mediaSource}
                      alt={slide.titulo || "Di'amott Hero"}
                      fill
                      priority={idx === 0}
                      sizes="100vw"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [mediaSource]: true }))
                      }
                      className="object-cover"
                    />
                  </div>
                )
              ) : (
                <div className="absolute inset-0 w-full h-full bg-[#1C1A1C]" />
              )}

              {/* Backdrop Overlay sutil (5% de opacidad) */}
              <div className="absolute inset-0 bg-black/5 pointer-events-none" />

              {/* Degradado tenue superior e inferior para legibilidad tipográfica */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/30 pointer-events-none" />

              {/* Contenido Central Editorial con Protagonismo a Título/Sub */}
              <div className="relative z-10 max-w-4xl mx-auto px-6 sm:px-8 text-center flex flex-col items-center justify-center space-y-4">
                {/* Etiqueta superior de marca */}
                <span className="inline-block text-[10px] sm:text-xs font-semibold tracking-[0.3em] uppercase text-white/90 drop-shadow-md">
                  {BRAND.name} • Beauty Studio
                </span>

                {/* Título Principal proveniente del CSV (Protagonista visual en negrita grande) */}
                {slide.titulo && (
                  <h2 className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-white leading-tight max-w-3xl drop-shadow-lg">
                    {slide.titulo}
                  </h2>
                )}

                {/* Subtítulo grande proveniente del CSV */}
                {slide.subtitulo && (
                  <p className="text-sm sm:text-base md:text-lg text-white/95 max-w-xl font-light tracking-wide leading-relaxed drop-shadow-md">
                    {slide.subtitulo}
                  </p>
                )}

                {/* Botón principal dinámico (solo si se definió texto_boton en el Excel) */}
                {buttonText && (
                  <div className="pt-4 flex items-center justify-center">
                    <Link
                      href={buttonHref}
                      className="px-8 py-3.5 sm:px-10 sm:py-4 text-xs sm:text-sm font-semibold tracking-widest uppercase bg-white text-neutral-900 rounded-sm hover:bg-neutral-100 transition-all shadow-lg active:scale-95 cursor-pointer"
                    >
                      {buttonText}
                    </Link>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Indicadores de slides si hay múltiples */}
      {hasMultipleSlides && (
        <div className="absolute bottom-16 sm:bottom-12 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
          {slides.map((_, idx) => (
            <button
              key={`slide-dot-${idx}`}
              type="button"
              onClick={() => setCurrentIndex(idx)}
              aria-label={`Ir al slide ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                activeIndex === idx ? "w-6 bg-white" : "w-1.5 bg-white/40 hover:bg-white/70"
              }`}
            />
          ))}
        </div>
      )}

      {/* ============================================================ */}
      {/* Controles de Navegación Manual Minimalistas (Chevrons)        */}
      {/* ============================================================ */}
      {hasMultipleSlides && (
        <>
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Slide anterior"
            className="absolute left-2 sm:left-6 top-1/2 -translate-y-1/2 z-20 p-2 text-white/30 hover:text-white/90 active:scale-95 transition-all duration-200 cursor-pointer focus:outline-hidden"
          >
            <ChevronLeft className="w-8 h-8 sm:w-10 sm:h-10 stroke-[1.25]" />
          </button>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Siguiente slide"
            className="absolute right-2 sm:right-6 top-1/2 -translate-y-1/2 z-20 p-2 text-white/30 hover:text-white/90 active:scale-95 transition-all duration-200 cursor-pointer focus:outline-hidden"
          >
            <ChevronRight className="w-8 h-8 sm:w-10 sm:h-10 stroke-[1.25]" />
          </button>
        </>
      )}

      {/* Indicador de scroll inferior */}
      <Link
        href={sanitizeHref(slides[activeIndex]?.enlace_boton, "/#imperdibles")}
        aria-label="Desplazarse a la siguiente sección"
        className="absolute bottom-5 left-1/2 -translate-x-1/2 z-10 text-white/70 hover:text-white transition-colors animate-bounce cursor-pointer"
      >
        <ChevronDown className="w-5 h-5 stroke-[1.5]" />
      </Link>
    </section>
  );
}
