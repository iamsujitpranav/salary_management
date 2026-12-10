import type {
  CountryMetrics,
  Employee,
  EmployeeInput,
  EmployeeQueryParams,
  FilterOptions,
  JobTitleCountryMetrics,
  OverviewPayload,
  PaginationMeta,
} from "@/types/salary";

export class ApiError extends Error {
  status: number;
  code?: string;
  details?: Record<string, string[]>;

  constructor(
    message: string,
    status: number,
    code?: string,
    details?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const DEFAULT_API_BASE = "http://localhost:3001";

export function getApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL;
  const base = configured === undefined ? DEFAULT_API_BASE : configured;
  return base.replace(/\/$/, "");
}

function buildQueryString(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      search.set(key, String(value));
    }
  });
  const encoded = search.toString();
  return encoded ? `?${encoded}` : "";
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...init?.headers,
    },
    cache: "no-store",
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const errorObj = payload?.error;
    throw new ApiError(
      errorObj?.message || `Request failed with status ${response.status}`,
      response.status,
      errorObj?.code,
      errorObj?.details,
    );
  }

  return payload as T;
}

export const salaryApi = {
  listEmployees(params: EmployeeQueryParams = {}) {
    const query = buildQueryString(params as Record<string, string | number | undefined>);
    return request<{ data: Employee[]; meta: PaginationMeta }>(`/api/v1/employees${query}`);
  },

  getFilterOptions() {
    return request<{ data: FilterOptions }>("/api/v1/employees/filters");
  },

  getEmployee(id: number) {
    return request<{ data: Employee }>(`/api/v1/employees/${id}`);
  },

  createEmployee(employee: EmployeeInput) {
    return request<{ data: Employee }>("/api/v1/employees", {
      method: "POST",
      body: JSON.stringify({ employee }),
    });
  },

  updateEmployee(id: number, employee: Partial<EmployeeInput>) {
    return request<{ data: Employee }>(`/api/v1/employees/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ employee }),
    });
  },

  deleteEmployee(id: number) {
    return request<void>(`/api/v1/employees/${id}`, {
      method: "DELETE",
    });
  },

  getInsightsOverview(country?: string) {
    const query = buildQueryString({ country });
    return request<{ data: OverviewPayload }>(`/api/v1/insights/overview${query}`);
  },

  getCountryInsights(country?: string) {
    const query = buildQueryString({ country });
    return request<{ data: CountryMetrics[] }>(`/api/v1/insights/countries${query}`);
  },

  getJobTitleInCountry(country: string, jobTitle: string) {
    const query = buildQueryString({ country, job_title: jobTitle });
    return request<{ data: JobTitleCountryMetrics }>(`/api/v1/insights/job_title${query}`);
  },

  getCountryJobTitles(country: string) {
    const query = buildQueryString({ country });
    return request<{ data: JobTitleCountryMetrics[] }>(`/api/v1/insights/country_job_titles${query}`);
  },
};
