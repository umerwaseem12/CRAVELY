import { ArrowUpRight, ChefHat, Clock, HelpCircle, ShieldCheck, Store, Truck } from "lucide-react";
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

const VALUES = [
  { icon: ChefHat, title: "Fresh to order", text: "Cooked when you order, never reheated." },
  { icon: ShieldCheck, title: "Honest prices", text: "Quality food at fair prices." },
  { icon: Truck, title: "Fast delivery", text: "25-45 minutes across Karachi." },
  { icon: Store, title: "One kitchen", text: "One standard, every single order." },
];

export default function About() {
  useSeo({
    title: "About Us — CRAVELY Kitchen in Karachi",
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
    <div className="about-page">
      <section className="about-hero">
        <div className="about-hero-inner">
          <span className="section-kicker">ABOUT US</span>
          <h1>
            About <span>CRAVELY Kitchen</span>
          </h1>
          <p>
            Learn about CRAVELY Kitchen: one kitchen, one standard. Fresh ingredients, honest prices,
            cash on delivery across Karachi.
          </p>
          <div className="about-hero-actions">
            <Link to="/" className="btn btn-primary">
              Browse the menu <ArrowUpRight size={16} />
            </Link>
            <Link to="/contact" className="btn btn-ghost">
              Contact us
            </Link>
          </div>
        </div>
      </section>

      <section className="about-content">
        <div className="about-stats">
          <div className="about-stat">
            <strong>{MENU_ITEMS.length}+</strong>
            <span>Menu items</span>
          </div>
          <div className="about-stat">
            <strong>25-45</strong>
            <span>Min delivery</span>
          </div>
          <div className="about-stat">
            <strong>COD</strong>
            <span>Cash on delivery</span>
          </div>
          <div className="about-stat">
            <strong>100%</strong>
            <span>Fresh</span>
          </div>
        </div>

        <div className="about-panel">
          <span className="section-kicker">OUR STORY</span>
          <h2>One kitchen. One standard.</h2>
          <p>
            CRAVELY started with one idea: serve food that hits different. We cook to order, never
            reheat, and deliver across Karachi with cash on delivery. Every burger, pizza, fried
            chicken piece, drink and dessert is made fresh.
          </p>
          <p>
            We are a single restaurant in Karachi serving burgers, pizzas, fried chicken, cold drinks
            and desserts. Every dish is cooked to order, never reheated, and delivered to your door
            with cash on delivery.
          </p>
        </div>

        <div className="value-grid">
          {VALUES.map(({ icon: Icon, title, text }) => (
            <article className="value-card" key={title}>
              <span className="value-icon">
                <Icon size={20} />
              </span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>

        <div className="about-panel">
          <div className="panel-head">
            <h2>
              <HelpCircle size={20} /> Frequently asked questions
            </h2>
          </div>
          <div className="faq-list">
            {FAQS.map((f, i) => (
              <div className="faq-item" key={i}>
                <strong>{f.q}</strong>
                <span>{f.a}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
