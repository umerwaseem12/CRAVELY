import { useEffect } from "react";

export const SITE_URL = (
  import.meta.env.VITE_SITE_URL || "https://cravely1.vercel.app"
).replace(/\/$/, "");

export const SITE_NAME = "CRAVELY";

export const DEFAULT_TITLE = "CRAVELY — Crave it. Own the flavour.";

export const DEFAULT_DESCRIPTION =
  "CRAVELY Kitchen — burgers, pizza, fried chicken, cold drinks and desserts. Order online with cash on delivery in Karachi.";

export const DEFAULT_IMAGE = `${SITE_URL}/images/hero-burger-poster.jpg`;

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

export function useSeo({
  title,
  description = DEFAULT_DESCRIPTION,
  path = "/",
  image = DEFAULT_IMAGE,
  type = "website",
  noindex = false,
  jsonLd = null,
  brandSuffix = true,
} = {}) {
  const jsonLdString = jsonLd ? JSON.stringify(jsonLd) : "";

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
      content: noindex ? "noindex, nofollow" : "index, follow",
    });
    setMeta('link[rel="canonical"]', { tag: "link", rel: "canonical", href: url });

    setMeta('meta[property="og:title"]', { property: "og:title", content: fullTitle });
    setMeta('meta[property="og:description"]', {
      property: "og:description",
      content: description,
    });
    setMeta('meta[property="og:url"]', { property: "og:url", content: url });
    setMeta('meta[property="og:image"]', { property: "og:image", content: image });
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
  }, [title, description, path, image, type, noindex, jsonLdString, brandSuffix]);
}
