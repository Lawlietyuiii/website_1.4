export default function Notice({ error, success }) {
  if (!error && !success) return null;
  return (
    <div className={`notice ${error ? "bad" : "ok"}`} role={error ? "alert" : "status"}>
      {error || success}
    </div>
  );
}
