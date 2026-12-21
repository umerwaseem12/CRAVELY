// Seeds the 3 existing static blog posts into the BlogPost table.
// Safe to re-run: posts are matched by slug and updated in place.
// Run from backend/: npm run seed:blog

import "../src/config/env.js";
import { prisma } from "../src/lib/prisma.js";
import { sanitizeBlogContent } from "../src/utils/sanitize.js";
import { blogPosts } from "../../frontend/src/data/blogPosts.js";

function escapeHtml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function blocksToHtml(blocks = []) {
  return blocks
    .map((block) => {
      if (block.type === "h2") return `<h2>${escapeHtml(block.text)}</h2>`;
      if (block.type === "h3") return `<h3>${escapeHtml(block.text)}</h3>`;
      if (block.type === "ul") {
        const items = (block.items || []).map((item) => `<li>${escapeHtml(item)}</li>`).join("");
        return `<ul>${items}</ul>`;
      }
      if (block.type === "blockquote") return `<blockquote>${escapeHtml(block.text)}</blockquote>`;
      return `<p>${escapeHtml(block.text)}</p>`;
    })
    .join("\n");
}

async function main() {
  let count = 0;
  for (const post of blogPosts) {
    const content = sanitizeBlogContent(blocksToHtml(post.content));
    const metaTitle = (post.metaTitle || `${post.title} | CRAVELY`).slice(0, 60);
    const publishedAt = new Date(`${post.date}T00:00:00.000Z`);

    await prisma.blogPost.upsert({
      where: { slug: post.slug },
      create: {
        slug: post.slug,
        title: post.title,
        metaTitle,
        metaDescription: post.metaDescription,
        excerpt: post.excerpt,
        content,
        coverImage: post.image,
        coverImageAlt: post.imageAlt,
        status: "PUBLISHED",
        publishedAt,
        author: "CRAVELY Kitchen",
        relatedLinks: post.relatedLinks || [],
      },
      update: {
        title: post.title,
        metaTitle,
        metaDescription: post.metaDescription,
        excerpt: post.excerpt,
        content,
        coverImage: post.image,
        coverImageAlt: post.imageAlt,
        status: "PUBLISHED",
        publishedAt,
        relatedLinks: post.relatedLinks || [],
      },
    });
    count += 1;
  }
  console.log(`Seeded ${count} blog posts.`);
}

main()
  .catch((error) => {
    console.error("Blog seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
