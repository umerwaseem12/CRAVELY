import { money, ORDER_STATUS_LABELS, statusTone } from "../../lib/format";

export function StatCard({ label, value, hint, tone, icon }) {
  return (
    <article className={`stat-card ${tone ? `is-${tone}` : ""}`}>
      <div className="stat-card-top">
        <span>{label}</span>
        {icon ? <span className="stat-card-icon">{icon}</span> : null}
      </div>
      <strong>{value}</strong>
      {hint ? <em>{hint}</em> : null}
    </article>
  );
}

export function RevenueChart({ data = [], valueKey = "revenue", labelKey = "date" }) {
  const max = Math.max(1, ...data.map((row) => Number(row[valueKey]) || 0));

  return (
    <div className="bar-chart" role="img" aria-label="Last 7 days">
      {data.map((row) => {
        const value = Number(row[valueKey]) || 0;
        return (
          <div className="bar-chart-col" key={row[labelKey]}>
            <div className="bar-chart-track">
              <div
                className="bar-chart-bar"
                style={{ height: `${Math.max(4, (value / max) * 100)}%` }}
                title={`${row[labelKey]}: ${money(value)}`}
              />
            </div>
            <span>{new Date(row[labelKey]).toLocaleDateString("en-PK", { weekday: "short" })}</span>
            <em>{money(value)}</em>
          </div>
        );
      })}
    </div>
  );
}

export function StatusBadge({ status }) {
  return (
    <span className={`badge ${statusTone(status)}`}>
      {ORDER_STATUS_LABELS[status] || status}
    </span>
  );
}

export function DashboardTabs({ tabs, active, onChange }) {
  return (
    <div className="dash-tabs" role="tablist">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={active === tab.id}
          className={active === tab.id ? "is-active" : ""}
          onClick={() => onChange(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
