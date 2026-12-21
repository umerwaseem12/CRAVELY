import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowUpRight, Calendar, Clock } from "lucide-react";
import { api } from "../lib/api";
import { SITE_URL, useSeo } from "../lib/seo";

function formatDate(value) {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-PK", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function BlogPost() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    let active = true;
    setStatus("loading");
    setPost(null);
    api
      .get(`/api/blog/${encodeURIComponent(slug)}`, { auth: false })
      .then((data) => {
        if (!active) return;
        setPost(data.post);
        setStatus("ready");
      })
      .catch(() => {
        if (!active) return;
        setStatus("notfound");
      });
    return () => {
      active = false;
    };
  }, [slug]);

  const imageUrl = post?.coverImage
    ? post.coverImage.startsWith("http")
      ? post.coverImage
      : `${SITE_URL}${post.coverImage}`
    : undefined;

  useSeo({
    title: post ? post.metaTitle || post.title : status === "notfound" ? "Post Not Found" : "Blog Post",
    brandSuffix: post?.metaTitle ? false : true,
    description: post
      ? post.metaDescription || "Read this food guide from CRAVELY Kitchen in Karachi."
      : "The blog post you are looking for is not available.",
    path: `/blog/${post?.slug || slug}`,
    image: imageUrl,
    type: post ? "article" : "website",
    noindex: !post,
    jsonLd: post
      ? {
          "@context": "https://schema.org",
          "@type": "Article",
          headline: post.title,
          description: post.metaDescription || post.excerpt || post.title,
          datePublished: post.publishedAt,
          dateModified: post.updatedAt || post.publishedAt,
          image: imageUrl ? [imageUrl] : undefined,
          author: { "@type": "Organization", name: post.author || "CRAVELY Kitchen" },
          publisher: {
            "@type": "Organization",
            name: "CRAVELY Kitchen",
            logo: { "@type": "ImageObject", url: `${SITE_URL}/favicon.svg` },
          },
          mainEntityOfPage: { "@type": "WebPage", "@id": `${SITE_URL}/blog/${post.slug}` },
          articleSection: "Food Guide",
          inLanguage: "en-PK",
        }
      : null,
  });

  if (status === "loading") {
    return (
      <div>
        <section className="about-section" style={{ minHeight: "auto", gridTemplateColumns: "1fr", gap: 0 }}>
          <div className="about-copy blog-post-loading" aria-busy="true">
            <span className="section-kicker">CRAVELY BLOG</span>
            <div className="blog-skeleton-line blog-skeleton-title" />
            <div className="blog-skeleton-line blog-skeleton-meta" />
          </div>
        </section>
        <section style={{ padding: "10px 7% 60px" }}>
          <div style={{ maxWidth: 860 }} aria-hidden="true">
            <div className="blog-skeleton-image" />
            <div className="blog-skeleton-line" />
            <div className="blog-skeleton-line" />
            <div className="blog-skeleton-line" style={{ width: "86%" }} />
            <div className="blog-skeleton-line" style={{ width: "72%" }} />
          </div>
        </section>
      </div>
    );
  }

  if (status === "notfound" || !post) {
    return (
      <div className="page narrow">
        <div className="empty-state">
          <h1>Post not found</h1>
          <p>This blog post does not exist or was moved.</p>
          <Link to="/blog" className="primary-btn hero-explore-btn">
            BACK TO BLOG <ArrowUpRight size={18} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <section className="about-section" style={{ minHeight: "auto", gridTemplateColumns: "1fr", gap: 0 }}>
        <div className="about-copy">
          <span className="section-kicker">CRAVELY BLOG</span>
          <h1 style={{ fontSize: "clamp(30px, 4.5vw, 48px)", lineHeight: 1.12, margin: "8px 0 14px" }}>
            {post.title}
          </h1>
          <p style={{ display: "flex", flexWrap: "wrap", gap: 16, color: "#999", fontSize: 13, alignItems: "center" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <Calendar size={15} color="#ff6b24" /> {formatDate(post.publishedAt)}
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <Clock size={15} color="#ff6b24" /> {post.readTimeMinutes || 1} min read
            </span>
            <span>By {post.author || "CRAVELY Kitchen"}</span>
          </p>
        </div>
      </section>

      <section style={{ padding: "10px 7% 60px" }}>
        <article style={{ maxWidth: 860 }}>
          {post.coverImage ? (
            <img
              src={post.coverImage}
              alt={post.coverImageAlt || post.title}
              style={{
                width: "100%",
                maxHeight: 440,
                objectFit: "cover",
                borderRadius: 16,
                border: "1px solid #ffffff12",
                marginBottom: 24,
                display: "block",
              }}
            />
          ) : null}

          {post.excerpt ? (
            <p style={{ color: "#ddd", fontSize: 17, lineHeight: 1.8, marginBottom: 18 }}>{post.excerpt}</p>
          ) : null}

          <div className="blog-content" dangerouslySetInnerHTML={{ __html: post.content || "" }} />

          {Array.isArray(post.relatedLinks) && post.relatedLinks.length ? (
            <div
              style={{
                marginTop: 40,
                padding: 20,
                border: "1px solid #ffffff12",
                borderRadius: 16,
                background: "#141414",
              }}
            >
              <h2 style={{ fontSize: 20, marginBottom: 12, color: "#fff" }}>Related links</h2>
              <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 10 }}>
                {post.relatedLinks.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      style={{ color: "#ff6b24", fontSize: 15, display: "inline-flex", alignItems: "center", gap: 6 }}
                    >
                      {link.label} <ArrowUpRight size={15} />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div style={{ marginTop: 32, display: "flex", gap: 14, flexWrap: "wrap", alignItems: "center" }}>
            <Link to="/#categories" className="primary-btn hero-explore-btn">
              ORDER NOW <ArrowUpRight size={18} />
            </Link>
            <Link to="/blog" className="btn btn-ghost btn-sm">
              All blog posts
            </Link>
          </div>
        </article>
      </section>
    </div>
  );
}
