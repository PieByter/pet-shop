import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/env";
import { getAdoptablePets, getCatalog } from "@/lib/data/public";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = [
    "",
    "/produk",
    "/hotel",
    "/hotel/reservasi",
    "/layanan",
    "/layanan/booking",
    "/adopsi",
    "/kafe",
    "/kafe/reservasi",
    "/bantuan",
    "/masuk",
    "/daftar",
  ].map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1 : 0.7,
  }));

  try {
    const [{ products }, { pets }] = await Promise.all([getCatalog(), getAdoptablePets()]);
    return [
      ...staticRoutes,
      ...products.map((product) => ({
        url: `${SITE_URL}/produk/${product.slug}`,
        lastModified: new Date(product.created_at),
        changeFrequency: "weekly" as const,
        priority: 0.8,
      })),
      ...pets.map((pet) => ({
        url: `${SITE_URL}/adopsi/${pet.slug}`,
        lastModified: new Date(pet.created_at),
        changeFrequency: "weekly" as const,
        priority: 0.8,
      })),
    ];
  } catch {
    return staticRoutes;
  }
}
