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

  const featured = posts && posts.length ? posts[0] : null;
  const rest = posts && posts.length > 1 ? posts.slice(1) : [];

  return (
    <div className="blog-page">
      <section className="blog-hero">
        <div className="blog-hero-inner">
          <span className="section-kicker">CRAVELY BLOG</span>
          <h1>
            Food <span>Guides</span> &amp; Stories
          </h1>
          <p>
            Real food talk for Karachi. Burgers, pizza, fried chicken, cash on delivery, and family
            meal ideas — written by the CRAVELY Kitchen team.
          </p>
        </div>
      </section>

      <section className="blog-content-section">
        {error ? <p className="form-error">{error}</p> : null}

        {posts === null ? (
          <div className="blog-loading">
            <div className="blog-featured-skeleton" aria-hidden="true" />
            <div className="blog-grid">
              {[0, 1, 2].map((item) => (
                <div key={item} className="blog-skeleton-card" aria-hidden="true" />
              ))}
            </div>
          </div>
        ) : posts.length === 0 ? (
          <p className="empty-message">No blog posts published yet. Please check back soon.</p>
        ) : (
          <>
            {featured ? (
              <Link to={`/blog/${featured.slug}`} className="blog-featured">
                <div className="blog-featured-image">
                  <img
                    src={featured.coverImage || "/images/hero-burger-poster.jpg"}
                    alt={featured.coverImageAlt || featured.title}
                    loading="eager"
                  />
                </div>
                <div className="blog-featured-body">
                  <span className="blog-featured-kicker">Featured article</span>
                  <h2>{featured.title}</h2>
                  <p>{featured.excerpt}</p>
                  <div className="blog-featured-meta">
                    <span>
                      <Calendar size={14} /> {formatDate(featured.publishedAt)}
                    </span>
                    <span>
                      <Clock size={14} /> {featured.readTimeMinutes || 1} min read
                    </span>
                  </div>
                  <span className="blog-featured-link">
                    Read article <ArrowUpRight size={17} />
                  </span>
                </div>
              </Link>
            ) : null}

            {rest.length ? (
              <div className="blog-grid">
                {rest.map((post) => (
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
                      <h3 className="blog-card-title">{post.title}</h3>
                      <p className="blog-card-excerpt">{post.excerpt}</p>
                      <Link to={`/blog/${post.slug}`} className="blog-card-link">
                        Read article <ArrowUpRight size={16} />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            ) : null}
          </>
        )}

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