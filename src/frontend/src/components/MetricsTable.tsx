type MetricsTableProps = {
  title: string;
  leftRunLabel: string;
  rightRunLabel: string;
  metrics: Array<{
    key: string;
    leftValue: string;
    rightValue: string;
  }>;
};

export function MetricsTable({
  title,
  leftRunLabel,
  rightRunLabel,
  metrics,
}: MetricsTableProps) {
  return (
    <section>
      <h3>{title}</h3>
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          fontSize: "0.95rem",
        }}
      >
        <thead>
          <tr>
            <th
              style={{
                textAlign: "left",
                borderBottom: "1px solid rgba(19, 32, 49, 0.2)",
              }}
            >
              Metric
            </th>
            <th
              style={{
                textAlign: "left",
                borderBottom: "1px solid rgba(19, 32, 49, 0.2)",
              }}
            >
              {leftRunLabel}
            </th>
            <th
              style={{
                textAlign: "left",
                borderBottom: "1px solid rgba(19, 32, 49, 0.2)",
              }}
            >
              {rightRunLabel}
            </th>
          </tr>
        </thead>
        <tbody>
          {metrics.map((metric) => (
            <tr key={metric.key}>
              <td style={{ padding: "0.35rem 0" }}>{metric.key}</td>
              <td>{metric.leftValue}</td>
              <td>{metric.rightValue}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
