import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  LogOut,
  Menu,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { initials } from "../lib/format";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cartCount, setDrawerOpen } = useCart();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
    setAccountOpen(false);
  }, [location.pathname]);

  const dashboardPath = user?.role === "ADMIN" ? "/admin" : "/owner";

  return (
    <header className="site-nav">
      <div className="site-nav-inner">
        <Link to="/" className="logo" aria-label="CRAVELY home">
          CRA<span>VE</span>LY<span className="logo-dot">.</span>
        </Link>

        <nav className={`site-links ${menuOpen ? "is-open" : ""}`} aria-label="Main">
          <NavLink to="/" end>
            Home
          </NavLink>
          <NavLink to="/contact">Contact Us</NavLink>
          <NavLink to="/about">About Us</NavLink>
          <NavLink to="/blog">Blog</NavLink>
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="cart-btn"
            aria-label={`Shopping cart with ${cartCount} items`}
            onClick={() => setDrawerOpen(true)}
          >
            <ShoppingBag size={18} />
            <span>{cartCount}</span>
          </button>

          {user ? (
            <div className="account-menu">
              <button
                type="button"
                className="account-trigger"
                onClick={() => setAccountOpen((open) => !open)}
                aria-expanded={accountOpen}
                aria-haspopup="menu"
              >
                <span className="avatar">{initials(user.name)}</span>
                <span className="account-name">{user.name.split(" ")[0]}</span>
              </button>

              {accountOpen ? (
                <div className="account-dropdown" role="menu">
                  <Link to="/account" role="menuitem">
                    <User size={15} /> My account
                  </Link>
                  {user.role === "ADMIN" || user.role === "RESTAURANT_OWNER" ? (
                    <Link to={dashboardPath} role="menuitem">
                      <LayoutDashboard size={15} />
                      {user.role === "ADMIN" ? "Admin dashboard" : "Owner dashboard"}
                    </Link>
                  ) : null}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      logout();
                      setAccountOpen(false);
                      navigate("/");
                    }}
                  >
                    <LogOut size={15} /> Sign out
                  </button>
                </div>
              ) : null}
            </div>
          ) : (
            <Link to="/login" className="btn btn-ghost btn-sm">
              Sign in
            </Link>
          )}

          <button
            type="button"
            className="mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </header>
  );
}
