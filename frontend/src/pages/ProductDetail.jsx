import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../lib/api";
import { ArrowLeft, ArrowUpRight, Minus, Plus } from "lucide-react";
import { ITEM_ADDONS, MENU_ITEMS, money } from "../lib/format";
import { useCart } from "../context/CartContext";
import { useSeo } from "../lib/seo";

const RESTAURANT_PLACEHOLDER = { id: "cravely-kitchen", name: "CRAVELY Kitchen", slug: "cravely-kitchen" };

const BEEF_ADDONS = [
  { id: "extra-patty", name: "Extra patty", priceDelta: 250 },
  { id: "extra-cheese", name: "Extra cheese", priceDelta: 120 },
  { id: "beef-bacon", name: "Beef bacon", priceDelta: 180 },
  { id: "jalapenos", name: "Jalapeños", priceDelta: 80 },
  { id: "fried-egg", name: "Fried egg", priceDelta: 90 },
];
const CHICKEN_ADDONS = [
  { id: "extra-chicken-patty", name: "Extra chicken patty", priceDelta: 220 },
  { id: "extra-cheese", name: "Extra cheese", priceDelta: 120 },
  { id: "jalapenos", name: "Jalapeños", priceDelta: 80 },
  { id: "fried-egg", name: "Fried egg", priceDelta: 90 },
];
const VEGGIE_ADDONS = [
  { id: "extra-cheese", name: "Extra cheese", priceDelta: 120 },
  { id: "jalapenos", name: "Jalapeños", priceDelta: 80 },
  { id: "fried-egg", name: "Fried egg", priceDelta: 90 },
];
const PIZZA_ADDONS = [
  { id: "extra-cheese", name: "Extra cheese", priceDelta: 150 },
  { id: "extra-pepperoni", name: "Extra pepperoni", priceDelta: 200 },
  { id: "jalapenos", name: "Jalapeños", priceDelta: 80 },
];

const _UNUSED_ADDONS_BY_ITEM = {
  b1: [
    { id: "extra-patty", name: "Extra beef patty", priceDelta: 250 },
    { id: "extra-cheddar", name: "Extra cheddar", priceDelta: 120 },
    { id: "beef-bacon", name: "Beef bacon", priceDelta: 180 },
    { id: "fried-egg", name: "Fried egg", priceDelta: 90 },
    { id: "extra-pickles", name: "Extra pickles", priceDelta: 60 },
    { id: "extra-onions", name: "Extra onions", priceDelta: 40 },
  ],
  b2: [
    { id: "extra-chicken-patty", name: "Extra chicken patty", priceDelta: 220 },
    { id: "extra-slaw", name: "Extra slaw", priceDelta: 80 },
    { id: "extra-pickles", name: "Extra pickles", priceDelta: 60 },
    { id: "extra-hot-sauce", name: "Extra hot sauce", priceDelta: 50 },
    { id: "fried-egg", name: "Fried egg", priceDelta: 90 },
    { id: "extra-cheese", name: "Extra cheese", priceDelta: 120 },
  ],
  b3: [
    { id: "extra-patty", name: "Extra beef patty", priceDelta: 250 },
    { id: "extra-swiss", name: "Extra Swiss cheese", priceDelta: 130 },
    { id: "extra-mushrooms", name: "Extra mushrooms", priceDelta: 100 },
    { id: "extra-truffle-mayo", name: "Extra truffle mayo", priceDelta: 70 },
    { id: "fried-egg", name: "Fried egg", priceDelta: 90 },
  ],
  b4: [
    { id: "extra-patty", name: "Extra beef patty", priceDelta: 250 },
    { id: "extra-bacon", name: "Extra beef bacon", priceDelta: 180 },
    { id: "extra-bbq-sauce", name: "Extra BBQ sauce", priceDelta: 60 },
    { id: "extra-onion-rings", name: "Extra onion rings", priceDelta: 120 },
    { id: "extra-cheese", name: "Extra cheese", priceDelta: 120 },
    { id: "fried-egg", name: "Fried egg", priceDelta: 90 },
  ],
  b5: [
    { id: "extra-chicken-fillet", name: "Extra chicken fillet", priceDelta: 220 },
    { id: "extra-cheese", name: "Extra cheese", priceDelta: 120 },
    { id: "extra-lettuce", name: "Extra lettuce", priceDelta: 40 },
    { id: "extra-honey-mustard", name: "Extra honey mustard", priceDelta: 50 },
    { id: "fried-egg", name: "Fried egg", priceDelta: 90 },
    { id: "jalapenos", name: "Jalapeños", priceDelta: 80 },
  ],
  b6: [
    { id: "extra-patty", name: "Extra beef patty", priceDelta: 250 },
    { id: "extra-chilli-garlic-mayo", name: "Extra chilli garlic mayo", priceDelta: 60 },
    { id: "extra-pickled-onions", name: "Extra pickled onions", priceDelta: 50 },
    { id: "extra-mint-chutney", name: "Extra mint chutney", priceDelta: 50 },
    { id: "fried-egg", name: "Fried egg", priceDelta: 90 },
    { id: "extra-cheese", name: "Extra cheese", priceDelta: 120 },
  ],
  b7: [
    { id: "extra-patty", name: "Extra beef patty", priceDelta: 250 },
    { id: "extra-swiss", name: "Extra Swiss cheese", priceDelta: 130 },
    { id: "extra-mushrooms", name: "Extra mushrooms", priceDelta: 100 },
    { id: "garlic-mayo", name: "Garlic mayo", priceDelta: 60 },
    { id: "fried-egg", name: "Fried egg", priceDelta: 90 },
  ],
  b8: [
    { id: "extra-patty", name: "Extra beef patty", priceDelta: 250 },
    { id: "extra-cheddar", name: "Extra cheddar", priceDelta: 120 },
    { id: "beef-bacon", name: "Beef bacon", priceDelta: 180 },
    { id: "fried-egg", name: "Fried egg", priceDelta: 90 },
    { id: "extra-house-sauce", name: "Extra house sauce", priceDelta: 50 },
  ],
  b9: [
    { id: "extra-veggie-patty", name: "Extra veggie patty", priceDelta: 200 },
    { id: "extra-cheese", name: "Extra cheese", priceDelta: 120 },
    { id: "extra-lettuce", name: "Extra lettuce", priceDelta: 40 },
    { id: "extra-tomato", name: "Extra tomato", priceDelta: 40 },
    { id: "garlic-mayo", name: "Garlic mayo", priceDelta: 50 },
    { id: "jalapenos", name: "Jalapeños", priceDelta: 80 },
  ],
  b10: [
    { id: "extra-patty", name: "Extra beef patty", priceDelta: 250 },
    { id: "extra-jalapenos", name: "Extra jalapeños", priceDelta: 80 },
    { id: "extra-pepper-jack", name: "Extra pepper jack", priceDelta: 130 },
    { id: "extra-chipotle", name: "Extra chipotle sauce", priceDelta: 60 },
    { id: "fried-egg", name: "Fried egg", priceDelta: 90 },
    { id: "beef-bacon", name: "Beef bacon", priceDelta: 180 },
  ],
  p1: [
    { id: "extra-chicken-tikka", name: "Extra chicken tikka", priceDelta: 200 },
    { id: "extra-mozzarella", name: "Extra mozzarella", priceDelta: 150 },
    { id: "extra-red-onion", name: "Extra red onion", priceDelta: 60 },
    { id: "jalapenos", name: "Jalapeños", priceDelta: 80 },
    { id: "extra-coriander", name: "Extra coriander", priceDelta: 40 },
  ],
  p2: [
    { id: "extra-mozzarella", name: "Extra mozzarella", priceDelta: 150 },
    { id: "extra-basil", name: "Extra basil", priceDelta: 50 },
    { id: "extra-tomato-sauce", name: "Extra tomato sauce", priceDelta: 60 },
    { id: "olives", name: "Olives", priceDelta: 80 },
    { id: "jalapenos", name: "Jalapeños", priceDelta: 80 },
    { id: "mushrooms", name: "Mushrooms", priceDelta: 90 },
  ],
  p3: [
    { id: "extra-pepperoni", name: "Extra beef pepperoni", priceDelta: 200 },
    { id: "extra-mozzarella", name: "Extra mozzarella", priceDelta: 150 },
    { id: "jalapenos", name: "Jalapeños", priceDelta: 80 },
    { id: "olives", name: "Olives", priceDelta: 80 },
    { id: "extra-oregano", name: "Extra oregano", priceDelta: 40 },
    { id: "beef-bacon", name: "Beef bacon", priceDelta: 180 },
  ],
  p4: [
    { id: "extra-bbq-chicken", name: "Extra BBQ chicken", priceDelta: 200 },
    { id: "extra-bbq-sauce", name: "Extra BBQ sauce", priceDelta: 60 },
    { id: "extra-mozzarella", name: "Extra mozzarella", priceDelta: 150 },
    { id: "extra-red-onion", name: "Extra red onion", priceDelta: 60 },
    { id: "jalapenos", name: "Jalapeños", priceDelta: 80 },
  ],
  p5: [
    { id: "extra-mozzarella", name: "Extra mozzarella", priceDelta: 150 },
    { id: "extra-bell-peppers", name: "Extra bell peppers", priceDelta: 70 },
    { id: "olives", name: "Olives", priceDelta: 80 },
    { id: "mushrooms", name: "Mushrooms", priceDelta: 90 },
    { id: "jalapenos", name: "Jalapeños", priceDelta: 80 },
    { id: "extra-onion", name: "Extra onion", priceDelta: 50 },
  ],
  p6: [
    { id: "extra-mozzarella", name: "Extra mozzarella", priceDelta: 150 },
    { id: "extra-cheddar", name: "Extra cheddar", priceDelta: 120 },
    { id: "extra-parmesan", name: "Extra parmesan", priceDelta: 120 },
    { id: "extra-gorgonzola", name: "Extra gorgonzola", priceDelta: 130 },
    { id: "jalapenos", name: "Jalapeños", priceDelta: 80 },
    { id: "olives", name: "Olives", priceDelta: 80 },
  ],
  p7: [
    { id: "extra-peri-peri-chicken", name: "Extra peri peri chicken", priceDelta: 200 },
    { id: "extra-jalapenos", name: "Extra jalapeños", priceDelta: 80 },
    { id: "extra-mozzarella", name: "Extra mozzarella", priceDelta: 150 },
    { id: "extra-peri-peri-sauce", name: "Extra peri peri sauce", priceDelta: 60 },
    { id: "olives", name: "Olives", priceDelta: 80 },
  ],
  p8: [
    { id: "extra-beef", name: "Extra beef", priceDelta: 200 },
    { id: "extra-chicken", name: "Extra chicken", priceDelta: 200 },
    { id: "extra-pepperoni", name: "Extra pepperoni", priceDelta: 200 },
    { id: "extra-sausage", name: "Extra sausage", priceDelta: 180 },
    { id: "extra-mozzarella", name: "Extra mozzarella", priceDelta: 150 },
    { id: "jalapenos", name: "Jalapeños", priceDelta: 80 },
  ],
};

function addonsFor(item) {
  if (!item) return [];
  if (ITEM_ADDONS[item.id]) return ITEM_ADDONS[item.id];
  if (item.category === "Fried Chicken") return [
    { id: "extra-dip", name: "Extra dip", priceDelta: 60 },
    { id: "extra-spicy", name: "Extra spicy", priceDelta: 40 },
  ];
  return [];
}

export default function ProductDetail() {
  const { id } = useParams();
  const item = MENU_ITEMS.find((m) => m.id === id);
  const { cart, addItem, updateQuantity, removeItem, busy } = useCart();
  const [qty, setQty] = useState(1);
  const [addonQty, setAddonQty] = useState({});
  const [backendMap, setBackendMap] = useState({});

  useSeo({
    title: item ? `${item.name} — Order Online in Karachi` : "Menu item",
    description: item
      ? `${item.description} Order ${item.name} online from CRAVELY Kitchen with cash on delivery in Karachi.`
      : undefined,
    path: `/product/${id}`,
    image: item ? `https://cravely-nine.vercel.app${item.image}` : undefined,
  });

  useEffect(() => {
    let active = true;
    api
      .get("/api/restaurants/cravely-kitchen/menu", { auth: false })
      .then((data) => {
        if (!active) return;
        const items = data.items || data.menuItems || data || [];
        const map = {};
        (Array.isArray(items) ? items : []).forEach((it) => {
          map[`${it.name}|${it.price}`] = it;
        });
        setBackendMap(map);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const backend = item ? backendMap[`${item.name}|${item.price}`] : null;
  const line = cart.items?.find(
    (l) =>
      (l.menuItemId === (backend?.id || id) || l.menuItem?.name === item?.name) &&
      !l.options?.length
  );

  const related = useMemo(() => {
    if (!item) return [];
    return MENU_ITEMS.filter((m) => m.category === item.category && m.id !== item.id).slice(0, 4);
  }, [item]);

  if (!item) {
    return (
      <div className="page narrow">
        <div className="empty-state">
          <h3>Product not found</h3>
          <p>This item is no longer available.</p>
          <Link to="/" className="btn btn-primary">Go to menu</Link>
        </div>
      </div>
    );
  }

  const backendAddons = backend?.customizationGroups?.[0]?.options?.map((o) => ({
    id: o.id,
    name: o.name,
    priceDelta: o.priceDelta,
  }));
  const addons = backendAddons?.length ? backendAddons : addonsFor(item);
  const addonTotal = addons.reduce(
    (sum, a) => sum + (addonQty[a.id] || 0) * a.priceDelta,
    0
  );
  const unitPrice = item.price + addonTotal;

  const handleAdd = () => {
    const options = [];
    addons.forEach((a) => {
      const n = addonQty[a.id] || 0;
      for (let i = 0; i < n; i++) options.push(a);
    });
    addItem(
      { id: backend?.id || item.id, name: item.name, price: item.price, image: item.image, restaurant: RESTAURANT_PLACEHOLDER },
      { quantity: qty, options }
    );
  };

  const bumpAddon = (addonId, delta) => {
    setAddonQty((prev) => {
      const next = Math.max(0, (prev[addonId] || 0) + delta);
      const copy = { ...prev };
      if (next === 0) delete copy[addonId];
      else copy[addonId] = next;
      return copy;
    });
  };

  return (
    <div className="page" style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 20px" }}>
      <Link to="/" style={{ display: "inline-flex", alignItems: "center", gap: 8, color: "#ff9f5a", marginBottom: 24, textDecoration: "none" }}>
        <ArrowLeft size={16} /> Back to menu
      </Link>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 40, alignItems: "flex-start" }}>
        <div style={{ flex: "1 1 360px", minWidth: 0 }}>
          <img
            src={item.image}
            alt={item.name}
            style={{ width: "100%", borderRadius: 12, display: "block", objectFit: "cover", aspectRatio: "4 / 3" }}
          />
        </div>

        <div style={{ flex: "1 1 360px", minWidth: 0 }}>
          <span className="section-kicker" style={{ color: "#ff9f5a" }}>{String(item.category).toUpperCase()}</span>
          <h1 style={{ fontSize: 32, margin: "8px 0 12px", lineHeight: 1.1 }}>{item.name}</h1>
          <p style={{ color: "#b8b8b8", lineHeight: 1.6, marginBottom: 20 }}>{item.description}</p>
          <div style={{ fontSize: 28, fontWeight: 700, marginBottom: 24 }}>{money(unitPrice)}</div>

          {addons.length ? (
          <div style={{ marginBottom: 24 }}>
            <h3 style={{ fontSize: 16, marginBottom: 12 }}>Add-ons</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {addons.map((a) => {
                const n = addonQty[a.id] || 0;
                return (
                  <div
                    key={a.id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "10px 12px",
                      background: "#191919",
                      border: "1px solid #ffffff15",
                      borderRadius: 8,
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600 }}>{a.name}</div>
                      <div style={{ color: "#b8b8b8", fontSize: 13 }}>+ {money(a.priceDelta)}</div>
                    </div>
                    <div className="qty" style={{ display: "inline-flex", gap: 8, alignItems: "center" }}>
                      <button type="button" onClick={() => bumpAddon(a.id, -1)} aria-label={`Decrease ${a.name}`} disabled={n === 0}>
                        <Minus size={13} />
                      </button>
                      <span>{n}</span>
                      <button type="button" onClick={() => bumpAddon(a.id, 1)} aria-label={`Increase ${a.name}`}>
                        <Plus size={15} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          ) : null}

          {line ? (
            <div className="product-qty" style={{ display: "inline-flex", gap: 12, alignItems: "center" }}>
              <button
                type="button"
                disabled={busy}
                aria-label={`Decrease ${item.name}`}
                onClick={() => {
                  if (line.quantity <= 1) removeItem(line.id);
                  else updateQuantity(line.id, line.quantity - 1);
                }}
              >
                <Minus size={15} />
              </button>
              <span>{line.quantity}</span>
              <button
                type="button"
                disabled={busy || line.quantity >= 30}
                aria-label={`Increase ${item.name}`}
                onClick={() => updateQuantity(line.id, line.quantity + 1)}
              >
                <Plus size={15} />
              </button>
            </div>
          ) : (
            <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
              <div className="qty" style={{ display: "inline-flex", gap: 8, alignItems: "center" }}>
                <button type="button" onClick={() => setQty((v) => Math.max(1, v - 1))} aria-label="Decrease quantity">
                  <Minus size={13} />
                </button>
                <span>{qty}</span>
                <button type="button" onClick={() => setQty((v) => Math.min(30, v + 1))} aria-label="Increase quantity">
                  <Plus size={15} />
                </button>
              </div>
              <button
                type="button"
                className="primary-btn"
                disabled={busy}
                onClick={handleAdd}
              >
                ADD TO CART <ArrowUpRight size={15} />
              </button>
            </div>
          )}
        </div>
      </div>

      {related.length ? (
        <section style={{ marginTop: 60 }}>
          <div className="section-heading">
            <div>
              <span className="section-kicker">YOU MAY ALSO LIKE</span>
              <h2>Related <span>Items</span></h2>
            </div>
          </div>
          <div className="product-grid">
            {related.map((r) => (
              <article className="product-card" key={r.id}>
                <Link to={`/product/${r.id}`} style={{ textDecoration: "none", color: "inherit" }}>
                  <div className="product-image">
                    <img src={r.image} alt={r.name} loading="lazy" />
                    <span className="product-price">{money(r.price)}</span>
                  </div>
                  <div className="product-info">
                    <h3>{r.name}</h3>
                    <p>{r.description}</p>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
