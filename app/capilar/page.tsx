import type { Metadata } from "next";
import CategoryCatalogView from "@/components/category/CategoryCatalogView";
import { HAIR_FILTERS } from "@/components/category/FilterBar";

export const metadata: Metadata = {
  title: "Capilar",
  description:
    "Tratamientos capilares, cuidado diario, nutrición y brillo para tu cabello en Di'amott.",
  alternates: { canonical: "/capilar/" },
};

export default function CapilarPage() {
  return (
    <CategoryCatalogView
      title="Capilar"
      subtitle="Nutrición profunda, suavidad sedosa y brillo radiante para devolverle la vitalidad a tu cabello."
      heroImageUrl="https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?q=80&w=1600&auto=format&fit=crop"
      pageKey="Capilar"
      filterOptions={HAIR_FILTERS}
      gridClassName="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6"
      emptyCategoryLabel="Ver todos los productos de Capilar"
    />
  );
}
