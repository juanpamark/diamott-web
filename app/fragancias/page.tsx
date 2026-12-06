import type { Metadata } from "next";
import CategoryCatalogView from "@/components/category/CategoryCatalogView";

export const metadata: Metadata = {
  title: "Fragancias",
  description:
    "Splash corporales, aromas frescos, dulces y fragancias cautivadoras en Di'amott con envíos a toda Colombia.",
  alternates: { canonical: "/fragancias/" },
};

export default function FraganciasPage() {
  return (
    <CategoryCatalogView
      title="Fragancias"
      subtitle="Splash corporales, aromas frescos, dulces y notas cautivadoras para acompañarte en cada momento de tu día."
      heroImageUrl="https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?q=80&w=1600&auto=format&fit=crop"
      pageKey="Fragancias"
    />
  );
}
