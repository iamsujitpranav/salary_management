import { describe, expect, it, vi, afterEach } from "vitest";
import { ApiError, salaryApi } from "@/lib/api/client";

describe("salaryApi client", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("serializes query parameters for listEmployees", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ data: [], meta: { page: 1, per_page: 25, total_count: 0, total_pages: 1 } }),
    });
    vi.stubGlobal("fetch", fetchMock);

    await salaryApi.listEmployees({ country: "India", page: 2, search: "Rohan" });

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:3001/api/v1/employees?country=India&page=2&search=Rohan",
      expect.objectContaining({ cache: "no-store" }),
    );
  });

  it("throws ApiError with structured details on HTTP 422", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 422,
        json: async () => ({
          error: {
            code: "validation_error",
            message: "Salary must be greater than 0",
            details: { salary: ["must be greater than 0"] },
          },
        }),
      }),
    );

    await expect(
      salaryApi.createEmployee({
        full_name: "Test User",
        job_title: "Engineer",
        country: "India",
        salary: -10,
      }),
    ).rejects.toMatchObject({
      name: "ApiError",
      status: 422,
      code: "validation_error",
    });
    expect(ApiError).toBeDefined();
  });

  it("handles 204 No Content on deleteEmployee", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        status: 204,
      }),
    );

    await expect(salaryApi.deleteEmployee(42)).resolves.toBeUndefined();
  });
});
