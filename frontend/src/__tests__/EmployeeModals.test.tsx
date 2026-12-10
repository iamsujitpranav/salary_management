import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { EmployeeDetailModal } from "@/components/employees/EmployeeDetailModal";
import { DeleteEmployeeModal } from "@/components/employees/DeleteEmployeeModal";

const EMPLOYEE = {
  id: 7,
  employee_code: "EMP-00007",
  full_name: "Alan Turing",
  email: "alan@company.com",
  job_title: "Principal Scientist",
  department: "Data",
  country: "United Kingdom",
  employment_type: "full_time" as const,
  salary: 190000,
  currency: "USD",
  hired_on: "2022-05-01",
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
};

describe("EmployeeDetailModal", () => {
  it("renders employee details and triggers edit callback", () => {
    const onClose = vi.fn();
    const onEdit = vi.fn();

    render(
      <EmployeeDetailModal employee={EMPLOYEE} onClose={onClose} onEdit={onEdit} />,
    );

    expect(screen.getByText("Alan Turing")).toBeInTheDocument();
    expect(screen.getByText("EMP-00007")).toBeInTheDocument();
    expect(screen.getByText("Principal Scientist")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /edit employee/i }));
    expect(onClose).toHaveBeenCalled();
    expect(onEdit).toHaveBeenCalledWith(EMPLOYEE);
  });
});

describe("DeleteEmployeeModal", () => {
  it("confirms deletion and closes after resolving", async () => {
    const onClose = vi.fn();
    const onConfirm = vi.fn().mockResolvedValue(undefined);

    render(
      <DeleteEmployeeModal
        employee={EMPLOYEE}
        onClose={onClose}
        onConfirm={onConfirm}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /delete employee/i }));

    await waitFor(() => {
      expect(onConfirm).toHaveBeenCalledWith(EMPLOYEE);
      expect(onClose).toHaveBeenCalled();
    });
  });
});
