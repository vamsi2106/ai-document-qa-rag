import { apiRequest } from "./client.js";

export function listDocuments() {
  return apiRequest("/documents");
}

export function uploadPdfs(files) {
  const form = new FormData();
  for (const file of files) {
    form.append("files", file);
  }
  return apiRequest("/upload", { method: "POST", body: form });
}
