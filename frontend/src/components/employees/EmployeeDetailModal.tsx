"use client";

import { Modal } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";
import type { Employee } from "@/types/salary";
import { formatCurrency, formatEmploymentType } from "@/lib/format";

interface EmployeeDetailModalProps {
  employee: Employee | null;
  onClose: () => void;
  onEdit: (employee: Employee) => void;
}

export function EmployeeDetailModal({
  employee,
  onClose,
  onEdit,
}: EmployeeDetailModalProps) {
  if (!employee) return null;

  const details = [
    { label: "Employee Code", value: employee.employee_code },
    { label: "Work Email", value: employee.email ?? "—" },
    { label: "Job Title", value: employee.job_title },
    { label: "Department", value: employee.department },
    { label: "Country", value: employee.country },
    {
      label: "Employment Type",
      value: formatEmploymentType(employee.employment_type),
    },
    {
      label: "Annual Salary",
      value: `${formatCurrency(employee.salary, employee.currency)} (${employee.currency})`,
    },
    { label: "Hire Date", value: employee.hired_on ?? "—" },
  ];

  return (
    <Modal
      open={Boolean(employee)}
      onClose={onClose}
      title={employee.full_name}
      subtitle={`${employee.job_title} · ${employee.country}`}
    >
      <div className="mb-4 flex items-center justify-between rounded-xl border border-indigo-100 bg-indigo-50/60 px-4 py-3">
        <div>
          <span className="text-xs font-medium text-indigo-700">
            Annual Base Compensation
          </span>
          <p className="text-2xl font-bold text-slate-900 tabular-nums">
            {formatCurrency(employee.salary, employee.currency)}
          </p>
        </div>
        <Badge variant="indigo">
          {formatEmploymentType(employee.employment_type)}
        </Badge>
      </div>

      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {details.map(({ label, value }) => (
          <div
            key={label}
            className="rounded-lg border border-slate-100 bg-slate-50/70 px-3.5 py-2.5"
          >
            <dt className="text-xs text-slate-500">{label}</dt>
            <dd className="mt-0.5 text-sm font-medium text-slate-900">
              {value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-5 flex justify-end gap-2.5 border-t border-slate-100 pt-4">
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Close
        </button>
        <button
          type="button"
          onClick={() => {
            onClose();
            onEdit(employee);
          }}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          Edit Employee
        </button>
      </div>
    </Modal>
  );
}
