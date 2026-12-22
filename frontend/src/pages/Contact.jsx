import { useState } from "react";
import { Mail, MapPin, Phone, Send, Clock, ArrowUpRight } from "lucide-react";
import { SITE_URL, breadcrumbLd, useSeo } from "../lib/seo";
import { api } from "../lib/api";

const CONTACT_ITEMS = [
  { icon: MapPin, label: "Location", value: "Shop 12, Clifton Block 5, Karachi, Pakistan" },
  { icon: Phone, label: "Phone", value: "021-35800000", href: "tel:+922135800000" },
  { icon: Mail, label: "Email", value: "hello@cravely.pk", href: "mailto:hello@cravely.pk" },
  { icon: Clock, label: "Hours", value: "Open daily, 11:00 AM to 11:30 PM" },
];

export default function Contact() {
  useSeo({
    title: "Contact Us — Food Delivery in Karachi",
    description:
      "Need help with a food order in Karachi? Call CRAVELY Kitchen at 021-35800000, email hello@cravely.pk or send a message online.",
    path: "/contact",
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "ContactPage",
        url: `${SITE_URL}/contact`,
        name: "Contact CRAVELY Kitchen",
        mainEntity: {
          "@type": "Organization",
          "@id": `${SITE_URL}/#restaurant`,
          name: "CRAVELY Kitchen",
          telephone: "+92-21-35800000",
          email: "hello@cravely.pk",
          url: SITE_URL,
          address: {
            "@type": "PostalAddress",
            streetAddress: "Shop 12, Clifton Block 5",
            addressLocality: "Karachi",
            addressRegion: "Sindh",
            addressCountry: "PK",
          },
        },
      },
      breadcrumbLd([
        { name: "Home", path: "/" },
        { name: "Contact Us", path: "/contact" },
      ]),
    ],
  });
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await api.post("/api/contact", form, { auth: false });
      setSent(true);
      setForm({ name: "", email: "", message: "" });
    } catch (err) {
      setError(err.message || "Could not send message. Try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="contact-page">
      <section className="contact-hero">
        <div className="contact-hero-inner">
          <span className="section-kicker">GET IN TOUCH</span>
          <h1>
            Contact <span>Us</span>
          </h1>
          <p>
            Need help with food delivery in Karachi, an order or a delivery question? Reach out to
            CRAVELY Kitchen any time.
          </p>
        </div>
      </section>

      <section className="contact-content">
        <div className="contact-grid">
          <div className="contact-info">
            <div className="contact-info-card">
              <h2>Reach us directly</h2>
              <p>
                We are a single kitchen in Karachi. Call, email, or send a message and we will get
                back to you quickly.
              </p>
            </div>

            {CONTACT_ITEMS.map(({ icon: Icon, label, value, href }) => (
              <div className="contact-detail" key={label}>
                <span className="contact-detail-icon">
                  <Icon size={18} />
                </span>
                <div>
                  <span className="contact-detail-label">{label}</span>
                  {href ? (
                    <a href={href} className="contact-detail-value">
                      {value}
                    </a>
                  ) : (
                    <span className="contact-detail-value">{value}</span>
                  )}
                </div>
              </div>
            ))}

            <a
              href="https://maps.google.com/?q=Shop+12+Clifton+Block+5+Karachi"
              target="_blank"
              rel="noopener noreferrer"
              className="contact-map-link"
            >
              Open in Google Maps <ArrowUpRight size={15} />
            </a>
          </div>

          <form className="contact-form panel" onSubmit={submit}>
            <div className="panel-head">
              <h2>Send a message</h2>
            </div>

            <div className="form-grid">
              <label>
                Your name
                <input
                  type="text"
                  placeholder="Your name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </label>
              <label>
                Your email
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </label>
            </div>

            <label>
              Your message
              <textarea
                rows={6}
                placeholder="How can we help?"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                required
              />
            </label>

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Sending..." : "Send message"} <Send size={16} />
            </button>

            {error ? <p className="form-error">{error}</p> : null}
            {sent ? (
              <p className="form-success">
                Thanks! We will get back to you soon.
              </p>
            ) : null}
          </form>
        </div>
      </section>
    </div>
  );
}
