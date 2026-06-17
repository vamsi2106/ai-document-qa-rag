import { apiRequest } from "./client.js";

export function askQuestion(question) {
  return apiRequest("/ask", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question }),
  });
}

export function getSuggestedQuestions(count = 5) {
  return apiRequest(`/suggested-questions?count=${count}`);
}

export function checkHealth() {
  return apiRequest("/");
}
