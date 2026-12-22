import { ArrowUpRight, ChefHat, Clock, HelpCircle, ShieldCheck, Store } from "lucide-react";
import { Link } from "react-router-dom";
import { MENU_ITEMS } from "../lib/format";
import { breadcrumbLd, useSeo } from "../lib/seo";

const FAQS = [
  { q: "What is CRAVELY Kitchen?", a: "CRAVELY Kitchen is a single restaurant serving burgers, pizzas, fried chicken, cold drinks and desserts. Fresh ingredients, honest prices, cash on delivery." },
  { q: "Where are your branches?", a: "We currently have branches only in Karachi." },
  { q: "Do you offer delivery?", a: "Yes, we deliver across Karachi. Cash on delivery available." },
  { q: "How can I order food online?", a: "Browse our menu, add items to your cart and checkout with cash on delivery. We deliver across Karachi." },
  { q: "What payment methods do you accept?", a: "Cash on delivery only." },
  { q: "How long does delivery take?", a: "Typically 25-45 minutes depending on your location." },
];

export default function About() {
  useSeo({
    title: "About Us — One Kitchen, Fresh Food in Karachi",
    description:
      "Learn about CRAVELY Kitchen: one kitchen, fresh ingredients, honest prices and cash on delivery. Serving burgers, pizza, fried chicken and desserts in Karachi.",
    path: "/about",
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: FAQS.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
      breadcrumbLd([
        { name: "Home", path: "/" },
        { name: "About Us", path: "/about" },
      ]),
    ],
  });
  return (
    <div>
      <section className="about-section" style={{ minHeight: "auto", gridTemplateColumns: "1fr", gap: 0 }}>
        <div className="about-copy">
          <span className="section-kicker">ABOUT US</span>
          <h1>
            About <span>CRAVELY</span>
          </h1>
          <p style={{ maxWidth: 720 }}>
            CRAVELY Kitchen — one kitchen, one standard. Fresh ingredients, honest prices, cash on delivery.
          </p>
          <p style={{ maxWidth: 720, color: "#999", fontSize: 14, lineHeight: 1.8, marginTop: 12 }}>
            We are a single restaurant in Karachi serving burgers, pizzas, fried chicken, cold drinks and
            desserts. Every dish is cooked to order, never reheated, and delivered to your door with cash on
            delivery.
          </p>

          <div style={{ display: "flex", gap: 16, alignItems: "center", marginTop: 20, flexWrap: "wrap" }}>
            <Store size={22} color="#ff6b24" />
            <span style={{ color: "#aaa" }}>Branches: Karachi only</span>
            <Link to="/" className="primary-btn hero-explore-btn" style={{ marginLeft: 8 }}>
              FIND YOUR FOOD <ArrowUpRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      <section style={{ padding: "20px 7% 40px" }}>
        <div className="hero-stats" style={{ marginTop: 0, gap: 60, flexWrap: "wrap" }}>
          <div>
            <strong>{MENU_ITEMS.length}+</strong>
            <span>MENU ITEMS</span>
          </div>
          <div>
            <strong>25-45</strong>
            <span>MIN DELIVERY</span>
          </div>
          <div>
            <strong>COD</strong>
            <span>CASH ON DELIVERY</span>
          </div>
          <div>
            <strong>100%</strong>
            <span>FRESH</span>
          </div>
        </div>
      </section>

      <section style={{ padding: "40px 7%" }}>
        <div className="section-heading">
          <div>
            <span className="section-kicker">OUR STORY</span>
            <h2>
              One kitchen. <span>One standard.</span>
            </h2>
          </div>
        </div>
        <p style={{ color: "#999", fontSize: 14, lineHeight: 1.8, maxWidth: 800 }}>
          CRAVELY started with one idea: serve food that hits different. We cook to order, never reheat, and
          deliver across Karachi with cash on delivery. Every burger, pizza, fried chicken piece, drink and dessert
          is made fresh.
        </p>
      </section>

      <section style={{ padding: "40px 7%" }}>
        <div className="section-heading">
          <div>
            <span className="section-kicker">WHY CRAVELY</span>
            <h2>
              What makes us <span>different.</span>
            </h2>
          </div>
        </div>
        <div className="how-grid">
          <article>
            <ChefHat size={22} />
            <h3>Fresh to order</h3>
            <p>Cooked when you order, never reheated.</p>
          </article>
          <article>
            <ShieldCheck size={22} />
            <h3>Honest prices</h3>
            <p>Quality food at fair prices.</p>
          </article>
          <article>
            <Clock size={22} />
            <h3>Fast delivery</h3>
            <p>25-45 minutes across Karachi.</p>
          </article>
        </div>
      </section>

      <section style={{ padding: "40px 7%" }}>
        <div style={{ maxWidth: 800 }}>
          <h3 style={{ color: "#ff6b24", marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
            <HelpCircle size={18} /> Frequently Asked Questions
          </h3>
          {FAQS.map((f, i) => (
            <div key={i} style={{ marginBottom: 20, paddingBottom: 16, borderBottom: "1px solid #ffffff12" }}>
              <strong style={{ display: "block", marginBottom: 6 }}>{f.q}</strong>
              <span style={{ color: "#999", fontSize: 14, lineHeight: 1.7 }}>{f.a}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}