import { useState } from "react";

export default function PasswordField({ id, label, value, onChange, autoComplete, hint }) {
  const [show, setShow] = useState(false);
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="pw">
        <input id={id} type={show ? "text" : "password"} value={value} onChange={onChange}
          autoComplete={autoComplete} required />
        <button type="button" className="pw-toggle" onClick={() => setShow((s) => !s)}
          aria-pressed={show} aria-label={show ? "Hide password" : "Show password"}>
          {show ? "Hide" : "Show"}
        </button>
      </div>
      {hint && <span className="hint">{hint}</span>}
    </div>
  );
}
