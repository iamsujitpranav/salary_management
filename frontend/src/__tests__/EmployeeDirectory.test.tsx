import { render, screen, waitFor, fireEvent, within } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { EmployeeDirectory } from "@/components/employees/EmployeeDirectory";
import { salaryApi } from "@/lib/api/client";

vi.mock("@/lib/api/client", () => {
  class MockApiError extends Error {
    status: number;
    constructor(message: string, status: number) {
      super(message);
      this.status = status;
    }
  }

  return {
    ApiError: MockApiError,
    salaryApi: {
      listEmployees: vi.fn(),
      getFilterOptions: vi.fn(),
      createEmployee: vi.fn(),
      updateEmployee: vi.fn(),
      deleteEmployee: vi.fn(),
    },
  };
});

const SAMPLE_EMPLOYEE = {
  id: 1,
  employee_code: "EMP-00001",
  full_name: "Ada Lovelace",
  email: "ada@company.com",
  job_title: "Staff Engineer",
  department: "Engineering",
  country: "United Kingdom",
  employment_type: "full_time" as const,
  salary: 175000,
  currency: "USD",
  hired_on: "2023-01-15",
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
};

describe("EmployeeDirectory", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(salaryApi.getFilterOptions).mockResolvedValue({
      data: {
        countries: ["United Kingdom", "United States"],
        job_titles: ["Staff Engineer", "Software Engineer"],
        departments: ["Engineering", "Product"],
        employment_types: ["full_time", "part_time", "contract"],
      },
    });
    vi.mocked(salaryApi.listEmployees).mockResolvedValue({
      data: [SAMPLE_EMPLOYEE],
      meta: { page: 1, per_page: 25, total_count: 1, total_pages: 1 },
    });
  });

  it("renders employees and supports adding a new employee", async () => {
    vi.mocked(salaryApi.createEmployee).mockResolvedValue({
      data: {
        ...SAMPLE_EMPLOYEE,
        id: 2,
        employee_code: "EMP-00002",
        full_name: "Grace Hopper",
      },
    });

    render(<EmployeeDirectory />);

    await waitFor(() => {
      expect(screen.getByText("Ada Lovelace")).toBeInTheDocument();
    });
    expect(screen.getByText("$175,000")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /add employee/i }));
    const dialog = screen.getByRole("dialog");
    fireEvent.change(within(dialog).getByLabelText(/full name/i), {
      target: { value: "Grace Hopper" },
    });
    fireEvent.change(within(dialog).getByLabelText(/job title/i), {
      target: { value: "Principal Engineer" },
    });
    fireEvent.change(within(dialog).getByLabelText(/country/i), {
      target: { value: "United States" },
    });
    fireEvent.change(within(dialog).getByLabelText(/annual salary/i), {
      target: { value: "210000" },
    });

    fireEvent.click(within(dialog).getByRole("button", { name: /create employee/i }));

    await waitFor(() => {
      expect(salaryApi.createEmployee).toHaveBeenCalledWith(
        expect.objectContaining({
          full_name: "Grace Hopper",
          job_title: "Principal Engineer",
          country: "United States",
          salary: 210000,
        }),
      );
    });
  });
});
