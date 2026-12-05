import { useLocation } from "react-router-dom";
import { NAV } from "../lib/nav";

export default function PageHead({ title, subtitle, children }) {
  const { pathname } = useLocation();
  const here = NAV.find((n) => (n.end ? pathname === n.to : pathname.startsWith(n.to)));
  return (
    <header className="page-head">
      <div>
        {here && <span className="kicker">Section {here.code}</span>}
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {children && <div className="head-actions">{children}</div>}
    </header>
  );
}
