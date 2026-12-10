"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Search,
  Eye,
  Pencil,
  Trash2,
  AlertCircle,
  CheckCircle2,
  ArrowUpDown,
} from "lucide-react";
import { salaryApi } from "@/lib/api/client";
import type {
  Employee,
  EmployeeInput,
  FilterOptions,
  PaginationMeta,
} from "@/types/salary";
import { Badge } from "@/components/ui/Badge";
import { Pagination } from "@/components/ui/Pagination";
import { EmployeeFormModal } from "./EmployeeFormModal";
import { EmployeeDetailModal } from "./EmployeeDetailModal";
import { DeleteEmployeeModal } from "./DeleteEmployeeModal";
import {
  formatCurrency,
  formatEmploymentType,
  formatNumber,
} from "@/lib/format";

const EMPTY_FILTERS: FilterOptions = {
  countries: [],
  job_titles: [],
  departments: [],
  employment_types: ["full_time", "part_time", "contract"],
};

export function EmployeeDirectory() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({
    page: 1,
    per_page: 25,
    total_count: 0,
    total_pages: 1,
  });
  const [filterOptions, setFilterOptions] = useState<FilterOptions>(EMPTY_FILTERS);

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [country, setCountry] = useState("");
  const [department, setDepartment] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [employmentType, setEmploymentType] = useState("");
  const [sortBy, setSortBy] = useState("id");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(25);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [viewingEmployee, setViewingEmployee] = useState<Employee | null>(null);
  const [deletingEmployee, setDeletingEmployee] = useState<Employee | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadFilterOptions = useCallback(async () => {
    try {
      const res = await salaryApi.getFilterOptions();
      setFilterOptions(res.data);
    } catch {
      // Keep existing options if refresh fails transiently
    }
  }, []);

  const loadEmployees = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await salaryApi.listEmployees({
        search: debouncedSearch,
        country,
        department,
        job_title: jobTitle,
        employment_type: employmentType,
        sort_by: sortBy,
        sort_dir: sortDir,
        page,
        per_page: perPage,
      });
      setEmployees(res.data);
      setMeta(res.meta);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load employees.",
      );
    } finally {
      setLoading(false);
    }
  }, [
    debouncedSearch,
    country,
    department,
    jobTitle,
    employmentType,
    sortBy,
    sortDir,
    page,
    perPage,
  ]);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      try {
        const res = await salaryApi.getFilterOptions();
        if (!cancelled) setFilterOptions(res.data);
      } catch {
        // Keep existing options if refresh fails transiently
      }
    }
    void run();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      try {
        const res = await salaryApi.listEmployees({
          search: debouncedSearch,
          country,
          department,
          job_title: jobTitle,
          employment_type: employmentType,
          sort_by: sortBy,
          sort_dir: sortDir,
          page,
          per_page: perPage,
        });
        if (!cancelled) {
          setEmployees(res.data);
          setMeta(res.meta);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to load employees.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void run();
    return () => {
      cancelled = true;
    };
  }, [
    debouncedSearch,
    country,
    department,
    jobTitle,
    employmentType,
    sortBy,
    sortDir,
    page,
    perPage,
  ]);

  function showToast(message: string) {
    setToast(message);
    setTimeout(() => setToast(null), 4000);
  }

  async function handleCreateOrUpdate(payload: EmployeeInput) {
    if (editingEmployee) {
      const res = await salaryApi.updateEmployee(editingEmployee.id, payload);
      showToast(`Updated ${res.data.full_name} (${res.data.employee_code}).`);
    } else {
      const res = await salaryApi.createEmployee(payload);
      showToast(`Added ${res.data.full_name} (${res.data.employee_code}).`);
    }
    await Promise.all([loadEmployees(), loadFilterOptions()]);
  }

  async function handleDelete(employee: Employee) {
    await salaryApi.deleteEmployee(employee.id);
    showToast(`Deleted ${employee.full_name} (${employee.employee_code}).`);
    await Promise.all([loadEmployees(), loadFilterOptions()]);
  }

  function handleSort(column: string) {
    if (sortBy === column) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(column);
      setSortDir(column === "salary" ? "desc" : "asc");
    }
    setPage(1);
  }

  function clearFilters() {
    setSearchInput("");
    setDebouncedSearch("");
    setCountry("");
    setDepartment("");
    setJobTitle("");
    setEmploymentType("");
    setPage(1);
  }

  const hasFilters = Boolean(
    searchInput || country || department || jobTitle || employmentType,
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Employee Directory
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Search, filter, add, update, and manage compensation across{" "}
            <span className="font-medium text-slate-900 tabular-nums">
              {formatNumber(meta.total_count)}
            </span>{" "}
            matching records.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingEmployee(null);
            setFormOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-xs hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          Add Employee
        </button>
      </div>

      {toast && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{toast}</span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              aria-label="Search employees"
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search name, code, email, or title..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by country"
            value={country}
            onChange={(e) => {
              setCountry(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="">All Countries</option>
            {filterOptions.countries.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by department"
            value={department}
            onChange={(e) => {
              setDepartment(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="">All Departments</option>
            {filterOptions.departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by job title"
            value={jobTitle}
            onChange={(e) => {
              setJobTitle(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="">All Job Titles</option>
            {filterOptions.job_titles.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by employment type"
            value={employmentType}
            onChange={(e) => {
              setEmploymentType(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="">All Types</option>
            {filterOptions.employment_types.map((type) => (
              <option key={type} value={type}>
                {formatEmploymentType(type)}
              </option>
            ))}
          </select>
        </div>

        {hasFilters && (
          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-medium text-indigo-600 hover:text-indigo-800"
            >
              Reset all filters
            </button>
          </div>
        )}
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold text-slate-600">
              <tr>
                <th className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => handleSort("full_name")}
                    className="inline-flex items-center gap-1 hover:text-slate-900"
                  >
                    Employee
                    <ArrowUpDown className="h-3.5 w-3.5" />
                  </button>
                </th>
                <th className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => handleSort("job_title")}
                    className="inline-flex items-center gap-1 hover:text-slate-900"
                  >
                    Job Title
                    <ArrowUpDown className="h-3.5 w-3.5" />
                  </button>
                </th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => handleSort("country")}
                    className="inline-flex items-center gap-1 hover:text-slate-900"
                  >
                    Country
                    <ArrowUpDown className="h-3.5 w-3.5" />
                  </button>
                </th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort("salary")}
                    className="inline-flex items-center gap-1 hover:text-slate-900"
                  >
                    Salary
                    <ArrowUpDown className="h-3.5 w-3.5" />
                  </button>
                </th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {loading && employees.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-10 text-center text-sm text-slate-500"
                  >
                    Loading employees...
                  </td>
                </tr>
              ) : employees.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-10 text-center text-sm text-slate-500"
                  >
                    No employees match the current search or filters.
                  </td>
                </tr>
              ) : (
                employees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900">
                        {emp.full_name}
                      </div>
                      <div className="text-xs text-slate-500">
                        {emp.employee_code}
                        {emp.email ? ` · ${emp.email}` : ""}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{emp.job_title}</td>
                    <td className="px-4 py-3 text-slate-600">{emp.department}</td>
                    <td className="px-4 py-3 text-slate-700">{emp.country}</td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          emp.employment_type === "full_time"
                            ? "emerald"
                            : emp.employment_type === "contract"
                              ? "amber"
                              : "slate"
                        }
                      >
                        {formatEmploymentType(emp.employment_type)}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-slate-900 tabular-nums">
                      {formatCurrency(emp.salary, emp.currency)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => setViewingEmployee(emp)}
                          aria-label={`View ${emp.full_name}`}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingEmployee(emp);
                            setFormOpen(true);
                          }}
                          aria-label={`Edit ${emp.full_name}`}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-indigo-50 hover:text-indigo-700"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingEmployee(emp)}
                          aria-label={`Delete ${emp.full_name}`}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          meta={meta}
          onPageChange={setPage}
          onPerPageChange={(nextSize) => {
            setPerPage(nextSize);
            setPage(1);
          }}
        />
      </div>

      <EmployeeFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingEmployee(null);
        }}
        onSubmit={handleCreateOrUpdate}
        initialEmployee={editingEmployee}
        filterOptions={filterOptions}
      />

      <EmployeeDetailModal
        employee={viewingEmployee}
        onClose={() => setViewingEmployee(null)}
        onEdit={(emp) => {
          setEditingEmployee(emp);
          setFormOpen(true);
        }}
      />

      <DeleteEmployeeModal
        employee={deletingEmployee}
        onClose={() => setDeletingEmployee(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
