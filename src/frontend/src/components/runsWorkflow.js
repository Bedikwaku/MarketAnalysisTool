export async function loadRunCards({ apiClient, projectId }) {
  const runs = await apiClient.listRuns({ projectId });
  return runs.map((run) => ({
    id: run.id,
    status: run.status,
    datasetVersion: run.dataset_version,
    seed: run.seed
  }));
}
