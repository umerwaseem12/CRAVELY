// Generates public/sitemap.xml from the static pages, the product menu and
// src/data/blogPosts.js. Run automatically before every build.

import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { blogPosts } from "../src/data/blogPosts.js";
import { MENU_ITEMS } from "../src/lib/format.js";

const SITE_URL = "https://cravely1.vercel.app";
const __dirname = dirname(fileURLToPath(import.meta.url));
const outFile = resolve(__dirname, "../public/sitemap.xml");

function urlEntry(loc, { changefreq, priority, lastmod } = {}) {
  const lines = [`    <loc>${loc}</loc>`];
  if (lastmod) lines.push(`    <lastmod>${lastmod}</lastmod>`);
  if (changefreq) lines.push(`    <changefreq>${changefreq}</changefreq>`);
  if (priority) lines.push(`    <priority>${priority.toFixed(1)}</priority>`);
  return `  <url>\n${lines.join("\n")}\n  </url>`;
}

const urls = [
  urlEntry(`${SITE_URL}/`, { changefreq: "daily", priority: 1.0 }),
  urlEntry(`${SITE_URL}/about`, { changefreq: "monthly", priority: 0.7 }),
  urlEntry(`${SITE_URL}/contact`, { changefreq: "monthly", priority: 0.7 }),
  urlEntry(`${SITE_URL}/blog`, { changefreq: "weekly", priority: 0.8 }),
  urlEntry(`${SITE_URL}/privacy`, { changefreq: "yearly", priority: 0.3 }),
];

for (const post of [...blogPosts].sort((a, b) => (a.date < b.date ? 1 : -1))) {
  urls.push(
    urlEntry(`${SITE_URL}/blog/${post.slug}`, {
      changefreq: "monthly",
      priority: 0.7,
      lastmod: post.date,
    })
  );
}

for (const item of MENU_ITEMS) {
  urls.push(urlEntry(`${SITE_URL}/product/${item.id}`, { priority: 0.6 }));
}

const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;

writeFileSync(outFile, xml, "utf8");
console.log(`sitemap.xml written with ${urls.length} URLs`);
