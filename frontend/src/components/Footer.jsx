import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-brand">
        <Link to="/" className="logo">
          CRA<span>VE</span>LY<span className="logo-dot">.</span>
        </Link>
        <p>
          Karachi&apos;s cravings, delivered. Honest prices and cash on delivery. Branches in Karachi only.
        </p>
      </div>

      <div className="footer-links">
        <h2>Explore</h2>
        <Link to="/#categories">Menu</Link>
        <Link to="/about">About Us</Link>
        <Link to="/contact">Contact Us</Link>
        <Link to="/blog">Blog</Link>
        <Link to="/privacy">Privacy Policy</Link>
      </div>

      <div className="footer-links">
        <h2>Account</h2>
        <Link to="/account">My orders</Link>
        <Link to="/account?tab=addresses">Saved addresses</Link>
        <Link to="/login">Sign in</Link>
        <Link to="/register">Create account</Link>
      </div>

      <div className="footer-note">
        <p>© {new Date().getFullYear()} CRAVELY. Made for food lovers.</p>
        <span>PAKISTAN 🇵🇰</span>
      </div>
    </footer>
  );
}
