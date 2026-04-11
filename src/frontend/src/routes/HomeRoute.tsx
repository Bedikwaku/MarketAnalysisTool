type HomeRouteProps = {
  backendStatus: string;
};

export function HomeRoute({ backendStatus }: HomeRouteProps) {
  return (
    <section className="panel">
      <h2>System Pulse</h2>
      <p>
        Backend health: <strong>{backendStatus}</strong>
      </p>
      <p className="muted">
        Use the Runs Workflow route to create and monitor backtest runs. Sprint
        2 UI delivery starts there.
      </p>
    </section>
  );
}
