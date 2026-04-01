import { useState, useEffect } from "react";
import { AuthContext } from "./context/AuthContext";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import "./App.css";

export default function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("sw_token"));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      fetch(`/api/auth/me?token=${token}`)
        .then(r => r.ok ? r.json() : null)
        .then(u => { setUser(u); setLoading(false); })
        .catch(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [token]);

  const login = (t, u) => { localStorage.setItem("sw_token", t); setToken(t); setUser(u); };
  const logout = () => { localStorage.removeItem("sw_token"); setToken(null); setUser(null); };

  if (loading) return <div className="loading-screen"><div className="loader" /></div>;

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {user ? <Dashboard /> : <Login />}
    </AuthContext.Provider>
  );
}
