"use client";

import { useState, type FormEvent } from "react";
import { Modal } from "@/components/ui/Modal";
import { ApiError } from "@/lib/api/client";
import type {
  Employee,
  EmployeeInput,
  EmploymentType,
  FilterOptions,
} from "@/types/salary";

interface EmployeeFormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (payload: EmployeeInput) => Promise<void>;
  initialEmployee?: Employee | null;
  filterOptions: FilterOptions;
}

function buildInitialForm(initialEmployee?: Employee | null) {
  if (initialEmployee) {
    return {
      employee_code: initialEmployee.employee_code ?? "",
      full_name: initialEmployee.full_name,
      email: initialEmployee.email ?? "",
      job_title: initialEmployee.job_title,
      department: initialEmployee.department,
      country: initialEmployee.country,
      employment_type: initialEmployee.employment_type,
      salary: String(initialEmployee.salary),
      currency: initialEmployee.currency || "USD",
      hired_on: initialEmployee.hired_on ?? "",
    };
  }

  return {
    employee_code: "",
    full_name: "",
    email: "",
    job_title: "",
    department: "Engineering",
    country: "United States",
    employment_type: "full_time" as EmploymentType,
    salary: "",
    currency: "USD",
    hired_on: "",
  };
}

function EmployeeFormBody({
  onClose,
  onSubmit,
  initialEmployee,
  filterOptions,
}: Omit<EmployeeFormModalProps, "open">) {
  const isEditing = Boolean(initialEmployee);
  const [form, setForm] = useState(() => buildInitialForm(initialEmployee));
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setErrorMessage(null);

    const parsedSalary = Number(form.salary);
    if (!Number.isFinite(parsedSalary) || parsedSalary <= 0) {
      setErrorMessage("Salary must be a positive number.");
      return;
    }

    setSubmitting(true);
    try {
      const payload: EmployeeInput = {
        full_name: form.full_name.trim(),
        job_title: form.job_title.trim(),
        country: form.country.trim(),
        salary: parsedSalary,
        department: form.department.trim() || "General",
        employment_type: form.employment_type,
        currency: form.currency.trim().toUpperCase() || "USD",
        email: form.email.trim() || null,
        hired_on: form.hired_on || null,
      };
      if (form.employee_code.trim()) {
        payload.employee_code = form.employee_code.trim();
      }

      await onSubmit(payload);
      onClose();
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else if (err instanceof Error) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Unable to save employee.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {errorMessage && (
        <div
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
        >
          {errorMessage}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label
            htmlFor="emp-full-name"
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Full Name <span className="text-rose-600">*</span>
          </label>
          <input
            id="emp-full-name"
            required
            type="text"
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            placeholder="e.g. Jordan Rivera"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="emp-job-title"
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Job Title <span className="text-rose-600">*</span>
          </label>
          <input
            id="emp-job-title"
            required
            list="job-title-suggestions"
            type="text"
            value={form.job_title}
            onChange={(e) => setForm({ ...form, job_title: e.target.value })}
            placeholder="e.g. Senior Software Engineer"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
          <datalist id="job-title-suggestions">
            {filterOptions.job_titles.map((title) => (
              <option key={title} value={title} />
            ))}
          </datalist>
        </div>

        <div>
          <label
            htmlFor="emp-country"
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Country <span className="text-rose-600">*</span>
          </label>
          <input
            id="emp-country"
            required
            list="country-suggestions"
            type="text"
            value={form.country}
            onChange={(e) => setForm({ ...form, country: e.target.value })}
            placeholder="e.g. United States"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
          <datalist id="country-suggestions">
            {filterOptions.countries.map((country) => (
              <option key={country} value={country} />
            ))}
          </datalist>
        </div>

        <div>
          <label
            htmlFor="emp-salary"
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Annual Salary (USD) <span className="text-rose-600">*</span>
          </label>
          <input
            id="emp-salary"
            required
            type="number"
            min="1"
            step="0.01"
            value={form.salary}
            onChange={(e) => setForm({ ...form, salary: e.target.value })}
            placeholder="e.g. 135000"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="emp-department"
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Department
          </label>
          <input
            id="emp-department"
            list="department-suggestions"
            type="text"
            value={form.department}
            onChange={(e) => setForm({ ...form, department: e.target.value })}
            placeholder="e.g. Engineering"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
          <datalist id="department-suggestions">
            {filterOptions.departments.map((dept) => (
              <option key={dept} value={dept} />
            ))}
          </datalist>
        </div>

        <div>
          <label
            htmlFor="emp-employment-type"
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Employment Type
          </label>
          <select
            id="emp-employment-type"
            value={form.employment_type}
            onChange={(e) =>
              setForm({
                ...form,
                employment_type: e.target.value as EmploymentType,
              })
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
          >
            <option value="full_time">Full-Time</option>
            <option value="part_time">Part-Time</option>
            <option value="contract">Contract</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="emp-hired-on"
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Hire Date
          </label>
          <input
            id="emp-hired-on"
            type="date"
            value={form.hired_on}
            onChange={(e) => setForm({ ...form, hired_on: e.target.value })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="emp-email"
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Work Email
          </label>
          <input
            id="emp-email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="name@company.com"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="emp-code"
            className="mb-1 block text-xs font-medium text-slate-700"
          >
            Employee Code
          </label>
          <input
            id="emp-code"
            type="text"
            value={form.employee_code}
            onChange={(e) =>
              setForm({ ...form, employee_code: e.target.value })
            }
            placeholder="Auto-generated if blank"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-4">
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-xs hover:bg-indigo-700 disabled:opacity-60"
        >
          {submitting
            ? "Saving..."
            : isEditing
              ? "Save Changes"
              : "Create Employee"}
        </button>
      </div>
    </form>
  );
}

export function EmployeeFormModal({
  open,
  onClose,
  onSubmit,
  initialEmployee,
  filterOptions,
}: EmployeeFormModalProps) {
  const isEditing = Boolean(initialEmployee);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? "Edit Employee" : "Add Employee"}
      subtitle={
        isEditing
          ? `Update compensation and profile for ${initialEmployee?.employee_code}`
          : "Create a new employee record. Employee code is auto-generated if left blank."
      }
    >
      {open && (
        <EmployeeFormBody
          key={initialEmployee?.id ?? "new"}
          onClose={onClose}
          onSubmit={onSubmit}
          initialEmployee={initialEmployee}
          filterOptions={filterOptions}
        />
      )}
    </Modal>
  );
}
