import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import GoogleAuthButton from "../components/GoogleAuthButton";
import { useSeo } from "../lib/seo";

const MAJOR_DOMAINS = ["gmail.com", "yahoo.com", "hotmail.com", "outlook.com", "icloud.com"];

function editDistance(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j += 1) dp[0][j] = j;
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
  }
  return dp[a.length][b.length];
}

const KNOWN_EMAIL_DOMAINS = new Set([
  ...MAJOR_DOMAINS,
  "ymail.com",
  "mail.com",
  "aol.com",
  "live.com",
  "msn.com",
  "protonmail.com",
  "proton.me",
]);

function emailProblem(value) {
  const email = value.trim().toLowerCase();
  if (!email) return "";
  const parts = email.split("@");
  if (parts.length !== 2 || !parts[0] || !parts[1]) return "Enter a valid email address";
  const [local, domain] = parts;
  if (!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(local) || local.startsWith(".") || local.endsWith(".") || local.includes("..")) {
    return "Enter a valid email address";
  }
  if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(domain)) return "Enter a real email address";
  // Real domains that happen to be one edit away from a major provider are
  // allowed; only flag unknown domains that look like a typo.
  if (KNOWN_EMAIL_DOMAINS.has(domain)) return "";
  for (const major of MAJOR_DOMAINS) {
    if (domain !== major && editDistance(domain, major) <= 1) {
      return `Did you mean @${major}?`;
    }
  }
  return "";
}

export default function Register() {
  useSeo({ title: "Create Account", path: "/register", noindex: true });
  const { register, verifyOtp, resendOtp } = useAuth();
  const { syncAfterLogin } = useCart();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get("next") || "/";
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState("form"); // "form" | "otp"
  const [otp, setOtp] = useState("");
  const [info, setInfo] = useState("");
  const [devCode, setDevCode] = useState("");

  async function submit(event) {
    event.preventDefault();
    setError("");
    const problem = emailProblem(form.email);
    setEmailError(problem);
    if (problem) return;
    setSubmitting(true);
    try {
      const result = await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        phone: form.phone.trim() || undefined,
      });
      setInfo(result.message || "Verification code sent to your email");
      if (result.devCode) setDevCode(result.devCode);
      setStep("otp");
    } catch (err) {
      const detail = Array.isArray(err.details) ? err.details[0]?.message : null;
      setError(detail || err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function verify(event) {
    event.preventDefault();
    setError("");
    if (otp.trim().length !== 6) {
      setError("Enter the 6-digit code sent to your email");
      return;
    }
    setSubmitting(true);
    try {
      const user = await verifyOtp(form.email.trim(), otp.trim());
      await syncAfterLogin(user);
      navigate(next, { replace: true });
    } catch (err) {
      const detail = Array.isArray(err.details) ? err.details[0]?.message : null;
      setError(detail || err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function resend() {
    setError("");
    setSubmitting(true);
    try {
      const result = await resendOtp(form.email.trim());
      setInfo(result.message || "Verification code sent again");
      if (result.devCode) setDevCode(result.devCode);
      setOtp("");
    } catch (err) {
      const detail = Array.isArray(err.details) ? err.details[0]?.message : null;
      setError(detail || err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <span className="section-kicker">JOIN CRAVELY</span>
        <h1>Create your account</h1>
        <p className="page-sub">Order in minutes. Cash on delivery, no card needed.</p>

        {step === "form" ? (
          <>
            <form onSubmit={submit} className="form">
              <label>
                Full name
                <input
                  required
                  minLength={2}
                  autoComplete="name"
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                />
              </label>
              <label>
                Email
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={form.email}
                  onChange={(event) => {
                    setForm({ ...form, email: event.target.value });
                    setEmailError(emailProblem(event.target.value));
                  }}
                />
                {emailError ? <small className="form-error">{emailError}</small> : null}
              </label>
              <label>
                Phone <span className="optional">(optional)</span>
                <input
                  type="tel"
                  placeholder="03xx xxxxxxx"
                  autoComplete="tel"
                  value={form.phone}
                  onChange={(event) => setForm({ ...form, phone: event.target.value })}
                />
              </label>
              <label>
                Password
                <input
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={form.password}
                  onChange={(event) => setForm({ ...form, password: event.target.value })}
                />
                <small>At least 8 characters.</small>
              </label>

              {error ? <p className="form-error">{error}</p> : null}

              <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
                {submitting ? "Sending code…" : "Create account"}
              </button>
            </form>

            <div className="auth-divider"><span>or</span></div>
            <GoogleAuthButton
              label="Sign up with Google"
              onSuccess={async (user) => {
                await syncAfterLogin(user);
                navigate(next, { replace: true });
              }}
            />
          </>
        ) : (
          <form onSubmit={verify} className="form">
            <p className="page-sub" style={{ marginTop: 0 }}>
              {info} We sent a 6-digit code to <strong>{form.email}</strong>.
            </p>
            {devCode ? (
              <p className="page-sub" style={{ marginTop: 0 }}>
                Dev mode code: <strong>{devCode}</strong>
              </p>
            ) : null}
            <label>
              Verification code
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                autoComplete="one-time-code"
                value={otp}
                onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))}
              />
            </label>

            {error ? <p className="form-error">{error}</p> : null}

            <button type="submit" className="btn btn-primary btn-block" disabled={submitting || otp.length !== 6}>
              {submitting ? "Verifying…" : "Verify and create account"}
            </button>
            <button type="button" className="btn btn-secondary btn-block" onClick={resend} disabled={submitting}>
              Resend code
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-block"
              onClick={() => {
                setStep("form");
                setOtp("");
                setError("");
                setInfo("");
                setDevCode("");
              }}
            >
              Use a different email
            </button>
          </form>
        )}

        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
