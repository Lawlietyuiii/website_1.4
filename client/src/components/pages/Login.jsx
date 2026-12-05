import { useState } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "../AuthLayout";
import Notice from "../Notice";
import PasswordField from "../PasswordField";
import { useAuth } from "../../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await login(email, password); // on success the route guard moves us into the app
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      kicker="Access control"
      title="Log in"
      subtitle="Sign in to see what is on the shelf."
      footer={<>No account yet? <Link to="/register">Create one</Link></>}
    >
      <form className="auth-form" onSubmit={submit}>
        <Notice error={error} />
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
            autoComplete="username" autoFocus required />
        </div>
        <PasswordField id="password" label="Password" value={password}
          onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
        <button type="submit" className="btn btn-primary auth-submit" disabled={busy}>
          {busy ? "Checking…" : "Log in"}
        </button>
      </form>
    </AuthLayout>
  );
}
