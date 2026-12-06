import type { Metadata } from "next";
import CategoryCatalogView from "@/components/category/CategoryCatalogView";
import { ACCESSORIES_FILTERS } from "@/components/category/FilterBar";

export const metadata: Metadata = {
  title: "Accesorios",
  description:
    "Aretes, cadenas, collares, pulseras, anillos, accesorios para el cabello y sets en Di'amott.",
  alternates: { canonical: "/accesorios/" },
};

export default function AccesoriosPage() {
  return (
    <CategoryCatalogView
      title="Accesorios"
      subtitle="Complementos y joyería contemporánea que aportan sofisticación y personalidad a cualquier atuendo."
      heroImageUrl="https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=1600&auto=format&fit=crop"
      pageKey="Accesorios"
      filterOptions={ACCESSORIES_FILTERS}
      emptyCategoryLabel="Ver todos los accesorios"
    />
  );
}
