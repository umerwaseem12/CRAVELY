import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, ChefHat, Flame, ShieldCheck, Star } from "lucide-react";
import { CATEGORY_IMAGES, FEATURED_CATEGORIES, MENU_ITEMS, money } from "../lib/format";
import { useCart } from "../context/CartContext";

export default function Home() {
  const { addItem, busy } = useCart();
  const [activeCategory, setActiveCategory] = useState("Burgers");

  const scrollToCategories = () => {
    const el = document.getElementById("categories");
    if (el) el.scrollIntoView({ behavior: "auto", block: "start" });
  };

  const filteredItems = MENU_ITEMS.filter(
    (item) => item.category === activeCategory
  );

  const popularItems = MENU_ITEMS.filter((item) => item.featured);

  return (
    <>
      <section className="hero-section home-hero">
        <div className="hero-content">
          <div className="eyebrow">
            <span className="eyebrow-line" />
            FOOD THAT HITS DIFFERENT
          </div>

          <h1>
            CRAVE IT.
            <br />
            <span>OWN</span> THE
            <br />
            FLAVOR<span className="orange-dot">.</span>
          </h1>

          <p className="hero-description">
            Big flavors. Fresh ingredients. Unforgettable bites. Order from
            CRAVELY Kitchen and track every step until it reaches your door.
          </p>

          <div className="hero-buttons">
            <button type="button" className="primary-btn" onClick={scrollToCategories}>
              EXPLORE FOOD <ArrowUpRight size={18} />
            </button>
            <button type="button" className="secondary-btn" onClick={scrollToCategories}>
              TOP RATED <ArrowUpRight size={17} />
            </button>
          </div>

          <div className="hero-stats">
            <div>
              <strong>{MENU_ITEMS.length}+</strong>
              <span>MENU ITEMS</span>
            </div>
            <div>
              <strong>100%</strong>
              <span>REAL ORDERS</span>
            </div>
            <div>
              <strong>COD</strong>
              <span>CASH ON DELIVERY</span>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-stack-glow" aria-hidden="true" />

          <div
            className="hero-stack"
            role="img"
            aria-label="A flame-grilled cheeseburger whose fresh ingredients drop in one by one and close into a burger, looping"
          >
            <div className="hero-stack-stage">
              <video
                className="hero-burger-video"
                src="/videos/hero-burger-loop.mp4?v=2"
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
                aria-hidden="true"
              />
            </div>
          </div>

          <span className="hero-tag tag-top">
            <Flame size={14} /> HOT &amp; FRESH
          </span>
          <span className="hero-tag tag-bottom">
            <Star size={13} fill="currentColor" /> MADE TO CRAVE
          </span>

          <div className="hero-number">FRESH / DAILY</div>
        </div>

        <div className="hero-bottom-label">
          <span>SCROLL TO DISCOVER</span>
          <span className="scroll-line" />
        </div>
      </section>

      <section className="categories-section" id="categories">
        <div className="section-heading">
          <div>
            <span className="section-kicker">WHAT ARE YOU CRAVING?</span>
            <h2>
              Explore <span>Categories</span>
            </h2>
          </div>
          <p>Find your next favorite bite.</p>
        </div>

        <div className="category-grid">
          {FEATURED_CATEGORIES.map((name) => (
            <button
              type="button"
              className={`category-card ${activeCategory === name ? "is-active" : ""}`}
              key={name}
              onClick={() => setActiveCategory(name)}
            >
              <img src={CATEGORY_IMAGES[name]} alt={name} className="category-image" loading="lazy" />
              <div>
                <h3>{name}</h3>
                <span>
                  {MENU_ITEMS.filter((i) => i.category === name).length} ITEMS
                </span>
              </div>
              <ArrowUpRight size={20} className="category-arrow" />
            </button>
          ))}
        </div>

        <div className="menu-preview" style={{ marginTop: 40 }}>
          <div className="restaurant-grid">
            {filteredItems.map((item) => (
              <article className="restaurant-card" key={item.id}>
                <div className="restaurant-image">
                  <img src={item.image} alt={item.name} loading="lazy" />
                </div>
                <div className="restaurant-info">
                  <div className="restaurant-title">
                    <h3>{item.name}</h3>
                    <span className="star-rating">{money(item.price)}</span>
                  </div>
                  <p className="restaurant-cuisine">{item.description}</p>
                  <div className="restaurant-meta">
                    <button
                      type="button"
                      className="menu-item-btn"
                      disabled={busy}
                      onClick={() =>
                        addItem(
                          {
                            id: item.id,
                            name: item.name,
                            price: item.price,
                            image: item.image,
                            restaurant: RESTAURANT_PLACEHOLDER,
                          },
                          { quantity: 1 }
                        )
                      }
                    >
                      Add to cart
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="restaurants-section">
        <div className="section-heading">
          <div>
            <span className="section-kicker">DISCOVER YOUR NEXT FAVORITE</span>
            <h2>
              Popular <span>Items</span>
            </h2>
          </div>
        </div>

        <div className="restaurant-grid">
          {popularItems.map((item) => (
            <article className="restaurant-card" key={item.id}>
              <div className="restaurant-image">
                <img src={item.image} alt={item.name} loading="lazy" />
                <span className="restaurant-status">POPULAR</span>
              </div>
              <div className="restaurant-info">
                <div className="restaurant-title">
                  <h3>{item.name}</h3>
                  <span className="star-rating">{money(item.price)}</span>
                </div>
                <p className="restaurant-cuisine">{item.description}</p>
                <div className="restaurant-meta">
                  <span>{item.category}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="how-section">
        <span className="section-kicker">HOW CRAVELY WORKS</span>
        <h2>
          Real food. Real orders. <span>Real time.</span>
        </h2>
        <div className="how-grid">
          <article>
            <ChefHat size={22} />
            <h3>Place a real order</h3>
            <p>
              Your order is saved and sent straight to the kitchen — cash on
              delivery.
            </p>
          </article>
          <article>
            <ShieldCheck size={22} />
            <h3>About CRAVELY Kitchen</h3>
            <p>
              One kitchen, one standard. Fresh ingredients, honest prices and
              cash on delivery. Branches in Karachi only.
            </p>
          </article>
        </div>
      </section>

      <section className="about-section" id="about">
        <span className="section-kicker">THE CRAVELY EXPERIENCE</span>
        <h2>
          Good food.
          <br />
          <span>Great mood.</span>
        </h2>
        <p>Made for cravings that deserve more than ordinary.</p>
        <button type="button" className="primary-btn" onClick={scrollToCategories}>
          FIND YOUR FOOD <ArrowUpRight size={18} />
        </button>
      </section>
    </>
  );
}

const RESTAURANT_PLACEHOLDER = { id: "cravely-kitchen", name: "CRAVELY Kitchen", slug: "cravely-kitchen" };
