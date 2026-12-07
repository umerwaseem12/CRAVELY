import { HelpCircle, Store } from "lucide-react";

const FAQS = [
  { q: "What is CRAVELY Kitchen?", a: "CRAVELY Kitchen is a single restaurant serving burgers, pizzas, fried chicken, cold drinks and desserts. Fresh ingredients, honest prices, cash on delivery." },
  { q: "Where are your branches?", a: "We currently have branches only in Karachi." },
  { q: "Do you offer delivery?", a: "Yes, we deliver across Karachi. Cash on delivery available." },
  { q: "How can I place an order?", a: "Browse our menu, add items to your cart and checkout. We'll handle the rest." },
  { q: "What payment methods do you accept?", a: "Cash on delivery only." },
  { q: "How long does delivery take?", a: "Typically 25-45 minutes depending on your location." },
];

export default function About() {
  return (
    <section className="about-section" style={{ minHeight: "60vh" }}>
      <span className="section-kicker">ABOUT US</span>
      <h2>
        About <span>CRAVELY</span>
      </h2>
      <p>CRAVELY Kitchen — one kitchen, one standard. Fresh ingredients, honest prices, cash on delivery.</p>

      <div style={{ display: "flex", gap: 16, alignItems: "center", marginTop: 20, marginBottom: 30 }}>
        <Store size={22} color="#ff6b24" />
        <span style={{ color: "#aaa" }}>Branches: Karachi only</span>
      </div>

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
  );
}