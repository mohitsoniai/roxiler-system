export default function StatCard({ label, value, hint, icon: Icon, tone = 'primary' }) {
  const iconClass =
    tone === 'success'
      ? 'stat-icon success'
      : tone === 'warning'
      ? 'stat-icon warning'
      : 'stat-icon';

  return (
    <div className="stat-card">
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
        {hint && <div className="stat-hint">{hint}</div>}
      </div>
      {Icon && (
        <div className={iconClass}>
          <Icon size={22} />
        </div>
      )}
    </div>
  );
}
