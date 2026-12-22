import { useEffect } from "react";

export const SITE_URL = (
  import.meta.env.VITE_SITE_URL || "https://cravely1.vercel.app"
).replace(/\/$/, "");

export const SITE_NAME = "CRAVELY";

export const ORG_ID = `${SITE_URL}/#restaurant`;

export const DEFAULT_TITLE = "CRAVELY — Crave it. Own the flavour.";

export const DEFAULT_DESCRIPTION =
  "CRAVELY Kitchen — burgers, pizza, fried chicken, cold drinks and desserts. Order online with cash on delivery in Karachi.";

export const DEFAULT_IMAGE = `${SITE_URL}/images/hero-burger-poster.jpg`;

/** Turns a site path or an absolute URL into an absolute URL. */
export function absoluteUrl(value) {
  if (!value) return SITE_URL;
  if (/^https?:\/\//i.test(value)) return value;
  return `${SITE_URL}${value.startsWith("/") ? value : `/${value}`}`;
}

/** Builds a schema.org BreadcrumbList from [{ name, path }] items. */
export function breadcrumbLd(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

/** Reusable Organization node for schema markup. */
export function organizationLd() {
  return {
    "@type": "Organization",
    "@id": ORG_ID,
    name: "CRAVELY Kitchen",
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/favicon.svg`,
  };
}

function setMeta(selector, attrs) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement(attrs.tag || "meta");
    document.head.appendChild(el);
  }
  Object.entries(attrs).forEach(([key, value]) => {
    if (key !== "tag") el.setAttribute(key, value);
  });
}

function removeMeta(selector) {
  const el = document.head.querySelector(selector);
  if (el) el.remove();
}

export function useSeo({
  title,
  description = DEFAULT_DESCRIPTION,
  path = "/",
  image = DEFAULT_IMAGE,
  imageAlt = "",
  type = "website",
  noindex = false,
  jsonLd = null,
  brandSuffix = true,
  article = null,
} = {}) {
  const jsonLdString = jsonLd ? JSON.stringify(jsonLd) : "";
  const articleKey = article ? JSON.stringify(article) : "";

  useEffect(() => {
    const fullTitle = title
      ? brandSuffix
        ? `${title} | ${SITE_NAME}`
        : title
      : DEFAULT_TITLE;
    const url = `${SITE_URL}${path === "/" ? "/" : path}`;

    document.title = fullTitle;

    setMeta('meta[name="description"]', { name: "description", content: description });
    setMeta('meta[name="robots"]', {
      name: "robots",
      content: noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large",
    });
    setMeta('link[rel="canonical"]', { tag: "link", rel: "canonical", href: url });

    setMeta('meta[property="og:site_name"]', { property: "og:site_name", content: SITE_NAME });
    setMeta('meta[property="og:locale"]', { property: "og:locale", content: "en_PK" });
    setMeta('meta[property="og:title"]', { property: "og:title", content: fullTitle });
    setMeta('meta[property="og:description"]', {
      property: "og:description",
      content: description,
    });
    setMeta('meta[property="og:url"]', { property: "og:url", content: url });
    setMeta('meta[property="og:image"]', { property: "og:image", content: image });
    if (imageAlt) {
      setMeta('meta[property="og:image:alt"]', { property: "og:image:alt", content: imageAlt });
    } else {
      removeMeta('meta[property="og:image:alt"]');
    }
    setMeta('meta[property="og:type"]', { property: "og:type", content: type });

    setMeta('meta[name="twitter:card"]', {
      name: "twitter:card",
      content: "summary_large_image",
    });
    setMeta('meta[name="twitter:title"]', { name: "twitter:title", content: fullTitle });
    setMeta('meta[name="twitter:description"]', {
      name: "twitter:description",
      content: description,
    });
    setMeta('meta[name="twitter:image"]', { name: "twitter:image", content: image });

    // Article metadata for blog posts.
    const articleData = articleKey ? JSON.parse(articleKey) : null;
    if (articleData) {
      if (articleData.publishedTime) {
        setMeta('meta[property="article:published_time"]', {
          property: "article:published_time",
          content: articleData.publishedTime,
        });
      }
      if (articleData.modifiedTime) {
        setMeta('meta[property="article:modified_time"]', {
          property: "article:modified_time",
          content: articleData.modifiedTime,
        });
      }
      if (articleData.author) {
        setMeta('meta[property="article:author"]', {
          property: "article:author",
          content: articleData.author,
        });
      }
      if (articleData.section) {
        setMeta('meta[property="article:section"]', {
          property: "article:section",
          content: articleData.section,
        });
      }
    } else {
      [
        'meta[property="article:published_time"]',
        'meta[property="article:modified_time"]',
        'meta[property="article:author"]',
        'meta[property="article:section"]',
      ].forEach(removeMeta);
    }

    let script = document.getElementById("page-jsonld");
    if (jsonLdString) {
      if (!script) {
        script = document.createElement("script");
        script.id = "page-jsonld";
        script.type = "application/ld+json";
        document.head.appendChild(script);
      }
      script.textContent = jsonLdString;
    } else if (script) {
      script.remove();
    }
  }, [
    title,
    description,
    path,
    image,
    imageAlt,
    type,
    noindex,
    jsonLdString,
    articleKey,
    brandSuffix,
  ]);
}
