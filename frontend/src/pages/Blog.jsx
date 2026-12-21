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
    <div className="blog-page">
      <section className="blog-hero">
        <span className="section-kicker">CRAVELY BLOG</span>
        <h1>
          Food <span>Guides</span>
        </h1>
        <p>
          Simple guides for food lovers in Karachi. Learn how to pick a great burger, how cash on
          delivery works, and what to order for your next family night.
        </p>
      </section>

      <section className="blog-list-section">
        {error ? <p className="form-error">{error}</p> : null}

        <div className="blog-grid">
          {posts === null
            ? [0, 1, 2].map((item) => (
                <div key={item} className="blog-skeleton-card" aria-hidden="true" />
              ))
            : posts.map((post) => (
                <article key={post.slug} className="blog-card">
                  <Link to={`/blog/${post.slug}`} className="blog-card-image-link" aria-label={post.title}>
                    <img
                      src={post.coverImage || "/images/hero-burger-poster.jpg"}
                      alt={post.coverImageAlt || post.title}
                      loading="lazy"
                      className="blog-card-image"
                    />
                  </Link>
                  <div className="blog-card-body">
                    <div className="blog-card-meta">
                      <span>
                        <Calendar size={13} /> {formatDate(post.publishedAt)}
                      </span>
                      <span>
                        <Clock size={13} /> {post.readTimeMinutes || 1} min read
                      </span>
                    </div>
                    <h2 className="blog-card-title">{post.title}</h2>
                    <p className="blog-card-excerpt">{post.excerpt}</p>
                    <Link to={`/blog/${post.slug}`} className="blog-card-link">
                      Read article <ArrowUpRight size={16} />
                    </Link>
                  </div>
                </article>
              ))}
        </div>

        {posts !== null && posts.length === 0 && !error ? (
          <p className="empty-message">No blog posts published yet. Please check back soon.</p>
        ) : null}

        <div className="blog-hero-actions">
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