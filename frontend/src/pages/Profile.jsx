import { useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import "./Profile.css";

const SKIN_TONES = ["fair", "light", "medium", "tan", "dark"];
const BODY_TYPES = ["slim", "average", "athletic", "plus"];
const GENDERS   = ["male", "female", "neutral"];

export default function Profile() {
  const { user, token, login } = useContext(AuthContext);

  const [form, setForm] = useState({
    name:      user?.name      || "",
    location:  user?.location  || "",
    gender:    user?.gender    || "neutral",
    skin_tone: user?.skin_tone || "medium",
    body_type: user?.body_type || "average",
  });

  const [saving,  setSaving]  = useState(false);
  const [success, setSuccess] = useState(false);
  const [error,   setError]   = useState("");

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const save = async (e) => {
    e.preventDefault();
    setSaving(true); setError(""); setSuccess(false);
    try {
      const res = await fetch(`/api/auth/profile?token=${token}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Failed to save");
      // Refresh AuthContext user so Dashboard weather re-fetches with new city
      login(token, data);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="profile-page">
      <div className="profile-avatar-block">
        <div className="profile-avatar-circle">
          {user?.name?.[0]?.toUpperCase()}
        </div>
        <div className="profile-avatar-name">{user?.name}</div>
        <div className="profile-avatar-email">{user?.email}</div>
      </div>

      <form className="profile-form" onSubmit={save}>
        <div className="profile-section-title">Personal Details</div>

        <div className="profile-field">
          <label>Full Name</label>
          <input
            value={form.name}
            onChange={e => set("name", e.target.value)}
            placeholder="Your name"
          />
        </div>

        <div className="profile-field">
          <label>City <span className="hint">Used for weather-based outfit suggestions</span></label>
          <input
            value={form.location}
            onChange={e => set("location", e.target.value)}
            placeholder="e.g. Mumbai, Chennai, Delhi"
          />
        </div>

        <div className="profile-section-title" style={{ marginTop: "1.5rem" }}>Style Preferences</div>
        <p className="profile-hint-text">These help the AI avatar and styling rules work better for you.</p>

        <div className="profile-field">
          <label>Gender</label>
          <div className="chip-group">
            {GENDERS.map(g => (
              <button
                key={g} type="button"
                className={`chip ${form.gender === g ? "active" : ""}`}
                onClick={() => set("gender", g)}
              >
                {g.charAt(0).toUpperCase() + g.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="profile-field">
          <label>Skin Tone</label>
          <div className="chip-group">
            {SKIN_TONES.map(s => (
              <button
                key={s} type="button"
                className={`chip ${form.skin_tone === s ? "active" : ""}`}
                onClick={() => set("skin_tone", s)}
              >
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="profile-field">
          <label>Body Type</label>
          <div className="chip-group">
            {BODY_TYPES.map(b => (
              <button
                key={b} type="button"
                className={`chip ${form.body_type === b ? "active" : ""}`}
                onClick={() => set("body_type", b)}
              >
                {b.charAt(0).toUpperCase() + b.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {error   && <div className="profile-error">⚠ {error}</div>}
        {success && <div className="profile-success">✔ Profile saved successfully!</div>}

        <button className="profile-save-btn" type="submit" disabled={saving}>
          {saving ? "Saving…" : "Save Profile"}
        </button>
      </form>
    </div>
  );
}
