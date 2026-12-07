export function Loader({ label = "Loading…" }) {
  return (
    <div className="loader" role="status">
      <span className="loader-spinner" />
      {label}
    </div>
  );
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="empty-state">
      <h3>{title}</h3>
      {description ? <p>{description}</p> : null}
      {action}
    </div>
  );
}
