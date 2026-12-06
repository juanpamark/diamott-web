"use client";

import { useState } from "react";
import { Flame, Loader2 } from "lucide-react";
import CategoryHero from "@/components/category/CategoryHero";
import FilterBar from "@/components/category/FilterBar";
import ProductCard from "@/components/product/ProductCard";
import SpecialOrder from "@/components/shared/SpecialOrder";
import { useCatalog } from "@/context/CatalogContext";
import { matchesSubcategory, normalizeCleanText } from "@/lib/catalog-utils";

interface CategoryCatalogViewProps {
  title: string;
  subtitle: string;
  heroImageUrl: string;
  pageKey: string;
  mode?: "page" | "bestSellers";
  filterOptions?: string[];
  gridClassName?: string;
  emptyCategoryLabel?: string;
  loadingText?: string;
  countSuffix?: string;
  showPopularityIcon?: boolean;
}

function matchesBestSellerCategory(productPage: string, targetCategory: string): boolean {
  const itemCat = normalizeCleanText(productPage).toLowerCase();
  const target = normalizeCleanText(targetCategory).toLowerCase();

  if (itemCat === target) return true;

  const isPersonalCareTarget =
    target === "cuidado personal" ||
    target === "cuidado-personal" ||
    target === "cuidado facial" ||
    target === "cuidado-facial" ||
    target === "skincare";

  const isPersonalCareItem =
    itemCat === "cuidado personal" ||
    itemCat === "cuidado-personal" ||
    itemCat === "cuidado facial" ||
    itemCat === "cuidado-facial" ||
    itemCat === "skincare";

  if (isPersonalCareTarget && isPersonalCareItem) return true;

  if (target === "fragancias" && itemCat.includes("fragancia")) return true;
  if (target === "capilar" && itemCat.includes("capilar")) return true;

  return false;
}

export default function CategoryCatalogView({
  title,
  subtitle,
  heroImageUrl,
  pageKey,
  mode = "page",
  filterOptions,
  gridClassName = "grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6",
  emptyCategoryLabel,
  loadingText = "Cargando colecciones...",
  countSuffix = "productos",
  showPopularityIcon = false,
}: CategoryCatalogViewProps) {
  const { getProductsByPage, bestSellerProducts, isLoading, error } = useCatalog();
  const [activeFilter, setActiveFilter] = useState("Todos");

  const baseProducts =
    mode === "bestSellers" ? bestSellerProducts : getProductsByPage(pageKey);

  const isAllSelected =
    activeFilter === "Todos" || activeFilter === "Todo";

  const filteredProducts = isAllSelected
    ? baseProducts
    : mode === "bestSellers"
      ? baseProducts.filter((item) =>
          matchesBestSellerCategory(item.pagina, activeFilter)
        )
      : baseProducts.filter((item) =>
          matchesSubcategory(item.subcategoria, activeFilter, item.pagina)
        );

  const resetLabel = emptyCategoryLabel || `Ver todos los productos de ${title}`;

  return (
    <div className="w-full">
      <CategoryHero title={title} subtitle={subtitle} imageUrl={heroImageUrl} />

      {filterOptions && filterOptions.length > 0 && (
        <FilterBar
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
          options={filterOptions}
        />
      )}

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2">
            {showPopularityIcon && <Flame className="w-4 h-4 text-[#D89BA3]" />}
            <p className="text-xs text-neutral-500 tracking-wider uppercase font-medium">
              Mostrando {filteredProducts.length} {countSuffix}
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-24 text-neutral-400">
            <Loader2 className="w-8 h-8 animate-spin text-[#D89BA3] mb-3" />
            <p className="text-xs tracking-widest uppercase font-light text-neutral-500">
              {loadingText}
            </p>
          </div>
        ) : error ? (
          <div className="text-center py-16 bg-neutral-50 rounded-xl">
            <p className="text-sm text-neutral-500">
              No se pudo conectar con el catálogo en este momento.
            </p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-16 bg-neutral-50 rounded-xl border border-neutral-100">
            <p className="text-sm text-neutral-600 font-medium">
              {filterOptions && !isAllSelected
                ? `No hay productos disponibles en la subcategoría "${activeFilter}" actualmente.`
                : "No hay productos disponibles en esta categoría actualmente."}
            </p>
            {filterOptions && !isAllSelected && (
              <button
                type="button"
                onClick={() => setActiveFilter("Todos")}
                className="mt-3 text-xs uppercase tracking-wider text-[#B8707A] font-semibold hover:underline cursor-pointer"
              >
                {resetLabel}
              </button>
            )}
          </div>
        ) : (
          <div className={gridClassName}>
            {filteredProducts.map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} />
            ))}
          </div>
        )}
      </section>

      <SpecialOrder />
    </div>
  );
}
