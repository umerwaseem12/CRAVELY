import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import GoogleAuthButton from "../components/GoogleAuthButton";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get("next") || "/";
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function goAfterLogin(user) {
    if (next !== "/") navigate(next, { replace: true });
    else if (user.role === "ADMIN") navigate("/admin", { replace: true });
    else if (user.role === "RESTAURANT_OWNER") navigate("/owner", { replace: true });
    else navigate("/restaurants", { replace: true });
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const user = await login(form.email.trim(), form.password);
      goAfterLogin(user);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <span className="section-kicker">WELCOME BACK</span>
        <h1>Sign in to CRAVELY</h1>
        <p className="page-sub">Track orders, save addresses and check out faster.</p>

        <form onSubmit={submit} className="form">
          <label>
            Email
            <input
              type="email"
              autoComplete="email"
              required
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
            />
          </label>
          <label>
            Password
            <input
              type="password"
              autoComplete="current-password"
              required
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
            />
          </label>

          {error ? <p className="form-error">{error}</p> : null}

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <div className="auth-divider"><span>or</span></div>
        <GoogleAuthButton onSuccess={goAfterLogin} />

        <p className="auth-switch">
          New to CRAVELY? <Link to="/register">Create an account</Link>
        </p>
      </div>
    </div>
  );
}
