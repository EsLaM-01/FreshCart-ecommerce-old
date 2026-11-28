import type { MetadataRoute } from "next";
interface SitemapProduct {
  id: string;
  updatedAt?: string;
}

interface ProductsResponse {
  data?: SitemapProduct[];
}
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  try {
    const baseUrl = `${process.env.NEXTAUTH_URL}`;

    const res = await fetch(
  `${process.env.NEXT_PUBLIC_API_URL}/products?limit=1000`,
  {
    next: {
      revalidate: 3600,
    },
  }
);

    if (!res.ok) {
      throw new Error("Failed to fetch products");
    }

    const data: ProductsResponse = await res.json();

    const products = data.data ?? [];

    const productUrls = products.map((product) => ({
      url: `${baseUrl}/products/${product.id}`,
      lastModified: product.updatedAt
        ? new Date(product.updatedAt)
        : new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));

    return [
      {
        url: baseUrl,
        lastModified: new Date(),
        changeFrequency: "daily",
        priority: 1,
      },
      ...productUrls,
    ];
  } catch (error) {
    console.error("SITEMAP ERROR:", error);

    return [
      {
        url: `${process.env.NEXTAUTH_URL}`,
        lastModified: new Date(),
      },
    ];
  }
}
