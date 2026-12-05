import { useEffect } from "react";
import RackArt from "./RackArt";

// Shared frame for the login and sign-up pages.
export default function AuthLayout({ kicker, title, subtitle, children, footer }) {
  useEffect(() => {
    document.title = `${title} · StockRoom`;
    return () => { document.title = "StockRoom"; };
  }, [title]);

  return (
    <div className="auth">
      <aside className="auth-art" aria-hidden="true">
        <div>
          <p className="art-title">Every unit<br /><em>accounted for.</em></p>
          <p className="art-copy">One ledger for everything that comes in, sits on the shelf and goes out.</p>
        </div>
        <RackArt />
        <ul className="art-steps">
          <li><b>01</b> Receive</li>
          <li><b>02</b> Count</li>
          <li><b>03</b> Dispatch</li>
        </ul>
      </aside>

      <main className="auth-panel">
        <div className="auth-card">
          <div className="brand auth-brand">
            <span className="brand-mark" aria-hidden="true">S</span>
            <span className="brand-name">StockRoom</span>
          </div>
          <span className="kicker">{kicker}</span>
          <h1>{title}</h1>
          <p className="auth-sub">{subtitle}</p>
          {children}
          <p className="auth-foot">{footer}</p>
        </div>
      </main>
    </div>
  );
}
