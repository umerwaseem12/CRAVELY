import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Bike,
  Clock,
  Heart,
  MapPin,
  Minus,
  Phone,
  Plus,
  Star,
  Store,
} from "lucide-react";
import Modal from "../components/ui/Modal";
import StarRating from "../components/ui/StarRating";
import { Loader } from "../components/ui/Loader";
import { api } from "../lib/api";
import { money } from "../lib/format";
import { SITE_URL, absoluteUrl, breadcrumbLd, useSeo } from "../lib/seo";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function RestaurantDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addItem, busy } = useCart();

  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [selectedItem, setSelectedItem] = useState(null);
  const [choices, setChoices] = useState({});
  const [quantity, setQuantity] = useState(1);
  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewStatus, setReviewStatus] = useState("");

  const hasRating = restaurant && Number(restaurant.ratingCount) > 0 && Number(restaurant.rating) > 0;
  useSeo({
    title: restaurant?.name
      ? `${restaurant.name} — Food Delivery in Karachi`
      : error
        ? "Restaurant Not Found"
        : "Restaurant",
    description: restaurant?.description
      ? `${restaurant.description} Order online with cash on delivery in Karachi.`
      : undefined,
    path: `/restaurant/${slug}`,
    image: restaurant?.coverImage || restaurant?.image ? absoluteUrl(restaurant.coverImage || restaurant.image) : undefined,
    imageAlt: restaurant?.name ? `${restaurant.name} in Karachi` : undefined,
    noindex: !!error,
    jsonLd:
      restaurant && !error
        ? [
            {
              "@context": "https://schema.org",
              "@type": "Restaurant",
              "@id": `${SITE_URL}/restaurant/${slug}#restaurant`,
              name: restaurant.name,
              description: restaurant.description || undefined,
              url: `${SITE_URL}/restaurant/${slug}`,
              image: restaurant.coverImage || restaurant.image
                ? [absoluteUrl(restaurant.coverImage || restaurant.image)]
                : undefined,
              servesCuisine: restaurant.cuisine
                ? String(restaurant.cuisine).split(",").map((c) => c.trim()).filter(Boolean)
                : undefined,
              telephone: restaurant.phone || undefined,
              priceRange: "Rs 200 - Rs 2500",
              address: {
                "@type": "PostalAddress",
                streetAddress: restaurant.address || undefined,
                addressLocality: restaurant.city || "Karachi",
                addressRegion: "Sindh",
                addressCountry: "PK",
              },
              hasMenu: `${SITE_URL}/#categories`,
              aggregateRating: hasRating
                ? {
                    "@type": "AggregateRating",
                    ratingValue: Number(restaurant.rating),
                    reviewCount: Number(restaurant.ratingCount),
                  }
                : undefined,
            },
            breadcrumbLd([
              { name: "Home", path: "/" },
              { name: restaurant.name, path: `/restaurant/${slug}` },
            ]),
          ]
        : null,
  });

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api.get(`/api/restaurants/${slug}`);
      setRestaurant(data.restaurant);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    load();
  }, [load, user?.id]);

  const categories = useMemo(() => {
    if (!restaurant) return [];
    const names = new Set(restaurant.menuItems.map((item) => item.category?.name).filter(Boolean));
    return [...names];
  }, [restaurant]);

  const visibleItems = useMemo(() => {
    if (!restaurant) return [];
    if (activeCategory === "all") return restaurant.menuItems;
    return restaurant.menuItems.filter((item) => item.category?.name === activeCategory);
  }, [restaurant, activeCategory]);

  function openItem(item) {
    setSelectedItem(item);
    setQuantity(1);
    setActionError("");
    const initial = {};
    item.customizationGroups?.forEach((group) => {
      initial[group.id] = [];
    });
    setChoices(initial);
  }

  function toggleOption(group, option) {
    setChoices((current) => {
      const picked = current[group.id] || [];
      if (group.type === "SINGLE") {
        return { ...current, [group.id]: [option.id] };
      }
      return {
        ...current,
        [group.id]: picked.includes(option.id)
          ? picked.filter((id) => id !== option.id)
          : [...picked, option.id].slice(0, group.maxSelect),
      };
    });
  }

  const selectedOptions = useMemo(() => {
    if (!selectedItem) return [];
    const options = [];
    selectedItem.customizationGroups?.forEach((group) => {
      const picked = choices[group.id] || [];
      group.options.forEach((option) => {
        if (picked.includes(option.id)) options.push(option);
      });
    });
    return options;
  }, [selectedItem, choices]);

  const modalUnitPrice =
    (selectedItem?.price || 0) +
    selectedOptions.reduce((sum, option) => sum + option.priceDelta, 0);

  async function confirmAdd() {
    setActionError("");
    const missing = selectedItem.customizationGroups?.find(
      (group) => group.isRequired && (choices[group.id] || []).length === 0
    );
    if (missing) {
      setActionError(`Please choose ${missing.name.toLowerCase()}`);
      return;
    }

    try {
      await addItem(selectedItem, { quantity, options: selectedOptions });
      setSelectedItem(null);
      setNotice(`${selectedItem.name} added to your cart`);
      setTimeout(() => setNotice(""), 2500);
    } catch (err) {
      setActionError(err.message);
    }
  }

  async function toggleFavorite() {
    if (!user) {
      navigate(`/login?next=${encodeURIComponent(`/restaurant/${slug}`)}`);
      return;
    }
    try {
      const result = await api.post("/api/favorites/toggle", { restaurantId: restaurant.id });
      setRestaurant((current) => ({ ...current, isFavorite: result.favorited }));
    } catch (err) {
      setActionError(err.message);
    }
  }

  async function submitReview(event) {
    event.preventDefault();
    setReviewStatus("");
    try {
      await api.post(`/api/restaurants/${restaurant.id}/reviews`, {
        rating: reviewRating,
        comment: reviewComment,
      });
      setReviewComment("");
      setReviewStatus("Thanks! Your review is live.");
      load();
    } catch (err) {
      setReviewStatus(err.message);
    }
  }

  if (loading) return <Loader label="Loading restaurant…" />;

  if (error) {
    return (
      <div className="page narrow">
        <div className="empty-state">
          <h3>Restaurant unavailable</h3>
          <p>{error}</p>
          <Link to="/restaurants" className="btn btn-primary">
            Browse restaurants
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page restaurant-page">
      {notice ? <div className="toast">{notice}</div> : null}

      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to="/restaurants">Restaurants</Link>
        <span>/</span>
        <span>{restaurant.name}</span>
      </nav>

      <header className="restaurant-hero">
        <img src={restaurant.coverImage || restaurant.image} alt="" className="restaurant-cover" />
        <div className="restaurant-hero-body">
          <div className="restaurant-hero-title">
            <img src={restaurant.image} alt={restaurant.name} className="restaurant-thumb" />
            <div>
              <div className="badge-row">
                <span className={`badge ${restaurant.isOpen ? "success" : "danger"}`}>
                  {restaurant.isOpen ? "Open now" : "Closed"}
                </span>
                <span className="badge ghost">{restaurant.priceRange || "$$"}</span>
              </div>
              <h1>{restaurant.name}</h1>
              <p>{restaurant.cuisine}</p>
            </div>
          </div>

          <div className="restaurant-hero-actions">
            <button
              type="button"
              className={`btn btn-ghost ${restaurant.isFavorite ? "is-active" : ""}`}
              onClick={toggleFavorite}
            >
              <Heart size={16} fill={restaurant.isFavorite ? "currentColor" : "none"} />
              {restaurant.isFavorite ? "Saved" : "Save"}
            </button>
          </div>
        </div>
      </header>

      <div className="restaurant-facts">
        <span>
          <Star size={16} fill="currentColor" />
          {restaurant.ratingCount ? `${restaurant.ratingAvg.toFixed(1)} (${restaurant.ratingCount})` : "New"}
        </span>
        <span>
          <Clock size={16} /> {restaurant.deliveryEstimate}
        </span>
        <span>
          <Bike size={16} /> Delivery {money(restaurant.deliveryFee)}
        </span>
        <span>
          <Store size={16} /> Min. order {money(restaurant.minOrder)}
        </span>
        <span>
          <MapPin size={16} /> {restaurant.address}
        </span>
        {restaurant.phone ? (
          <span>
            <Phone size={16} /> {restaurant.phone}
          </span>
        ) : null}
      </div>

      <div className="restaurant-body">
        <section className="menu-column">
          <div className="section-heading compact">
            <div>
              <span className="section-kicker">THE MENU</span>
              <h2>Order something good</h2>
            </div>
          </div>

          <div className="chip-row">
            <button
              type="button"
              className={`chip ${activeCategory === "all" ? "is-active" : ""}`}
              onClick={() => setActiveCategory("all")}
            >
              All ({restaurant.menuItems.length})
            </button>
            {categories.map((name) => (
              <button
                type="button"
                key={name}
                className={`chip ${activeCategory === name ? "is-active" : ""}`}
                onClick={() => setActiveCategory(name)}
              >
                {name}
              </button>
            ))}
          </div>

          <div className="menu-grid">
            {visibleItems.map((item) => (
              <article className="menu-card" key={item.id}>
                <img src={item.image} alt={item.name} loading="lazy" />
                <div className="menu-card-body">
                  <h3>{item.name}</h3>
                  <p>{item.description}</p>
                  <div className="menu-card-foot">
                    <strong>{money(item.price)}</strong>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => openItem(item)}
                    >
                      <Plus size={14} /> Add
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {visibleItems.length === 0 ? (
            <div className="empty-state">
              <h3>Nothing in this category yet</h3>
            </div>
          ) : null}
        </section>

        <aside className="reviews-column">
          <div className="section-heading compact">
            <div>
              <span className="section-kicker">REVIEWS</span>
              <h2>
                {restaurant.ratingCount ? restaurant.ratingAvg.toFixed(1) : "New"}{" "}
                <Star size={18} fill="currentColor" className="inline-star" />
              </h2>
              <p className="page-sub">{restaurant.ratingCount} verified review(s)</p>
            </div>
          </div>

          {user ? (
            <form className="review-form" onSubmit={submitReview}>
              <label>
                Your rating
                <StarRating value={reviewRating} onChange={setReviewRating} />
              </label>
              <label>
                Your review
                <textarea
                  rows={3}
                  value={reviewComment}
                  onChange={(event) => setReviewComment(event.target.value)}
                  placeholder="How was the food and delivery?"
                  maxLength={1000}
                />
              </label>
              <button type="submit" className="btn btn-primary btn-sm">
                Post review
              </button>
              {reviewStatus ? <p className="form-note">{reviewStatus}</p> : null}
              <p className="form-hint">Only delivered orders can be reviewed.</p>
            </form>
          ) : (
            <p className="form-hint">
              <Link to="/login">Sign in</Link> to review this restaurant after ordering.
            </p>
          )}

          <ul className="review-list">
            {restaurant.reviews.map((review) => (
              <li key={review.id}>
                <div className="review-head">
                  <strong>{review.user.name}</strong>
                  <span className="star-rating">
                    <Star size={12} fill="currentColor" /> {review.rating}
                  </span>
                </div>
                {review.comment ? <p>{review.comment}</p> : null}
              </li>
            ))}
            {restaurant.reviews.length === 0 ? (
              <li className="muted">No reviews yet — be the first after your order.</li>
            ) : null}
          </ul>
        </aside>
      </div>

      <Modal
        open={Boolean(selectedItem)}
        title={selectedItem?.name || ""}
        onClose={() => setSelectedItem(null)}
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setSelectedItem(null)}>
              Cancel
            </button>
            <button type="button" className="btn btn-primary" onClick={confirmAdd} disabled={busy}>
              Add {money(modalUnitPrice * quantity)}
            </button>
          </>
        }
      >
        {selectedItem ? (
          <div className="item-modal">
            <img src={selectedItem.image} alt={selectedItem.name} />
            <p>{selectedItem.description}</p>
            <strong className="item-price">{money(selectedItem.price)}</strong>

            {selectedItem.customizationGroups?.map((group) => (
              <fieldset key={group.id} className="option-group">
                <legend>
                  {group.name}
                  {group.isRequired ? <em> · required</em> : null}
                  <span>
                    {group.type === "SINGLE" ? "Choose 1" : `Choose up to ${group.maxSelect}`}
                  </span>
                </legend>
                {group.options.map((option) => (
                  <label key={option.id} className="option-row">
                    <input
                      type={group.type === "SINGLE" ? "radio" : "checkbox"}
                      name={group.id}
                      checked={(choices[group.id] || []).includes(option.id)}
                      onChange={() => toggleOption(group, option)}
                    />
                    <span>{option.name}</span>
                    {option.priceDelta ? <strong>+ {money(option.priceDelta)}</strong> : null}
                  </label>
                ))}
              </fieldset>
            ))}

            <div className="qty-row">
              <span>Quantity</span>
              <div className="qty">
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                  aria-label="Decrease quantity"
                >
                  <Minus size={13} />
                </button>
                <span>{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.min(30, value + 1))}
                  aria-label="Increase quantity"
                >
                  <Plus size={13} />
                </button>
              </div>
            </div>

            {actionError ? <p className="form-error">{actionError}</p> : null}
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
