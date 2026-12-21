import { Link, useParams } from "react-router-dom";
import { ArrowUpRight, Calendar, Clock } from "lucide-react";
import { getPostBySlug } from "../data/blogPosts";
import { SITE_URL, useSeo } from "../lib/seo";

const H2 = ({ children }) => (
  <h2 style={{ fontSize: 24, marginTop: 36, marginBottom: 12, color: "#fff", lineHeight: 1.25 }}>{children}</h2>
);

const H3 = ({ children }) => (
  <h3 style={{ fontSize: 18, marginTop: 24, marginBottom: 8, color: "#fff", lineHeight: 1.3 }}>{children}</h3>
);

const P = ({ children }) => (
  <p style={{ color: "#b5b5b5", fontSize: 15, lineHeight: 1.8, marginBottom: 14 }}>{children}</p>
);

const UL = ({ children }) => (
  <ul style={{ color: "#b5b5b5", fontSize: 15, lineHeight: 1.8, paddingLeft: 22, marginBottom: 16 }}>
    {children}
  </ul>
);

function formatDate(value) {
  return new Date(`${value}T00:00:00`).toLocaleDateString("en-PK", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function readTime(post) {
  const words = post.content.reduce((total, block) => {
    if (block.type === "ul") return total + block.items.join(" ").split(/\s+/).length;
    return total + block.text.split(/\s+/).length;
  }, 0);
  return `${Math.max(1, Math.round(words / 200))} min read`;
}

export default function BlogPost() {
  const { slug } = useParams();
  const post = getPostBySlug(slug);

  useSeo({
    title: post ? post.title : "Post Not Found",
    description: post ? post.metaDescription : "The blog post you are looking for is not available.",
    path: post ? `/blog/${post.slug}` : `/blog/${slug}`,
    image: post ? `${SITE_URL}${post.image}` : undefined,
    type: post ? "article" : "website",
    noindex: !post,
    jsonLd: post
      ? {
          "@context": "https://schema.org",
          "@type": "Article",
          headline: post.title,
          description: post.metaDescription,
          datePublished: post.date,
          dateModified: post.date,
          image: [`${SITE_URL}${post.image}`],
          author: { "@type": "Organization", name: "CRAVELY Kitchen" },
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

  if (!post) {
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
              <Calendar size={15} color="#ff6b24" /> {formatDate(post.date)}
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <Clock size={15} color="#ff6b24" /> {readTime(post)}
            </span>
            <span>By CRAVELY Kitchen</span>
          </p>
        </div>
      </section>

      <section style={{ padding: "10px 7% 60px" }}>
        <article style={{ maxWidth: 860 }}>
          <img
            src={post.image}
            alt={post.imageAlt}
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

          <p style={{ color: "#ddd", fontSize: 17, lineHeight: 1.8, marginBottom: 18 }}>{post.excerpt}</p>

          {post.content.map((block, index) => {
            if (block.type === "h2") return <H2 key={index}>{block.text}</H2>;
            if (block.type === "h3") return <H3 key={index}>{block.text}</H3>;
            if (block.type === "ul") {
              return (
                <UL key={index}>
                  {block.items.map((item, i) => (
                    <li key={i} style={{ marginBottom: 6 }}>
                      {item}
                    </li>
                  ))}
                </UL>
              );
            }
            return <P key={index}>{block.text}</P>;
          })}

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
