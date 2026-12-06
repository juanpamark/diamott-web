import type { Metadata } from "next";
import CategoryCatalogView from "@/components/category/CategoryCatalogView";
import { BAGS_FILTERS } from "@/components/category/FilterBar";

export const metadata: Metadata = {
  title: "Bolsos",
  description:
    "Bolsos, morrales, billeteras, monederos y cosmetiqueras con diseños modernos y excelente calidad en Di'amott.",
  alternates: { canonical: "/bolsos/" },
};

export default function BolsosPage() {
  return (
    <CategoryCatalogView
      title="Bolsos"
      subtitle="Diseños versátiles y excelente calidad pensados para acompañar tu ritmo y destacar tu look."
      heroImageUrl="https://images.unsplash.com/photo-1584917865442-de89df76afd3?q=80&w=1600&auto=format&fit=crop"
      pageKey="Bolsos"
      filterOptions={BAGS_FILTERS}
      emptyCategoryLabel="Ver todos los bolsos"
    />
  );
}
