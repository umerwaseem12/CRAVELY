const ALLOWED_TAGS = new Set([
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "p",
  "br",
  "hr",
  "ul",
  "ol",
  "li",
  "a",
  "strong",
  "em",
  "b",
  "i",
  "img",
  "blockquote",
  "table",
  "thead",
  "tbody",
  "tfoot",
  "tr",
  "th",
  "td",
  "figure",
  "figcaption",
]);

const ALLOWED_ATTRIBUTES = {
  a: ["href", "title", "target", "rel"],
  img: ["src", "alt", "title", "width", "height", "loading"],
  th: ["colspan", "rowspan", "scope"],
  td: ["colspan", "rowspan"],
};

const DANGEROUS_BLOCK =
  /<(script|style|iframe|object|embed|applet|base|form|meta|link)\b[^>]*>[\s\S]*?<\/\1>/gi;
const DANGEROUS_SELF_CLOSING =
  /<(script|style|iframe|object|embed|applet|base|meta|link)\b[^>]*\/?>/gi;

/** Removes scripts, event handlers, styles and any tag outside the safe list. */
export function sanitizeBlogContent(dirty) {
  if (typeof dirty !== "string" || !dirty.trim()) return "";

  let html = dirty;
  html = html.replace(DANGEROUS_BLOCK, "");
  html = html.replace(DANGEROUS_SELF_CLOSING, "");

  html = html.replace(
    /<\/?([a-zA-Z][a-zA-Z0-9]*)\b([^>]*?)\/?>/g,
    (match, tagName, attrs) => {
      const name = tagName.toLowerCase();
      if (!ALLOWED_TAGS.has(name)) return "";

      const allowed = ALLOWED_ATTRIBUTES[name] || [];
      let newAttrs = "";

      const attrPattern =
        /([a-zA-Z_:][a-zA-Z0-9:._-]*)\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/g;
      let attribute;
      while ((attribute = attrPattern.exec(attrs)) !== null) {
        const attrName = attribute[1].toLowerCase();
        if (!allowed.includes(attrName) || attrName.startsWith("on")) continue;

        const value = attribute[3] ?? attribute[4] ?? attribute[5] ?? "";
        if (
          (attrName === "href" || attrName === "src") &&
          /^(javascript|vbscript|data):/i.test(value.trim())
        ) {
          continue;
        }

        newAttrs += ` ${attrName}="${value.replace(/"/g, "&quot;")}"`;
      }

      if (match.startsWith("</")) return `</${name}>`;
      const selfClosing = /\/>$/.test(match) ? " /" : "";
      return `<${name}${newAttrs}${selfClosing}>`;
    }
  );

  return html.trim();
}

/** Plain text for excerpts, read time and meta helpers. */
export function htmlToText(html) {
  if (!html) return "";
  return String(html)
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function countHtmlWords(html) {
  const text = htmlToText(html);
  if (!text) return 0;
  return text.split(" ").filter(Boolean).length;
}