import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Calendar, Clock } from "lucide-react";
import { api } from "../lib/api";
import { useSeo } from "../lib/seo";

function formatDate(value) {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function Blog() {
  useSeo({
    title: "Blog — Food Guides for Karachi",
    description:
      "Read CRAVELY Kitchen food guides for Karachi: burgers, pizza, fried chicken, cash on delivery and family meal ideas.",
    path: "/blog",
  });

  const [posts, setPosts] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api
      .get("/api/blog?limit=50", { auth: false })
      .then((data) => {
        if (active) setPosts(data.posts || []);
      })
      .catch((err) => {
        if (active) {
          setError(err.message || "Could not load blog posts.");
          setPosts([]);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <section className="about-section" style={{ minHeight: "auto", gridTemplateColumns: "1fr", gap: 0 }}>
        <div className="about-copy">
          <span className="section-kicker">CRAVELY BLOG</span>
          <h1 style={{ fontSize: "clamp(32px, 5vw, 52px)", lineHeight: 1.1, margin: "8px 0 14px" }}>
            Food <span>Guides</span>
          </h1>
          <p style={{ maxWidth: 720, color: "#999", fontSize: 14, lineHeight: 1.8 }}>
            Simple guides for food lovers in Karachi. Learn how to pick a great burger, how cash on
            delivery works and what to order for your next family night.
          </p>
        </div>
      </section>

      <section style={{ padding: "10px 7% 60px" }}>
        {error ? <p className="form-error">{error}</p> : null}

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: 24,
            maxWidth: 1100,
          }}
        >
          {posts === null
            ? [0, 1, 2].map((item) => (
                <div key={item} className="blog-skeleton-card" aria-hidden="true" />
              ))
            : posts.map((post) => (
                <article
                  key={post.slug}
                  style={{
                    border: "1px solid #ffffff12",
                    borderRadius: 16,
                    overflow: "hidden",
                    background: "#141414",
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <Link to={`/blog/${post.slug}`} aria-label={post.title}>
                    <img
                      src={post.coverImage || "/images/hero-burger-poster.jpg"}
                      alt={post.coverImageAlt || post.title}
                      loading="lazy"
                      style={{ width: "100%", height: 200, objectFit: "cover", display: "block" }}
                    />
                  </Link>
                  <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 10, flex: 1 }}>
                    <div style={{ display: "flex", gap: 14, color: "#999", fontSize: 12, alignItems: "center" }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                        <Calendar size={13} color="#ff6b24" /> {formatDate(post.publishedAt)}
                      </span>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                        <Clock size={13} color="#ff6b24" /> {post.readTimeMinutes || 1} min read
                      </span>
                    </div>
                    <h2 style={{ fontSize: 21, lineHeight: 1.25, margin: 0 }}>{post.title}</h2>
                    <p style={{ color: "#999", fontSize: 14, lineHeight: 1.7, margin: 0 }}>{post.excerpt}</p>
                    <Link
                      to={`/blog/${post.slug}`}
                      style={{
                        marginTop: "auto",
                        color: "#ff6b24",
                        fontWeight: 700,
                        fontSize: 14,
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      Read article <ArrowUpRight size={16} />
                    </Link>
                  </div>
                </article>
              ))}
        </div>

        {posts !== null && posts.length === 0 && !error ? (
          <p className="empty-message">No blog posts published yet. Please check back soon.</p>
        ) : null}

        <div style={{ marginTop: 40, display: "flex", gap: 16, flexWrap: "wrap", alignItems: "center" }}>
          <Link to="/#categories" className="primary-btn hero-explore-btn">
            BROWSE THE MENU <ArrowUpRight size={18} />
          </Link>
          <Link to="/contact" className="btn btn-ghost btn-sm">
            Contact Us
          </Link>
        </div>
      </section>
    </div>
  );
}
