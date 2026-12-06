import type { Metadata } from "next";
import CategoryCatalogView from "@/components/category/CategoryCatalogView";
import { BEST_SELLERS_FILTERS } from "@/components/category/FilterBar";

export const metadata: Metadata = {
  title: "Más Vendidos",
  description:
    "Los favoritos de la comunidad Di'amott: maquillaje, cuidado personal, bolsos y accesorios más amados.",
  alternates: { canonical: "/mas-vendidos/" },
};

export default function MasVendidosPage() {
  return (
    <CategoryCatalogView
      title="Más Vendidos"
      subtitle="Los favoritos indiscutibles de nuestra comunidad: fórmulas probadas, acabados impecables y los productos más amados de Di'amott."
      heroImageUrl="https://images.unsplash.com/photo-1512496015851-a90fb38ba796?q=80&w=1600&auto=format&fit=crop"
      pageKey="Más vendidos"
      mode="bestSellers"
      filterOptions={BEST_SELLERS_FILTERS}
      gridClassName="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6"
      emptyCategoryLabel="Ver todos los más vendidos"
      loadingText="Cargando más vendidos..."
      countSuffix="productos más populares"
      showPopularityIcon
    />
  );
}
