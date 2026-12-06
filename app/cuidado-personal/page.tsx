import type { Metadata } from "next";
import CategoryCatalogView from "@/components/category/CategoryCatalogView";
import { PERSONAL_CARE_FILTERS } from "@/components/category/FilterBar";

export const metadata: Metadata = {
  title: "Cuidado Personal",
  description:
    "Fórmulas hidratantes, cuidado facial, corporal, capilar y fragancias en Di'amott. Cuida tu piel todos los días con envíos a toda Colombia.",
  alternates: { canonical: "/cuidado-personal/" },
};

export default function CuidadoPersonalPage() {
  return (
    <CategoryCatalogView
      title="Cuidado Personal"
      subtitle="Fórmulas hidratantes, exfoliación y nutrición profunda para consentir tu piel todos los días con resultados visibles."
      heroImageUrl="https://images.unsplash.com/photo-1556228720-195a672e8a03?q=80&w=1600&auto=format&fit=crop"
      pageKey="Cuidado personal"
      filterOptions={PERSONAL_CARE_FILTERS}
      gridClassName="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6"
      emptyCategoryLabel="Ver todos los productos de Cuidado personal"
    />
  );
}
