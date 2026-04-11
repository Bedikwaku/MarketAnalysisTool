function assertOkResponse(response) {
  if (response.error) {
    throw new Error(response.error.message || "API request failed");
  }
  return response.data;
}

export function createApiClient({ baseUrl, fetchImpl }) {
  async function request(path, options = {}) {
    const response = await fetchImpl(`${baseUrl}${path}`, {
      method: options.method || "GET",
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {})
      },
      body: options.body ? JSON.stringify(options.body) : undefined
    });

    const payload = await response.json();
    return assertOkResponse(payload);
  }

  return {
    listRuns({ projectId, strategyId } = {}) {
      const query = new URLSearchParams();
      if (projectId) {
        query.set("project_id", projectId);
      }
      if (strategyId) {
        query.set("strategy_id", strategyId);
      }
      const suffix = query.size ? `?${query.toString()}` : "";
      return request(`/api/v1/runs${suffix}`);
    }
  };
}
