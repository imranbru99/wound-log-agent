import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.APP_URL || "http://localhost:3000";
  const staticPaths = [
    "",
    "/about",
    "/features",
    "/pricing",
    "/blog",
    "/contact",
    "/privacy",
    "/terms",
    "/faq",
    "/how-it-works",
    "/disclaimer",
    "/millimeters",
    "/compare",
    "/filename-notes",
    "/site-words",
    "/record",
    "/accessibility",
    "/server-error",
    "/login",
    "/register",
  ];
  let posts: { slug: string; updatedAt: Date }[] = [];
  try {
    posts = await prisma.blogPost.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } });
  } catch {
    posts = [];
  }
  return [
    ...staticPaths.map((path) => ({
      url: `${base}${path || "/"}`,
      changeFrequency: "weekly" as const,
      priority: path === "" ? 1 : 0.6,
    })),
    ...posts.map((post) => ({
      url: `${base}/blog/${post.slug}`,
      lastModified: post.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  ];
}
