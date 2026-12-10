"use client";

import { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import type { Employee } from "@/types/salary";
import { formatCurrency } from "@/lib/format";

interface DeleteEmployeeModalProps {
  employee: Employee | null;
  onClose: () => void;
  onConfirm: (employee: Employee) => Promise<void>;
}

export function DeleteEmployeeModal({
  employee,
  onClose,
  onConfirm,
}: DeleteEmployeeModalProps) {
  const [deleting, setDeleting] = useState(false);

  if (!employee) return null;

  async function handleConfirm() {
    if (!employee) return;
    setDeleting(true);
    try {
      await onConfirm(employee);
      onClose();
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Modal
      open={Boolean(employee)}
      onClose={onClose}
      title="Delete Employee"
      maxWidthClass="max-w-md"
    >
      <div className="flex items-start gap-3">
        <div className="rounded-full bg-rose-50 p-2 text-rose-600">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <div className="text-sm text-slate-600">
          <p>
            Are you sure you want to remove{" "}
            <span className="font-semibold text-slate-900">
              {employee.full_name}
            </span>{" "}
            ({employee.employee_code})?
          </p>
          <p className="mt-1.5 text-xs text-slate-500">
            {employee.job_title} · {employee.country} ·{" "}
            {formatCurrency(employee.salary, employee.currency)}
          </p>
        </div>
      </div>

      <div className="mt-6 flex justify-end gap-2.5">
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={deleting}
          onClick={() => void handleConfirm()}
          className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700 disabled:opacity-60"
        >
          {deleting ? "Deleting..." : "Delete Employee"}
        </button>
      </div>
    </Modal>
  );
}
