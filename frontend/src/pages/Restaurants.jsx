import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Bike, Clock, MapPin, Search, SlidersHorizontal, Star, X } from "lucide-react";
import { api, queryString } from "../lib/api";
import { money } from "../lib/format";
import { Loader } from "../components/ui/Loader";

const SORTS = [
  { value: "popular", label: "Most popular" },
  { value: "rating", label: "Highest rated" },
  { value: "delivery", label: "Fastest delivery" },
  { value: "newest", label: "Newest" },
  { value: "name", label: "A–Z" },
];

const CATEGORIES = [
  "Burgers",
  "Pizza",
  "Fried Chicken",
  "BBQ",
  "Biryani",
  "Pakistani Food",
  "Sandwiches",
  "Desserts",
  "Cold Drinks",
];

export default function Restaurants() {
  const [params, setParams] = useSearchParams();
  const initialQ = params.get("q") || "";
  const [search, setSearch] = useState(initialQ);
  const [debounced, setDebounced] = useState(initialQ);
  const [city, setCity] = useState(params.get("city") || "");
  const [category, setCategory] = useState(params.get("category") || "");
  const [sort, setSort] = useState(params.get("sort") || "popular");
  const [minRating, setMinRating] = useState("");
  const [maxFee, setMaxFee] = useState("");
  const [cities, setCities] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const firstLoad = useRef(true);

  useEffect(() => {
    api
      .get("/api/restaurants/cities", { auth: false })
      .then((data) => setCities(data.cities || []))
      .catch(() => setCities([]));
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(search.trim()), 350);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [debounced, city, category, sort, minRating, maxFee]);

  const fetchRestaurants = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api.get(
        `/api/restaurants${queryString({
          q: debounced,
          city,
          category,
          sort,
          minRating: minRating || undefined,
          maxDeliveryFee: maxFee || undefined,
          page,
          limit: 9,
        })}`,
        { auth: false }
      );
      setRestaurants((current) => (page === 1 ? data.restaurants : [...current, ...data.restaurants]));
      setMeta(data.meta);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [debounced, city, category, sort, minRating, maxFee, page]);

  useEffect(() => {
    fetchRestaurants();
  }, [fetchRestaurants]);

  useEffect(() => {
    if (firstLoad.current) {
      firstLoad.current = false;
      return;
    }
    const next = new URLSearchParams();
    if (debounced) next.set("q", debounced);
    if (city) next.set("city", city);
    if (category) next.set("category", category);
    if (sort !== "popular") next.set("sort", sort);
    setParams(next, { replace: true });
  }, [debounced, city, category, sort, setParams]);

  const activeFilters = useMemo(
    () => [city, category, minRating, maxFee].filter(Boolean).length,
    [city, category, minRating, maxFee]
  );

  function resetFilters() {
    setCity("");
    setCategory("");
    setMinRating("");
    setMaxFee("");
    setSort("popular");
  }

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <span className="section-kicker">DISCOVER YOUR NEXT FAVORITE</span>
          <h1>
            All <span>Restaurants</span>
          </h1>
          <p className="page-sub">
            {meta ? `${meta.total} restaurant${meta.total === 1 ? "" : "s"} delivering now` : "Loading restaurants…"}
          </p>
        </div>
        <button
          type="button"
          className="btn btn-ghost filters-toggle"
          onClick={() => setFiltersOpen((open) => !open)}
        >
          <SlidersHorizontal size={16} />
          Filters {activeFilters ? `(${activeFilters})` : ""}
        </button>
      </header>

      <div className="search-bar">
        <Search size={18} aria-hidden="true" />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search restaurants, dishes or cuisines…"
          aria-label="Search restaurants"
        />
        {search ? (
          <button type="button" className="icon-btn" onClick={() => setSearch("")} aria-label="Clear search">
            <X size={16} />
          </button>
        ) : null}
      </div>

      <div className={`filter-panel ${filtersOpen ? "is-open" : ""}`}>
        <label>
          City
          <select value={city} onChange={(event) => setCity(event.target.value)}>
            <option value="">All cities</option>
            {cities.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </label>

        <label>
          Minimum rating
          <select value={minRating} onChange={(event) => setMinRating(event.target.value)}>
            <option value="">Any rating</option>
            <option value="4.5">4.5+</option>
            <option value="4">4.0+</option>
            <option value="3">3.0+</option>
          </select>
        </label>

        <label>
          Delivery fee
          <select value={maxFee} onChange={(event) => setMaxFee(event.target.value)}>
            <option value="">Any fee</option>
            <option value="99">Under Rs. 100</option>
            <option value="150">Under Rs. 150</option>
            <option value="250">Under Rs. 250</option>
          </select>
        </label>

        <label>
          Sort by
          <select value={sort} onChange={(event) => setSort(event.target.value)}>
            {SORTS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        {activeFilters ? (
          <button type="button" className="link-btn" onClick={resetFilters}>
            Clear filters
          </button>
        ) : null}
      </div>

      <div className="chip-row">
        <button
          type="button"
          className={`chip ${category === "" ? "is-active" : ""}`}
          onClick={() => setCategory("")}
        >
          All food
        </button>
        {CATEGORIES.map((name) => (
          <button
            type="button"
            key={name}
            className={`chip ${category === name ? "is-active" : ""}`}
            onClick={() => setCategory(category === name ? "" : name)}
          >
            {name}
          </button>
        ))}
      </div>

      {error ? (
        <div className="empty-state">
          <h3>Could not load restaurants</h3>
          <p>{error}</p>
          <button type="button" className="btn btn-primary" onClick={fetchRestaurants}>
            Retry
          </button>
        </div>
      ) : loading && page === 1 ? (
        <Loader label="Finding restaurants…" />
      ) : restaurants.length === 0 ? (
        <div className="empty-state">
          <h3>No restaurants match these filters</h3>
          <p>Try a different city, category or search term.</p>
          <button type="button" className="btn btn-ghost" onClick={resetFilters}>
            Reset filters
          </button>
        </div>
      ) : (
        <>
          <div className="restaurant-grid">
            {restaurants.map((restaurant) => (
              <Link key={restaurant.id} to={`/restaurant/${restaurant.slug}`} className="restaurant-card">
                <div className="restaurant-image">
                  <img src={restaurant.image} alt={restaurant.name} loading="lazy" />
                  <span className={`restaurant-status ${restaurant.isOpen ? "" : "closed"}`}>
                    {restaurant.isOpen ? "OPEN" : "CLOSED"}
                  </span>
                </div>
                <div className="restaurant-info">
                  <div className="restaurant-title">
                    <h3>{restaurant.name}</h3>
                    <span className="star-rating">
                      <Star size={14} fill="currentColor" />
                      {restaurant.ratingCount ? restaurant.ratingAvg.toFixed(1) : "New"}
                    </span>
                  </div>
                  <p className="restaurant-cuisine">{restaurant.cuisine}</p>
                  <div className="restaurant-meta">
                    <span>
                      <MapPin size={14} /> {restaurant.area || restaurant.city}
                    </span>
                    <span>
                      <Clock size={14} /> {restaurant.deliveryEstimate}
                    </span>
                    <span>
                      <Bike size={14} /> {money(restaurant.deliveryFee)}
                    </span>
                  </div>
                  <div className="restaurant-foot">
                    <span>{restaurant.counts?.menuItems ?? 0} items</span>
                    <span>Min. {money(restaurant.minOrder)}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {meta && meta.page < meta.totalPages ? (
            <div className="load-more">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setPage((value) => value + 1)}
                disabled={loading}
              >
                {loading ? "Loading…" : "Load more restaurants"}
              </button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
