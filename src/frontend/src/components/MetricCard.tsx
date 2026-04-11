type MetricCardProps = {
  label: string;
  value: string;
};

export function MetricCard({ label, value }: MetricCardProps) {
  return (
    <article
      style={{
        border: "1px solid rgba(19, 32, 49, 0.15)",
        borderRadius: "10px",
        padding: "0.75rem",
        background: "rgba(255, 255, 255, 0.76)",
      }}
    >
      <div className="muted" style={{ fontSize: "0.8rem" }}>
        {label}
      </div>
      <div style={{ fontWeight: 700 }}>{value}</div>
    </article>
  );
}
