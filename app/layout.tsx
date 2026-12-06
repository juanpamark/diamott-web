import type { Metadata } from "next";
import { Montserrat, Playfair_Display } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { CatalogProvider } from "@/context/CatalogContext";
import { CartProvider } from "@/context/CartContext";
import ProductQuickViewModal from "@/components/product/ProductQuickViewModal";
import CartDrawer from "@/components/cart/CartDrawer";
import WhatsAppFloatingButton from "@/components/shared/WhatsAppFloatingButton";
import { BRAND } from "@/lib/constants";
import { optimizeCloudinaryUrl } from "@/lib/cloudinary";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-montserrat",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-playfair",
  display: "swap",
});

const OG_IMAGE_URL = optimizeCloudinaryUrl(
  "https://res.cloudinary.com/xdjdubsz/image/upload/v1792697255/clogodia.png"
);

const STORE_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Store",
  name: BRAND.name,
  url: `https://${BRAND.domain}`,
  logo: BRAND.officialLogoUrl,
  description:
    "Cosméticos de excelente calidad, maquillaje, cuidado personal, fragancias, bolsos y accesorios de estilo en Colombia.",
  sameAs: [BRAND.instagramUrl],
  contactPoint: {
    "@type": "ContactPoint",
    telephone: BRAND.whatsappNumber,
    contactType: "customer service",
    areaServed: "CO",
    availableLanguage: "Spanish",
  },
};

export const metadata: Metadata = {
  metadataBase: new URL("https://diamott.com"),
  title: {
    default: "Di'amott | Beauty and Accessories",
    template: "%s | Di'amott",
  },
  description:
    "Cosméticos de excelente calidad, maquillaje, cuidado personal, fragancias y accesorios de estilo. Atención personalizada y envíos a todo el país.",
  keywords: [
    "Di'amott",
    "maquillaje",
    "cuidado personal",
    "fragancias",
    "bolsos",
    "accesorios",
    "Jeniffer Motato",
    "beauty and accessories",
  ],
  authors: [{ name: "Jeniffer Motato" }, { name: "Juan Pablo Hernández" }],
  creator: "Di'amott",
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      {
        url: "https://res.cloudinary.com/xdjdubsz/image/upload/w_192,c_fit,f_png,q_auto/v1792697255/clogodia.png",
        sizes: "192x192",
        type: "image/png",
      },
    ],
    apple: [
      {
        url: "https://res.cloudinary.com/xdjdubsz/image/upload/w_180,c_fit,f_png,q_auto/v1792697255/clogodia.png",
        sizes: "180x180",
      },
    ],
  },
  openGraph: {
    title: "Di'amott | Beauty and Accessories",
    description:
      "Cosméticos de excelente calidad, maquillaje, cuidado personal, fragancias y accesorios de estilo.",
    url: "https://diamott.com",
    siteName: "Di'amott",
    images: [
      {
        url: OG_IMAGE_URL,
        width: 800,
        height: 800,
        alt: "Di'amott Logo Oficial",
      },
    ],
    locale: "es_CO",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Di'amott | Beauty and Accessories",
    description:
      "Cosméticos de excelente calidad, maquillaje, cuidado personal, fragancias y accesorios de estilo.",
    images: [OG_IMAGE_URL],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      data-scroll-behavior="smooth"
      className={`${montserrat.variable} ${playfair.variable} scroll-smooth`}
    >
      <body className="min-h-screen flex flex-col bg-white text-[#1C1C1C] font-sans antialiased selection:bg-[#E8C5C8] selection:text-neutral-900">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(STORE_JSON_LD) }}
        />
        <CatalogProvider>
          <CartProvider>
            <Navbar />
            <main className="grow">{children}</main>
            <Footer />
            <ProductQuickViewModal />
            <CartDrawer />
            <WhatsAppFloatingButton />
          </CartProvider>
        </CatalogProvider>
      </body>
    </html>
  );
}
