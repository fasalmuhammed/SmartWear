import { useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import "./Login.css";

export default function Login() {
  const { login } = useContext(AuthContext);
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "", location: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true); setError("");
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const body = mode === "login" ? { email: form.email, password: form.password } : form;
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Something went wrong");
      login(data.access_token, data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-left">
        <div className="login-brand">
          <span className="brand-mark">SW</span>
          <span className="brand-name">SmartWear</span>
        </div>
        <div className="login-tagline">
          <h1>Your wardrobe,<br />intelligently curated.</h1>
          <p>AI-powered outfit suggestions tailored to your style, the weather, and the occasion.</p>
        </div>
        <div className="login-features">
          {["Smart AI outfit suggestions", "Weather-based recommendations", "Manage your entire wardrobe"].map(f => (
            <div key={f} className="login-feature">
              <span className="feature-dot" />{f}
            </div>
          ))}
        </div>
      </div>

      <div className="login-right">
        <div className="login-card">
          <h2>{mode === "login" ? "Welcome back" : "Create account"}</h2>
          <p className="login-sub">{mode === "login" ? "Sign in to your wardrobe" : "Start your style journey"}</p>
          <form onSubmit={submit}>
            {mode === "register" && (
              <div className="field">
                <label className="label">Full name</label>
                <input className="input" placeholder="Alex Johnson" value={form.name} onChange={e => set("name", e.target.value)} required />
              </div>
            )}
            <div className="field">
              <label className="label">Email</label>
              <input className="input" type="email" placeholder="you@example.com" value={form.email} onChange={e => set("email", e.target.value)} required />
            </div>
            <div className="field">
              <label className="label">Password</label>
              <input className="input" type="password" placeholder="••••••••" value={form.password} onChange={e => set("password", e.target.value)} required />
            </div>
            {mode === "register" && (
              <div className="field">
                <label className="label">City (for weather)</label>
                <input className="input" placeholder="e.g. Kozhikode" value={form.location} onChange={e => set("location", e.target.value)} />
              </div>
            )}
            {error && <div className="login-error">{error}</div>}
            <button className="btn btn-primary login-submit" disabled={loading}>
              {loading ? "Please wait..." : (mode === "login" ? "Sign in" : "Create account")}
            </button>
          </form>
          <div className="login-switch">
            {mode === "login" ? "Don't have an account? " : "Already have an account? "}
            <button onClick={() => { setMode(m => m === "login" ? "register" : "login"); setError(""); }}>
              {mode === "login" ? "Sign up" : "Sign in"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
