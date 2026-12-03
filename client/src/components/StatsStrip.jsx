export default function StatsStrip({ stats = [] }) {
  return (
    <section className="stats" aria-label="Summary">
      {stats.map((s) => (
        <div key={s.label} className={`stat ${s.tone || ""}`}>
          <span className="stat-label">{s.label}</span>
          <span className="stat-value">{s.value}</span>
          <span className="stat-note">{s.note}</span>
        </div>
      ))}
    </section>
  );
}
