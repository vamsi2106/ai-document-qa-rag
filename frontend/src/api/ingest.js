import { apiRequest } from "./client.js";

export function startIngest() {
  return apiRequest("/ingest/start", { method: "POST" });
}

export function getIngestStatus() {
  return apiRequest("/ingest/status");
}
