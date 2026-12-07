import { useState } from "react";
import { Mail, MapPin, Phone } from "lucide-react";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);

  function submit(e) {
    e.preventDefault();
    setSent(true);
  }

  return (
    <section className="about-section" style={{ minHeight: "60vh" }}>
      <span className="section-kicker">GET IN TOUCH</span>
      <h2>
        Contact <span>Us</span>
      </h2>
      <p>We'd love to hear from you. Reach out anytime.</p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 40, marginTop: 30, maxWidth: 900 }}>
        <div>
          <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 16 }}>
            <MapPin size={18} color="#ff6b24" /> <span>Karachi, Pakistan</span>
          </div>
          <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 16 }}>
            <Phone size={18} color="#ff6b24" /> <span>021-35874001</span>
          </div>
          <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 16 }}>
            <Mail size={18} color="#ff6b24" /> <span>hello@cravely.pk</span>
          </div>
        </div>

        <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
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
          <button type="submit" className="primary-btn" style={{ alignSelf: "flex-start" }}>
            SEND MESSAGE
          </button>
          {sent && <p style={{ color: "#5edb91" }}>Thanks! We'll get back to you soon.</p>}
        </form>
      </div>
    </section>
  );
}