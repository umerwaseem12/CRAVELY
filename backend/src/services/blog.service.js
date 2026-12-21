import { prisma } from "../lib/prisma.js";
import { ApiError } from "../utils/ApiError.js";
import { slugify } from "../utils/helpers.js";
import { countHtmlWords, sanitizeBlogContent } from "../utils/sanitize.js";

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function readTimeMinutes(html) {
  return Math.max(1, Math.ceil(countHtmlWords(html) / 200));
}

function publicPost(post) {
  return {
    id: post.id,
    slug: post.slug,
    title: post.title,
    metaTitle: post.metaTitle,
    metaDescription: post.metaDescription,
    excerpt: post.excerpt,
    content: post.content,
    coverImage: post.coverImage,
    coverImageAlt: post.coverImageAlt,
    status: post.status,
    publishedAt: post.publishedAt,
    author: post.author,
    relatedLinks: post.relatedLinks || [],
    readTimeMinutes: readTimeMinutes(post.content),
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
  };
}

async function uniqueBlogSlug(title, ignoreId) {
  const base = slugify(title || "") || "post";
  let candidate = base;
  let suffix = 1;

  // eslint-disable-next-line no-await-in-loop
  while (
    await prisma.blogPost.findFirst({
      where: {
        slug: candidate,
        ...(ignoreId ? { id: { not: ignoreId } } : {}),
      },
      select: { id: true },
    })
  ) {
    suffix += 1;
    candidate = `${base}-${suffix}`;
  }

  return candidate;
}

async function resolveSlug({ slug, title, ignoreId, autoGenerate }) {
  const trimmed = typeof slug === "string" ? slug.trim().toLowerCase() : "";
  if (!trimmed) {
    return uniqueBlogSlug(title, ignoreId);
  }
  if (!SLUG_PATTERN.test(trimmed)) {
    throw ApiError.badRequest("Slug can use only lowercase letters, numbers and single hyphens");
  }
  const existing = await prisma.blogPost.findUnique({
    where: { slug: trimmed },
    select: { id: true },
  });
  if (existing && existing.id !== ignoreId) {
    throw ApiError.conflict("This slug is already used by another post");
  }
  return trimmed;
}

export async function listPublishedPosts(query = {}) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 12));
  const skip = (page - 1) * limit;

  const where = { status: "PUBLISHED" };
  const [posts, total] = await Promise.all([
    prisma.blogPost.findMany({
      where,
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      skip,
      take: limit,
    }),
    prisma.blogPost.count({ where }),
  ]);

  return {
    posts: posts.map((post) => {
      const { content, ...rest } = publicPost(post);
      return { ...rest, excerpt: post.excerpt || stripSnippet(content, 180) };
    }),
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

function stripSnippet(html, max) {
  const text = (html || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).trimEnd()}…`;
}

export async function getPublishedPostBySlug(slug) {
  const post = await prisma.blogPost.findFirst({
    where: { slug, status: "PUBLISHED" },
  });
  if (!post) throw ApiError.notFound("Blog post not found");
  return publicPost(post);
}

export async function adminListPosts(query = {}) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 20));
  const skip = (page - 1) * limit;
  const where = {};
  if (query.status === "DRAFT" || query.status === "PUBLISHED") {
    where.status = query.status;
  }
  if (query.search) {
    where.OR = [
      { title: { contains: query.search, mode: "insensitive" } },
      { slug: { contains: query.search, mode: "insensitive" } },
    ];
  }

  const [posts, total] = await Promise.all([
    prisma.blogPost.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.blogPost.count({ where }),
  ]);

  return {
    posts: posts.map((post) => {
      const { content, ...rest } = publicPost(post);
      return rest;
    }),
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function adminGetPost(id) {
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) throw ApiError.notFound("Blog post not found");
  return publicPost(post);
}

function cleanOptional(value) {
  if (typeof value !== "string") return value;
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

export async function adminCreatePost(data, user) {
  const slug = await resolveSlug({ slug: data.slug, title: data.title, autoGenerate: true });
  const status = data.status === "PUBLISHED" ? "PUBLISHED" : "DRAFT";
  const content = sanitizeBlogContent(data.content || "");

  const post = await prisma.blogPost.create({
    data: {
      slug,
      title: data.title.trim(),
      metaTitle: cleanOptional(data.metaTitle),
      metaDescription: cleanOptional(data.metaDescription),
      excerpt: cleanOptional(data.excerpt),
      content,
      coverImage: cleanOptional(data.coverImage),
      coverImageAlt: cleanOptional(data.coverImageAlt),
      status,
      publishedAt: status === "PUBLISHED" ? new Date() : null,
      author: user?.name || "CRAVELY Kitchen",
      relatedLinks: data.relatedLinks ?? undefined,
    },
  });
  return adminGetPost(post.id);
}

export async function adminUpdatePost(id, data) {
  const existing = await prisma.blogPost.findUnique({ where: { id } });
  if (!existing) throw ApiError.notFound("Blog post not found");

  const update = {};

  if (data.title !== undefined) update.title = data.title.trim();
  if (data.slug !== undefined) {
    update.slug = await resolveSlug({
      slug: data.slug,
      title: update.title ?? existing.title,
      ignoreId: id,
      autoGenerate: true,
    });
  }
  if (data.metaTitle !== undefined) update.metaTitle = cleanOptional(data.metaTitle);
  if (data.metaDescription !== undefined) {
    update.metaDescription = cleanOptional(data.metaDescription);
  }
  if (data.excerpt !== undefined) update.excerpt = cleanOptional(data.excerpt);
  if (data.content !== undefined) update.content = sanitizeBlogContent(data.content);
  if (data.coverImage !== undefined) update.coverImage = cleanOptional(data.coverImage);
  if (data.coverImageAlt !== undefined) {
    update.coverImageAlt = cleanOptional(data.coverImageAlt);
  }
  if (data.relatedLinks !== undefined) update.relatedLinks = data.relatedLinks;

  if (data.status !== undefined) {
    update.status = data.status;
    if (data.status === "PUBLISHED") {
      update.publishedAt = existing.publishedAt || new Date();
    } else {
      update.publishedAt = null;
    }
  }

  await prisma.blogPost.update({ where: { id }, data: update });
  return adminGetPost(id);
}

export async function adminDeletePost(id) {
  const existing = await prisma.blogPost.findUnique({ where: { id }, select: { id: true } });
  if (!existing) throw ApiError.notFound("Blog post not found");
  await prisma.blogPost.delete({ where: { id } });
  return { id };
}
