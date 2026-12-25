import { useState } from "react";
import {
  BrainCircuit,
  GraduationCap,
  LoaderCircle,
  LockKeyhole,
} from "lucide-react";
import client from "../api/client.js";

export default function AuthScreen({ onAuthenticated }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const payload =
        mode === "register" ? { name, email, password } : { email, password };
      const { data } = await client.post(`/auth/${mode}`, payload);
      localStorage.setItem("studymate_token", data.token);
      onAuthenticated(data.user);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not connect to the server. Check the backend and database.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="brand-icon">
            <BrainCircuit size={25} />
          </div>
          <div>
            <b>StudyMate</b>
            <span>AI LEARNING SPACE</span>
          </div>
        </div>
        <div className="auth-art">
          <div className="art-circle">
            <GraduationCap size={38} />
          </div>
        </div>
        <h1>{mode === "login" ? "Welcome back" : "Create your account"}</h1>
        <p className="auth-subtitle">
          {mode === "login"
            ? "Sign in to continue your learning journey."
            : "Save your notes and study with your personal AI tutor."}
        </p>
        <form onSubmit={submit} className="auth-form">
          {mode === "register" && (
            <label>
              Full name
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                minLength={2}
                maxLength={80}
                required
                placeholder="Your name"
                autoComplete="name"
              />
            </label>
          )}
          <label>
            Email address
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              placeholder="you@example.com"
              autoComplete="email"
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={8}
              maxLength={128}
              required
              placeholder="At least 8 characters"
              autoComplete={
                mode === "login" ? "current-password" : "new-password"
              }
            />
          </label>
          {error && <div className="error-box">{error}</div>}
          <button className="button primary full auth-submit" disabled={busy}>
            {busy ? (
              <>
                <LoaderCircle className="spin" size={16} /> Please wait...
              </>
            ) : (
              <>
                <LockKeyhole size={16} />
                {mode === "login" ? "Sign in" : "Create account"}
              </>
            )}
          </button>
        </form>
        <p className="auth-switch">
          {mode === "login" ? "New to StudyMate?" : "Already have an account?"}{" "}
          <button
            onClick={() => {
              setMode(mode === "login" ? "register" : "login");
              setError("");
            }}
          >
            {mode === "login" ? "Create account" : "Sign in"}
          </button>
        </p>
        <p className="auth-footnote">Your notes are private to your account.</p>
      </div>
    </div>
  );
}
