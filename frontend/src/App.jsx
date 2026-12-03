
import { useEffect, useState } from "react";
import {
  Search,
  ShoppingBag,
  MapPin,
  ArrowUpRight,
  Star,
  Clock,
  Plus,
  Menu,
  X,
  Flame,
  ChevronRight,
} from "lucide-react";
import "./App.css";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

function App() {
  const [restaurants, setRestaurants] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    fetch(`${API}/api/restaurants`)
      .then((res) => res.json())
      .then((data) => setRestaurants(data.restaurants || []))
      .catch((err) => console.error("Restaurant API:", err))
      .finally(() => setLoading(false));
  }, []);

  const addToCart = (item) => {
    setCart((current) => {
      const existing = current.find((food) => food.id === item.id);
      if (existing) {
        return current.map((food) =>
          food.id === item.id
            ? { ...food, quantity: food.quantity + 1 }
            : food
        );
      }
      return [...current, { ...item, quantity: 1 }];
    });
  };

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <main className="cravely">
      <nav className="navbar">
        <a href="#" className="logo">
          CRA<span>VE</span>LY<span className="logo-dot">.</span>
        </a>

        <div className={`nav-links ${menuOpen ? "nav-active" : ""}`}>
          <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
          <a href="#restaurants" onClick={() => setMenuOpen(false)}>Restaurants</a>
          <a href="#categories" onClick={() => setMenuOpen(false)}>Categories</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
        </div>

        <div className="nav-actions">
          <button className="search-btn" aria-label="Search">
            <Search size={19} />
          </button>
          <button className="cart-btn" aria-label="Shopping cart">
            <ShoppingBag size={19} />
            <span>{totalItems}</span>
          </button>
          <button
            className="mobile-menu"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </nav>

      <section className="hero-section" id="home">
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
            Big flavors. Fresh ingredients. Unforgettable bites.
            Discover food worth breaking your routine for.
          </p>

          <div className="hero-buttons">
            <a href="#restaurants" className="primary-btn">
              EXPLORE FOOD <ArrowUpRight size={18} />
            </a>
            <a href="#categories" className="secondary-btn">
              OUR MENU <ChevronRight size={17} />
            </a>
          </div>

          <div className="hero-stats">
            <div>
              <strong>01</strong>
              <span>FRESH FOOD</span>
            </div>
            <div>
              <strong>02</strong>
              <span>BIG FLAVORS</span>
            </div>
            <div>
              <strong>03</strong>
              <span>FAST SERVICE</span>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-glow" />
          <div className="hero-image-wrap">
            <img
              src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1000&q=90"
              alt="Gourmet cheeseburger"
              className="hero-food"
            />
          </div>
          <div className="floating-tag tag-top">
            <Flame size={16} /> HOT & FRESH
          </div>
          <div className="floating-tag tag-bottom">
            <Star size={15} fill="currentColor" /> MADE TO CRAVE
          </div>
          <div className="hero-number">01 / 04</div>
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
            <h2>Explore <span>Categories</span></h2>
          </div>
          <p>Find your next favorite bite.</p>
        </div>

        <div className="category-grid">
         {[
  {
    name: "Burgers",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=300&q=85",
    count: "12+ ITEMS",
  },
  {
    name: "Pizza",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=300&q=85",
    count: "08+ ITEMS",
  },
  {
    name: "Fried Chicken",
    image: "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=300&q=85",
    count: "10+ ITEMS",
  },
  {
    name: "Cold Drinks",
    image: "https://images.unsplash.com/photo-1544145945-f90425340c7e?w=300&q=85",
    count: "15+ ITEMS",
  },
].map((category) => (
            <a href="#restaurants" className="category-card" key={category.name}>
             <img
  src={category.image}
  alt={category.name}
  className="category-image"
/>
              <div>
                <h3>{category.name}</h3>
                <span>{category.count}</span>
              </div>
              <ArrowUpRight size={20} className="category-arrow" />
            </a>
          ))}
        </div>
      </section>

      <section className="restaurants-section" id="restaurants">
        <div className="section-heading">
          <div>
            <span className="section-kicker">DISCOVER YOUR NEXT FAVORITE</span>
            <h2>Popular <span>Restaurants</span></h2>
          </div>
          <span className="live-label">
            <span className="live-dot" /> CONNECTED TO CRAVELY
          </span>
        </div>

        {loading ? (
          <p className="empty-message">Loading restaurants...</p>
        ) : restaurants.length === 0 ? (
          <p className="empty-message">
            No restaurants available right now.
          </p>
        ) : (
          <div className="restaurant-grid">
            {restaurants.map((restaurant) => (
              <article className="restaurant-card" key={restaurant.id}>
                <div className="restaurant-image">
                  <img
                    src={
                      restaurant.image ||
                      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=700&q=85"
                    }
                    alt={restaurant.name}
                  />
                  <span className="restaurant-status">OPEN</span>
                </div>
                <div className="restaurant-info">
                  <div className="restaurant-title">
                    <h3>{restaurant.name}</h3>
                    <span><Star size={14} fill="currentColor" /> 4.8</span>
                  </div>
                  <p>{restaurant.description || "Fresh food, made with love."}</p>
                  <div className="restaurant-meta">
                    <span><MapPin size={14} /> {restaurant.city}</span>
                    <span><Clock size={14} /> 25–40 min</span>
                  </div>

                  {restaurant.menuItems?.length > 0 && (
                    <div className="menu-preview">
                      {restaurant.menuItems.slice(0, 3).map((item) => (
                        <div className="menu-item" key={item.id}>
                          <div>
                            <strong>{item.name}</strong>
                            <span>Rs. {item.price}</span>
                          </div>
                          <button
                            onClick={() => addToCart(item)}
                            aria-label={`Add ${item.name} to cart`}
                          >
                            <Plus size={17} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="about-section" id="about">
        <span className="section-kicker">THE CRAVELY EXPERIENCE</span>
        <h2>Good food.<br /><span>Great mood.</span></h2>
        <p>Made for cravings that deserve more than ordinary.</p>
        <a href="#restaurants" className="primary-btn">
          FIND YOUR FOOD <ArrowUpRight size={18} />
        </a>
      </section>

      <footer className="footer">
        <a href="#" className="logo">CRA<span>VE</span>LY<span className="logo-dot">.</span></a>
        <p>© 2026 CRAVELY. MADE FOR FOOD LOVERS.</p>
        <span>PAKISTAN 🇵🇰</span>
      </footer>

      {totalItems > 0 && (
        <div className="cart-summary">
          <ShoppingBag size={18} />
          <span>{totalItems} items in cart</span>
          <strong>
            Rs. {cart.reduce((sum, item) => sum + item.price * item.quantity, 0)}
          </strong>
        </div>
      )}
    </main>
  );
}

export default App;
