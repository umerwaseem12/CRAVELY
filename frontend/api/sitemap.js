// Dynamic sitemap: static pages + product pages + all published blog posts.
// Runs as a Vercel serverless function rewritten from /sitemap.xml.
import { MENU_ITEMS } from "../src/lib/format.js";

const SITE_URL = "https://cravely1.vercel.app";

function apiUrl() {
  return (
    process.env.API_URL ||
    process.env.VITE_API_URL ||
    process.env.BLOG_API_URL ||
    "https://cravely-api.vercel.app"
  ).replace(/\/$/, "");
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function urlEntry(loc, { changefreq, priority, lastmod } = {}) {
  const lines = [`    <loc>${escapeXml(loc)}</loc>`];
  if (lastmod) lines.push(`    <lastmod>${escapeXml(lastmod)}</lastmod>`);
  if (changefreq) lines.push(`    <changefreq>${changefreq}</changefreq>`);
  if (priority) lines.push(`    <priority>${priority.toFixed(1)}</priority>`);
  return `  <url>\n${lines.join("\n")}\n  </url>`;
}

async function fetchPublishedPosts() {
  const posts = [];
  let page = 1;
  let totalPages = 1;
  do {
    const response = await fetch(`${apiUrl()}/api/blog?page=${page}&limit=50`);
    if (!response.ok) throw new Error(`Blog API returned ${response.status}`);
    const data = await response.json();
    posts.push(...(data.posts || []));
    totalPages = data.meta?.totalPages || 1;
    page += 1;
  } while (page <= totalPages && page <= 50);
  return posts;
}

export default async function handler(req, res) {
  const urls = [
    urlEntry(`${SITE_URL}/`, { changefreq: "daily", priority: 1.0 }),
    urlEntry(`${SITE_URL}/about`, { changefreq: "monthly", priority: 0.7 }),
    urlEntry(`${SITE_URL}/contact`, { changefreq: "monthly", priority: 0.7 }),
    urlEntry(`${SITE_URL}/blog`, { changefreq: "weekly", priority: 0.8 }),
    urlEntry(`${SITE_URL}/privacy`, { changefreq: "yearly", priority: 0.3 }),
  ];

  for (const item of MENU_ITEMS) {
    urls.push(urlEntry(`${SITE_URL}/product/${item.id}`, { priority: 0.6 }));
  }

  try {
    const posts = await fetchPublishedPosts();
    const sorted = [...posts].sort((a, b) =>
      String(b.publishedAt || "").localeCompare(String(a.publishedAt || ""))
    );
    for (const post of sorted) {
      const lastmod = (post.updatedAt || post.publishedAt || "").slice(0, 10) || undefined;
      urls.push(
        urlEntry(`${SITE_URL}/blog/${post.slug}`, {
          changefreq: "monthly",
          priority: 0.7,
          lastmod,
        })
      );
    }
  } catch (error) {
    // Keep the sitemap usable even if the blog API is temporarily down.
    console.error("[sitemap] could not load blog posts:", error.message);
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;

  res.statusCode = 200;
  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=600");
  res.end(xml);
}
