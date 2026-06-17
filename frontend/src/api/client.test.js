import { describe, it, expect, vi, afterEach } from "vitest";
import { apiRequest, ApiError } from "./client.js";

describe("apiRequest", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("throws offline ApiError when network fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network")));
    await expect(apiRequest("/")).rejects.toSatisfy(
      (err) => err instanceof ApiError && err.offline === true
    );
  });

  it("returns JSON on success", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ status: "ok" }),
      })
    );
    const data = await apiRequest("/");
    expect(data).toEqual({ status: "ok" });
  });

  it("throws ApiError with server message on 4xx/5xx", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 400,
        json: async () => ({ detail: "bad request" }),
      })
    );
    await expect(apiRequest("/upload")).rejects.toSatisfy(
      (err) => err instanceof ApiError && err.message === "bad request"
    );
  });
});
