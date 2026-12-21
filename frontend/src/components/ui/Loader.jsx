export function Loader({ label = "Loading…", className = "" }) {
  return (
    <div className={`loader ${className}`.trim()} role="status">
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
