import { Link } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { SITE_URL, breadcrumbLd, useSeo } from "../lib/seo";

const H2 = ({ children }) => (
  <h2 style={{ fontSize: 22, marginTop: 36, marginBottom: 12, color: "#fff" }}>{children}</h2>
);

const P = ({ children }) => (
  <p style={{ color: "#b5b5b5", fontSize: 15, lineHeight: 1.8, marginBottom: 12 }}>{children}</p>
);

const UL = ({ children }) => (
  <ul style={{ color: "#b5b5b5", fontSize: 15, lineHeight: 1.8, paddingLeft: 22, marginBottom: 14 }}>
    {children}
  </ul>
);

export default function Privacy() {
  useSeo({
    title: "Privacy Policy",
    description:
      "Read how CRAVELY Kitchen collects, uses and protects your personal data when you order food online in Karachi. Contact hello@cravely.pk.",
    path: "/privacy",
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "WebPage",
        url: `${SITE_URL}/privacy`,
        name: "Privacy Policy — CRAVELY Kitchen",
        inLanguage: "en-PK",
        isPartOf: { "@type": "WebSite", "@id": `${SITE_URL}/#website` },
      },
      breadcrumbLd([
        { name: "Home", path: "/" },
        { name: "Privacy Policy", path: "/privacy" },
      ]),
    ],
  });

  return (
    <div>
      <section className="about-section" style={{ minHeight: "auto", gridTemplateColumns: "1fr", gap: 0 }}>
        <div className="about-copy">
          <span className="section-kicker">PRIVACY POLICY</span>
          <h1 style={{ fontSize: "clamp(32px, 5vw, 52px)", lineHeight: 1.1, margin: "8px 0 14px" }}>
            Privacy <span>Policy</span>
          </h1>
          <p style={{ display: "inline-flex", alignItems: "center", gap: 8, color: "#999", fontSize: 13 }}>
            <ShieldCheck size={16} color="#ff6b24" />
            Last updated: 21 December 2026
          </p>
          <p style={{ color: "#999", fontSize: 13, marginTop: 6 }}>Effective date: 21 December 2026</p>
        </div>
      </section>

      <section style={{ padding: "10px 7% 60px" }}>
        <article style={{ maxWidth: 860 }}>
          <H2>1. Introduction and scope</H2>
          <P>
            CRAVELY Kitchen (&quot;we&quot;, &quot;us&quot;, &quot;our&quot;) is a restaurant in Karachi, Pakistan,
            owned by Umer. We run the website at{" "}
            <a href="https://cravely1.vercel.app/" style={{ color: "#ff6b24" }}>
              cravely1.vercel.app
            </a>{" "}
            where you can browse our menu, place an order and pay with cash on delivery.
          </P>
          <P>
            This Privacy Policy explains what personal data we collect, why we collect it, how we use and
            protect it, and what choices you have. It applies to this website, our contact form, account
            registration and our order and delivery service.
          </P>
          <P>
            By using this website or placing an order, you agree to this policy. Please read it together with
            our <Link to="/" style={{ color: "#ff6b24" }}>Home page</Link> and{" "}
            <Link to="/contact" style={{ color: "#ff6b24" }}>Contact page</Link>.
          </P>

          <H2>2. Information we collect</H2>
          <P>We collect only the data we need to serve you. This includes:</P>
          <UL>
            <li>
              <strong style={{ color: "#e6e6e6" }}>Contact form:</strong> your name, email address and the
              message you send us.
            </li>
            <li>
              <strong style={{ color: "#e6e6e6" }}>Account details:</strong> your name, email address, phone
              number (optional) and password. Passwords are stored in hashed form, never as plain text. If
              you choose Google Sign-In, we receive your name, email address and profile picture from Google.
            </li>
            <li>
              <strong style={{ color: "#e6e6e6" }}>Saved addresses:</strong> address label, street address,
              area, city, postal code and phone number, if you save an address to your account.
            </li>
            <li>
              <strong style={{ color: "#e6e6e6" }}>Orders:</strong> your name, phone number, delivery address,
              city, order notes, ordered items, order total and your order history. Orders are paid with cash
              on delivery, so we do not collect card or bank details.
            </li>
            <li>
              <strong style={{ color: "#e6e6e6" }}>Account activity:</strong> items in your cart, reviews you
              write, favorites, notifications and order status updates.
            </li>
            <li>
              <strong style={{ color: "#e6e6e6" }}>Chat messages:</strong> messages you type in our menu
              assistant are kept in your own browser.
            </li>
          </UL>
          <P>We also collect some data automatically when you visit the site:</P>
          <UL>
            <li>
              <strong style={{ color: "#e6e6e6" }}>Technical data:</strong> IP address, browser type, device
              type, requested page and time of request. Our hosting provider records this in standard server
              logs to keep the site secure and working.
            </li>
            <li>
              <strong style={{ color: "#e6e6e6" }}>Usage data:</strong> anonymous page view counts and basic
              speed measurements from Vercel Analytics. This data does not identify you personally.
            </li>
          </UL>

          <H2>3. How we use your information</H2>
          <P>We use your personal data only for these purposes:</P>
          <UL>
            <li>To create and manage your account and sign you in.</li>
            <li>To send a one-time verification code to your email when you register.</li>
            <li>To process your order, cook it, deliver it and collect cash on delivery.</li>
            <li>To contact you about your order, your account or a support request.</li>
            <li>To answer messages sent through our contact form.</li>
            <li>To show your order history, saved addresses, reviews and notifications.</li>
            <li>To keep the website safe, prevent abuse and fix technical problems.</li>
            <li>To understand how visitors use the site so we can improve it.</li>
            <li>To meet legal, tax and accounting duties that apply to us in Pakistan.</li>
          </UL>
          <P>We do not sell your personal data, and we do not use it for advertising.</P>

          <H2>4. Cookies and tracking technologies</H2>
          <P>
            We do not use advertising cookies, and we do not run Google Analytics or similar tracking tools.
            Vercel Analytics is cookieless and does not track you across other websites.
          </P>
          <P>Your browser may store small amounts of data locally to make the site work:</P>
          <UL>
            <li>A sign-in token, so you stay logged in.</li>
            <li>Your cart, if you shop as a guest.</li>
            <li>Chat messages from our menu assistant.</li>
            <li>A short menu cache, so the menu loads faster.</li>
          </UL>
          <P>
            You can clear this data at any time from your browser settings. If you clear it, you will be
            signed out and your guest cart will be removed.
          </P>

          <H2>5. Third-party services and links</H2>
          <P>We use a small number of trusted providers to run CRAVELY Kitchen:</P>
          <UL>
            <li>
              <strong style={{ color: "#e6e6e6" }}>Vercel:</strong> hosts our website and our ordering API.
            </li>
            <li>
              <strong style={{ color: "#e6e6e6" }}>Cloud PostgreSQL database:</strong> securely stores
              accounts, orders and contact messages.
            </li>
            <li>
              <strong style={{ color: "#e6e6e6" }}>Resend:</strong> sends signup verification codes and
              replies to contact messages.
            </li>
            <li>
              <strong style={{ color: "#e6e6e6" }}>Google Sign-In:</strong> optional sign-in with your Google
              account.
            </li>
            <li>
              <strong style={{ color: "#e6e6e6" }}>Google Fonts:</strong> loads the fonts used on this site.
            </li>
          </UL>
          <P>
            These providers process data only as needed to give us their service. Their own privacy policies
            apply to how they handle data. Our site may also contain links to other websites. We are not
            responsible for the privacy practices of those websites.
          </P>

          <H2>6. Data sharing and disclosure</H2>
          <P>We share your data only in these cases:</P>
          <UL>
            <li>
              With our delivery rider, who gets the name, phone number and address needed to deliver your
              order.
            </li>
            <li>With service providers listed above, who help us host, store and run the site.</li>
            <li>When the law requires it, or when a valid request comes from a public authority.</li>
            <li>To protect our rights, safety, customers or the public from fraud or abuse.</li>
            <li>If the business is transferred or restructured, under the same privacy commitments.</li>
          </UL>
          <P>We never sell or rent your personal data to anyone.</P>

          <H2>7. Data retention</H2>
          <UL>
            <li>Account data is kept while your account is active, or until you ask us to delete it.</li>
            <li>
              Order records are kept as long as needed for service, accounting and legal duties. This
              includes customer name, phone, address and order details.
            </li>
            <li>Contact messages are kept until we resolve your request, then for a short period for records.</li>
            <li>Signup verification codes expire after a short time and are removed.</li>
            <li>Chat messages and other local data stay in your browser until you clear them.</li>
          </UL>

          <H2>8. Data security</H2>
          <P>We take reasonable steps to protect your personal data:</P>
          <UL>
            <li>The site runs over HTTPS, so data moves in encrypted form.</li>
            <li>Passwords are stored only as secure hashes.</li>
            <li>Sign-in tokens and private endpoints are checked on every request.</li>
            <li>Repeated login and contact requests are rate-limited to reduce abuse.</li>
            <li>Only authorised people can access account, order and message data.</li>
          </UL>
          <P>
            No method of storage or transfer is fully secure. If a data breach affects you, we will tell you
            and the relevant authorities as required by law.
          </P>

          <H2>9. Children&apos;s privacy</H2>
          <P>
            Our website and ordering service are for adults. They are not directed to children under 13
            years of age. We do not knowingly collect personal data from children. If you believe a child
            gave us personal data, email us at{" "}
            <a href="mailto:hello@cravely.pk" style={{ color: "#ff6b24" }}>
              hello@cravely.pk
            </a>{" "}
            and we will delete it.
          </P>

          <H2>10. Your rights and choices</H2>
          <P>You can ask us to do any of the following with your personal data:</P>
          <UL>
            <li>Tell you what personal data we hold about you and give you a copy.</li>
            <li>Correct data that is wrong or incomplete.</li>
            <li>Delete your account and personal data, where the law allows it.</li>
            <li>Withdraw consent for optional uses, such as analytics or sign-in with Google.</li>
            <li>Object to how we use your data, or ask us to limit it.</li>
            <li>Clear local data in your browser at any time.</li>
          </UL>
          <P>
            To use these rights, email{" "}
            <a href="mailto:hello@cravely.pk" style={{ color: "#ff6b24" }}>
              hello@cravely.pk
            </a>{" "}
            or use our <Link to="/contact" style={{ color: "#ff6b24" }}>Contact page</Link>. We may need to
            verify your identity first. We reply within a reasonable time. We keep some order records when
            the law requires it.
          </P>

          <H2>11. Changes to this policy</H2>
          <P>
            We may update this policy when our services or the law change. The &quot;Last updated&quot; date
            at the top shows the latest version. If the change is important, we will post a clear notice on
            this page. Please check this page from time to time.
          </P>

          <H2>12. Contact us</H2>
          <P>For questions about this policy or your personal data, contact us:</P>
          <UL>
            <li>Owner: Umer, CRAVELY Kitchen</li>
            <li>Location: Karachi, Pakistan</li>
            <li>
              Email:{" "}
              <a href="mailto:hello@cravely.pk" style={{ color: "#ff6b24" }}>
                hello@cravely.pk
              </a>
            </li>
            <li>Phone: 021-35800000</li>
            <li>
              Or send us a message on our{" "}
              <Link to="/contact" style={{ color: "#ff6b24" }}>Contact page</Link>.
            </li>
          </UL>
          <P>
            <Link to="/" style={{ color: "#ff6b24" }}>
              Back to Home
            </Link>
          </P>
        </article>
      </section>
    </div>
  );
}
