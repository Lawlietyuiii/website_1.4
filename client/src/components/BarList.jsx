// Horizontal bars: rows = [{ label, value, display, tone? }]
export default function BarList({ rows = [], empty = "Nothing to show yet." }) {
  if (!rows.length) return <p className="empty">{empty}</p>;
  const max = Math.max(...rows.map((r) => r.value), 1);
  return (
    <ul className="barlist">
      {rows.map((r) => (
        <li key={r.label}>
          <div className="barlist-top">
            <span>{r.label}</span>
            <strong>{r.display ?? r.value}</strong>
          </div>
          <div className={`level ${r.tone || "ok"}`}>
            <span style={{ width: `${Math.max(2, (r.value / max) * 100)}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
