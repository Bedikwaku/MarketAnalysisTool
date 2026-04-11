type AsyncStateProps = {
  loading?: boolean;
  errorMessage?: string;
};

export function AsyncState({ loading, errorMessage }: AsyncStateProps) {
  if (loading) {
    return <p className="muted">Loading...</p>;
  }
  if (errorMessage) {
    return <div className="error-box">{errorMessage}</div>;
  }
  return null;
}
