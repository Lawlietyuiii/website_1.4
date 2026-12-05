import { useState } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "../AuthLayout";
import Notice from "../Notice";
import PasswordField from "../PasswordField";
import { useAuth } from "../../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (password.length < 8) return setError("Password must be at least 8 characters");
    if (password !== confirm) return setError("The two passwords do not match");
    setBusy(true);
    try {
      await register(name, email, password); // signs you in, then the route guard opens the app
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      kicker="New account"
      title="Sign up"
      subtitle="Create an account to start tracking stock."
      footer={<>Already have an account? <Link to="/login">Log in</Link></>}
    >
      <form className="auth-form" onSubmit={submit}>
        <Notice error={error} />
        <div className="field">
          <label htmlFor="name">Full name</label>
          <input id="name" type="text" value={name} onChange={(e) => setName(e.target.value)}
            autoComplete="name" autoFocus required maxLength={80} />
        </div>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
            autoComplete="email" required />
        </div>
        <PasswordField id="password" label="Password" value={password}
          onChange={(e) => setPassword(e.target.value)} autoComplete="new-password"
          hint="At least 8 characters." />
        <PasswordField id="confirm" label="Confirm password" value={confirm}
          onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" />
        <button type="submit" className="btn btn-primary auth-submit" disabled={busy}>
          {busy ? "Creating…" : "Create account"}
        </button>
      </form>
    </AuthLayout>
  );
}
