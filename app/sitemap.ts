import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const BASE_URL = "https://diamott.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  const routes: Array<{
    path: string;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
    priority: number;
  }> = [
    { path: "/", changeFrequency: "daily", priority: 1.0 },
    { path: "/maquillaje/", changeFrequency: "daily", priority: 0.9 },
    { path: "/cuidado-personal/", changeFrequency: "daily", priority: 0.9 },
    { path: "/accesorios/", changeFrequency: "daily", priority: 0.9 },
    { path: "/bolsos/", changeFrequency: "daily", priority: 0.9 },
    { path: "/mas-vendidos/", changeFrequency: "daily", priority: 0.9 },
    { path: "/capilar/", changeFrequency: "weekly", priority: 0.8 },
    { path: "/fragancias/", changeFrequency: "weekly", priority: 0.8 },
    { path: "/terminos/", changeFrequency: "monthly", priority: 0.3 },
  ];

  return routes.map((route) => ({
    url: `${BASE_URL}${route.path}`,
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
