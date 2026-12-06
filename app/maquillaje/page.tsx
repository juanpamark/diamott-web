import type { Metadata } from "next";
import CategoryCatalogView from "@/components/category/CategoryCatalogView";
import { MAKEUP_FILTERS } from "@/components/category/FilterBar";

export const metadata: Metadata = {
  title: "Maquillaje",
  description:
    "Explora nuestra selección de maquillaje profesional en Di'amott: labiales, bases, sombras, cejas, brochas y complementos con envíos a toda Colombia.",
  alternates: { canonical: "/maquillaje/" },
};

export default function MaquillajePage() {
  return (
    <CategoryCatalogView
      title="Maquillaje"
      subtitle="Texturas sedosas, alta pigmentación y acabados profesionales para cada momento."
      heroImageUrl="https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?q=80&w=1600&auto=format&fit=crop"
      pageKey="Maquillaje"
      filterOptions={MAKEUP_FILTERS}
      emptyCategoryLabel="Ver todo el maquillaje"
    />
  );
}
