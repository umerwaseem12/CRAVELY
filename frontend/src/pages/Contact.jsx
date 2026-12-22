import { useState } from "react";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import { SITE_URL, breadcrumbLd, useSeo } from "../lib/seo";
import { api } from "../lib/api";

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
    <section className="about-section contact-section">
      <div className="about-copy">
        <span className="section-kicker">GET IN TOUCH</span>
        <h1>
          Contact <span>Us</span>
        </h1>
        <p>We'd love to hear from you. Reach out anytime.</p>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 40, marginTop: 30, maxWidth: 900 }}>
          <div style={{ flex: "1 1 280px", minWidth: 0 }}>
          <div>
            <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 16 }}>
              <MapPin size={18} color="#ff6b24" /> <span>Karachi, Pakistan</span>
            </div>
            <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 16 }}>
              <Phone size={18} color="#ff6b24" /> <span>021-35800000</span>
            </div>
            <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 16 }}>
              <Mail size={18} color="#ff6b24" /> <span>hello@cravely.pk</span>
            </div>
          </div>
          </div>

          <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 14, flex: "1 1 280px", minWidth: 0 }}>
            <input
              type="text"
              placeholder="Your name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
              style={{ padding: 12, background: "#191919", border: "1px solid #ffffff20", color: "#fff", borderRadius: 6 }}
            />
            <input
              type="email"
              placeholder="Your email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
              style={{ padding: 12, background: "#191919", border: "1px solid #ffffff20", color: "#fff", borderRadius: 6 }}
            />
            <textarea
              placeholder="Your message"
              rows={5}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              required
              style={{ padding: 12, background: "#191919", border: "1px solid #ffffff20", color: "#fff", borderRadius: 6, resize: "vertical" }}
            />
            <button type="submit" className="primary-btn hero-explore-btn" disabled={submitting} style={{ alignSelf: "flex-start", marginTop: 6 }}>
              SEND MESSAGE <Send size={17} />
            </button>
            {error && <p style={{ color: "#ff6b6b" }}>{error}</p>}
            {sent && <p style={{ color: "#5edb91" }}>Thanks! We'll get back to you soon.</p>}
          </form>
        </div>
      </div>
    </section>
  );
}