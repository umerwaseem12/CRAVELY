import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowUpRight, ChefHat, Minus, Plus, ShieldCheck, Star } from "lucide-react";
import { CATEGORY_IMAGES, FEATURED_CATEGORIES, MENU_ITEMS, money } from "../lib/format";
import { loadBackendMenu } from "../lib/menu";
import { useSeo } from "../lib/seo";
import { useCart } from "../context/CartContext";

export default function Home() {
  useSeo({
    title: "Order Burgers, Pizza & Fried Chicken Online in Karachi",
    description:
      "Order burgers, pizza, fried chicken, cold drinks and desserts from CRAVELY Kitchen. Fresh, made to order, cash on delivery across Karachi.",
    path: "/",
  });
  const { cart, addItem, updateQuantity, removeItem, setDrawerOpen, busy } = useCart();
  const [activeCategory, setActiveCategory] = useState("Burgers");
  const [lastAdded, setLastAdded] = useState(null);
  const [addingId, setAddingId] = useState(null);
  const [backendMap, setBackendMap] = useState({});
  const aboutVideoRef = useRef(null);
  const menuPreviewRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    if (location.hash !== "#categories") return undefined;
    const scroll = () => {
      const el = document.getElementById("categories");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    const frame = requestAnimationFrame(() => setTimeout(scroll, 50));
    return () => cancelAnimationFrame(frame);
  }, [location]);

  useEffect(() => {
    if (!lastAdded) return undefined;
    const hide = setTimeout(() => setLastAdded(null), 4000);
    return () => clearTimeout(hide);
  }, [lastAdded]);

  useEffect(() => {
    const video = aboutVideoRef.current;
    if (!video) return undefined;
    const tryPlay = () => {
      video.play().catch(() => {});
    };
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) tryPlay();
        });
      },
      { threshold: 0.15 }
    );
    observer.observe(video);
    tryPlay();
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let active = true;
    loadBackendMenu()
      .then((menu) => {
        if (active) setBackendMap(menu.byKey);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const resolveBackend = (item) => backendMap[`${item.name}|${Number(item.price)}`];

  const lineFor = (item) => {
    const id = resolveBackend(item)?.id || item.id;
    return cart.items?.find(
      (line) =>
        !line.options?.length &&
        (line.menuItemId === id ||
          line.menuItem?.id === id ||
          line.menuItem?.name === item.name)
    );
  };

  const addToCart = async (item) => {
    if (addingId) return;
    setAddingId(item.id);
    try {
      const backend = resolveBackend(item);
      await addItem(
        {
          id: backend?.id || item.id,
          name: item.name,
          price: item.price,
          image: item.image,
          restaurant: RESTAURANT_PLACEHOLDER,
        },
        { quantity: 1 }
      );
      setLastAdded(item);
    } catch {
      // The cart toast already shows the error message.
    } finally {
      setAddingId(null);
    }
  };

  const scrollToCategories = () => {
    const el = document.getElementById("categories");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const pickCategory = (name) => {
    setActiveCategory(name);
    menuPreviewRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const filteredItems = MENU_ITEMS.filter(
    (item) => item.category === activeCategory
  );

  const popularItems = MENU_ITEMS.filter((item) => item.featured);

  return (
    <>
      <div className="quick-nav-bar">
        <div className="hero-quick-nav">
          {FEATURED_CATEGORIES.map((name, index) => (
            <button
              type="button"
              key={name}
              className={"hero-pill" + (activeCategory === name ? " is-active" : "")}
              style={{ animationDelay: index * 90 + "ms" }}
              onClick={() => pickCategory(name)}
            >
              <span className="hero-pill-dot" aria-hidden="true" />
              <span className="hero-pill-label">{name}</span>
            </button>
          ))}
        </div>
      </div>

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
            <button type="button" className="primary-btn hero-explore-btn" onClick={scrollToCategories}>
              EXPLORE FOOD <ArrowUpRight size={18} />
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
                src="/videos/hero-burger-loop-black-bg.mp4?v=3"
                poster="/images/hero-burger-poster.jpg?v=6"
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
                aria-hidden="true"
              />
            </div>
          </div>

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
          {FEATURED_CATEGORIES.filter((name) => name !== "Desserts").map((name) => (
            <button
              type="button"
              className={"category-card" + (activeCategory === name ? " is-active" : "")}
              key={name}
              onClick={() => pickCategory(name)}
            >
              <img src={CATEGORY_IMAGES[name]} alt={name} className="category-image" loading="lazy" />
              <div>
                <h3>{name}</h3>
              </div>
              <ArrowUpRight size={20} className="category-arrow" />
            </button>
          ))}
        </div>

        <div className="category-row2">
          <div className="category-card is-info">
            <div>
              <h3>Why Cravely</h3>
              <p>Hot, fresh food at your door in 30 minutes. Order in a few taps and pay cash on delivery.</p>
            </div>
          </div>

          <button
            type="button"
            className={"category-card" + (activeCategory === "Desserts" ? " is-active" : "")}
            onClick={() => pickCategory("Desserts")}
          >
            <img
              src={CATEGORY_IMAGES["Desserts"]}
              alt="Desserts"
              className="category-image"
              loading="lazy"
            />
            <div>
              <h3>Desserts</h3>
            </div>
            <ArrowUpRight size={20} className="category-arrow" />
          </button>

          <div className="category-card is-info">
            <div>
              <h3>Our Food</h3>
              <p>{MENU_ITEMS.length}+ dishes — burgers, pizza, fried chicken, drinks and desserts. Cooked to order, never reheated.</p>
            </div>
          </div>
        </div>

        <div className="menu-preview" ref={menuPreviewRef} style={{ marginTop: 40, scrollMarginTop: 96 }}>
          <div className="product-grid">
            {filteredItems.map((item, index) => (
              <article
                className="product-card"
                key={item.id}
                style={{ animationDelay: index * 45 + "ms" }}
              >
                <div className="product-image">
                  <Link to={`/product/${item.id}`} aria-label={`View ${item.name}`}>
                    <img
                      src={item.image}
                      alt={item.name}
                      loading={index < 4 ? "eager" : "lazy"}
                      fetchPriority={index < 4 ? "high" : "auto"}
                      decoding="async"
                    />
                  </Link>
                  <span className="product-price">{money(item.price)}</span>
                  <span className="product-shine" aria-hidden="true" />
                </div>
                <div className="product-info">
                  <h3>
                    <Link to={`/product/${item.id}`} style={{ color: "inherit", textDecoration: "none" }}>
                      {item.name}
                    </Link>
                  </h3>
                  <p>{item.description}</p>
                  {lineFor(item) ? (
                    <div className="product-qty">
                      <button
                        type="button"
                        disabled={busy}
                        aria-label={`Decrease ${item.name}`}
                        onClick={() => {
                          const line = lineFor(item);
                          if (line.quantity <= 1) removeItem(line.id);
                          else updateQuantity(line.id, line.quantity - 1);
                        }}
                      >
                        <Minus size={15} />
                      </button>
                      <span>{lineFor(item).quantity}</span>
                      <button
                        type="button"
                        disabled={busy || lineFor(item).quantity >= 30}
                        aria-label={`Increase ${item.name}`}
                        onClick={() => {
                          setLastAdded(item);
                          const line = lineFor(item);
                          updateQuantity(line.id, line.quantity + 1);
                        }}
                      >
                        <Plus size={15} />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="product-add"
                      disabled={addingId === item.id}
                      onClick={() => addToCart(item)}
                    >
                      {addingId === item.id ? "ADDING…" : "ADD TO CART"} <ArrowUpRight size={15} />
                    </button>
                  )}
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

        <div className="product-grid">
          {popularItems.map((item, index) => (
            <article
              className="product-card"
              key={item.id}
              style={{ animationDelay: index * 45 + "ms" }}
            >
              <div className="product-image">
                <Link to={`/product/${item.id}`} aria-label={`View ${item.name}`}>
                  <img
                    src={item.image}
                    alt={item.name}
                    loading={index < 4 ? "eager" : "lazy"}
                    fetchPriority={index < 4 ? "high" : "auto"}
                    decoding="async"
                  />
                </Link>
                <span className="product-price">{money(item.price)}</span>
                <span className="product-shine" aria-hidden="true" />
              </div>
              <div className="product-info">
                <h3>
                  <Link to={`/product/${item.id}`} style={{ color: "inherit", textDecoration: "none" }}>
                    {item.name}
                  </Link>
                </h3>
                                  <p>{item.description}</p>
                  <span className="product-category">{item.category}</span>
                  {lineFor(item) ? (
                    <div className="product-qty">
                      <button
                        type="button"
                        disabled={busy}
                        aria-label={`Decrease ${item.name}`}
                        onClick={() => {
                          const line = lineFor(item);
                          if (line.quantity <= 1) removeItem(line.id);
                          else updateQuantity(line.id, line.quantity - 1);
                        }}
                      >
                        <Minus size={15} />
                      </button>
                      <span>{lineFor(item).quantity}</span>
                      <button
                        type="button"
                        disabled={busy || lineFor(item).quantity >= 30}
                        aria-label={`Increase ${item.name}`}
                        onClick={() => {
                          setLastAdded(item);
                          const line = lineFor(item);
                          updateQuantity(line.id, line.quantity + 1);
                        }}
                      >
                        <Plus size={15} />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="product-add"
                      disabled={addingId === item.id}
                      onClick={() => addToCart(item)}
                    >
                      {addingId === item.id ? "ADDING…" : "ADD TO CART"} <ArrowUpRight size={15} />
                    </button>
                  )}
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
        <div className="how-grid home-how-grid">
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
        <div className="about-copy">
          <span className="section-kicker">THE CRAVELY EXPERIENCE</span>
          <h2>
            Good food.
            <br />
            <span>Great mood.</span>
          </h2>
          <p>Made for cravings that deserve more than ordinary.</p>
          <button type="button" className="primary-btn hero-explore-btn" onClick={scrollToCategories}>
            FIND YOUR FOOD <ArrowUpRight size={18} />
          </button>
        </div>

        <div className="about-video">
          <div className="about-video-glow" aria-hidden="true" />
          <video
            ref={aboutVideoRef}
            className="about-video-el"
            src="/videos/hero-burger-loop-black-bg.mp4?v=3"
            poster="/images/hero-burger-poster.jpg?v=6"
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            onCanPlay={(e) => e.currentTarget.play().catch(() => {})}
            aria-hidden="true"
          />
        </div>
      </section>

      {lastAdded && cart.itemCount > 0 ? (
        <button
          type="button"
          className="cart-bar"
          aria-label={`View cart, ${cart.itemCount} items, ${money(cart.subtotal)}`}
          onClick={() => setDrawerOpen(true)}
        >
          <img className="cart-bar-thumb" src={lastAdded.image} alt={lastAdded.name} />
          <div className="cart-bar-text">
            <strong>{lastAdded.name}</strong>
            <span>
              {cart.itemCount} item{cart.itemCount > 1 ? "s" : ""} · {money(cart.subtotal)}
            </span>
          </div>
          <span className="cart-bar-link">View cart</span>
        </button>
      ) : null}
    </>
  );
}

const RESTAURANT_PLACEHOLDER = { id: "cravely-kitchen", name: "CRAVELY Kitchen", slug: "cravely-kitchen" };
