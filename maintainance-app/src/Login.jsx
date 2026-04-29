// src/Login.jsx
import React, { useState } from "react";
import { authApi, saveToken } from "./api";

export default function Login({ onLogin }) {
  const [mode,     setMode]     = useState("login");
  const [name,     setName]     = useState("");
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState("");

  const handleSubmit = async () => {
    setError("");
    if (!email.trim() || !password.trim()) {
      setError("Email and password are required.");
      return;
    }
    if (mode === "signup" && !name.trim()) {
      setError("Name is required.");
      return;
    }

    setLoading(true);
    try {
      const data = mode === "login"
        ? await authApi.login(email.trim(), password)
        : await authApi.signup(name.trim(), email.trim(), password);

      saveToken(data.token);
      onLogin(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleSubmit();
  };

  return (
    <div className="login-page">
      <div className="login-card">

        <div className="login-brand">
          <div className="login-brand__tag">IT Operations</div>
          <div className="login-brand__title">Maintenance Tracker</div>
          <div className="login-brand__sub">
            {mode === "login" ? "Sign in to your account" : "Create a new account"}
          </div>
        </div>

        <div className="login-fields">
          {mode === "signup" && (
            <div className="login-field">
              <label className="login-label">Full Name</label>
              <input
                className="form-input"
                type="text"
                placeholder="John Doe"
                value={name}
                onChange={e => setName(e.target.value)}
                onKeyDown={handleKeyDown}
              />
            </div>
          )}

          <div className="login-field">
            <label className="login-label">Email</label>
            <input
              className="form-input"
              type="email"
              placeholder="you@company.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              onKeyDown={handleKeyDown}
            />
          </div>

          <div className="login-field">
            <label className="login-label">Password</label>
            <input
              className="form-input"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              onKeyDown={handleKeyDown}
            />
          </div>
        </div>

        {error && <div className="login-error">✕ {error}</div>}

        <button
          className="btn btn--primary login-submit"
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? "Please wait…" : mode === "login" ? "Sign In" : "Create Account"}
        </button>

        <div className="login-footer">
          {mode === "login" ? (
            <button className="login-link" onClick={() => { setMode("signup"); setError(""); }}>
              Don't have an account? Sign up
            </button>
          ) : (
            <button className="login-link" onClick={() => { setMode("login"); setError(""); }}>
              ← Back to sign in
            </button>
          )}
        </div>

      </div>
    </div>
  );
}
