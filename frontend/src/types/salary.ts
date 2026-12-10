export type EmploymentType = "full_time" | "part_time" | "contract";

export interface Employee {
  id: number;
  employee_code: string;
  full_name: string;
  email: string | null;
  job_title: string;
  department: string;
  country: string;
  employment_type: EmploymentType;
  salary: number;
  currency: string;
  hired_on: string | null;
  created_at: string;
  updated_at: string;
}

export interface EmployeeInput {
  employee_code?: string;
  full_name: string;
  email?: string | null;
  job_title: string;
  department?: string;
  country: string;
  employment_type?: EmploymentType;
  salary: number;
  currency?: string;
  hired_on?: string | null;
}

export interface PaginationMeta {
  page: number;
  per_page: number;
  total_count: number;
  total_pages: number;
}

export interface EmployeeQueryParams {
  search?: string;
  country?: string;
  job_title?: string;
  department?: string;
  employment_type?: string;
  min_salary?: string;
  max_salary?: string;
  sort_by?: string;
  sort_dir?: "asc" | "desc";
  page?: number;
  per_page?: number;
}

export interface FilterOptions {
  countries: string[];
  job_titles: string[];
  departments: string[];
  employment_types: EmploymentType[];
}

export interface SalaryMetrics {
  employee_count: number;
  total_payroll: number;
  min_salary: number | null;
  max_salary: number | null;
  avg_salary: number | null;
  median_salary: number | null;
  p90_salary: number | null;
  pay_spread_ratio: number | null;
}

export interface OverviewSummary extends SalaryMetrics {
  country: string | null;
  countries_count: number;
  job_titles_count: number;
  departments_count: number;
}

export interface CountryMetrics extends SalaryMetrics {
  country: string;
}

export interface JobTitleCountryMetrics extends SalaryMetrics {
  country: string;
  job_title: string;
  country_avg_salary?: number | null;
  vs_country_avg_pct?: number | null;
}

export interface DepartmentMetrics extends SalaryMetrics {
  department: string;
  country: string | null;
}

export interface EmploymentTypeMetrics extends SalaryMetrics {
  employment_type: EmploymentType;
  country: string | null;
}

export interface SalaryBand {
  key: string;
  label: string;
  count: number;
  percentage: number;
}

export interface OverviewPayload {
  summary: OverviewSummary;
  departments: DepartmentMetrics[];
  employment_types: EmploymentTypeMetrics[];
  distribution: SalaryBand[];
}
