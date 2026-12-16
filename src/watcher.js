// Watcher: reads open SonarQube Cloud issues for the target project.
// Read-only. The token comes from the environment, never from code or chat.

export async function fetchSonarIssues({
  projectKey,
  token = process.env.SONAR_TOKEN,
  baseUrl = process.env.SONAR_HOST_URL ?? "https://sonarcloud.io",
  fetchImpl = fetch,
} = {}) {
  if (!projectKey) throw new Error("SONAR_PROJECT_KEY is not set");
  const url = new URL("/api/issues/search", baseUrl);
  url.searchParams.set("componentKeys", projectKey);
  url.searchParams.set("resolved", "false");
  url.searchParams.set("ps", "100");
  const headers = token
    ? { Authorization: `Basic ${Buffer.from(`${token}:`).toString("base64")}` }
    : {};
  const res = await fetchImpl(url, { headers });
  if (!res.ok) throw new Error(`SonarQube issues request failed: ${res.status}`);
  const body = await res.json();
  return body.issues ?? [];
}

export async function fetchQualityGate({
  projectKey,
  token = process.env.SONAR_TOKEN,
  baseUrl = process.env.SONAR_HOST_URL ?? "https://sonarcloud.io",
  fetchImpl = fetch,
} = {}) {
  if (!projectKey) throw new Error("SONAR_PROJECT_KEY is not set");
  const url = new URL("/api/qualitygates/project_status", baseUrl);
  url.searchParams.set("projectKey", projectKey);
  const headers = token
    ? { Authorization: `Basic ${Buffer.from(`${token}:`).toString("base64")}` }
    : {};
  const res = await fetchImpl(url, { headers });
  if (!res.ok) throw new Error(`SonarQube quality gate request failed: ${res.status}`);
  const body = await res.json();
  return body.projectStatus?.status ?? "UNKNOWN";
}
