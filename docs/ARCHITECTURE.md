# Architecture & Design Overview

## System Architecture

The Salary Management Platform is structured as a decoupled two-tier web application backed by PostgreSQL:

```mermaid
flowchart LR
  UI["Next.js Frontend (TypeScript + Tailwind CSS)"] -->|"REST JSON over HTTP"| API["Rails 8 API (/api/v1)"]
  API -->|"Controllers (Thin)"| Services["Service & Query Objects (SOLID / OOP)"]
  Services -->|"ActiveRecord + Aggregations"| DB[("PostgreSQL")]
  Seeder["Seeds::EmployeeSeeder"] -->|"Bulk insert_all! (10,000 rows)"| DB
```

## Design Principles & SOLID Structure

### Backend (`backend/`)
- **Convention over Configuration**: Standard Rails 8 API layout (`app/models`, `app/controllers/api/v1`, `db/migrate`, `spec/`).
- **Single Responsibility (SRP)**:
  - `Employee` model handles schema mapping, enums/constants, and domain validations only.
  - `app/queries/` encapsulates read-only analytical and search SQL/ActiveRecord queries (`Employees::SearchQuery`, `Insights::OverviewQuery`, `Insights::CountryMetricsQuery`, `Insights::JobTitleCountryMetricsQuery`, `Insights::DepartmentBreakdownQuery`, `Insights::SalaryDistributionQuery`).
  - `app/services/` encapsulates state-changing workflows (`Employees::CreateService`, `Employees::UpdateService`, `Employees::DeleteService`, `Seeds::EmployeeSeeder`, `Seeds::SalaryProfileGenerator`).
  - `app/presenters/` encapsulates consistent JSON serialization (`EmployeePresenter`, `PaginationPresenter`).
- **Open/Closed & Dependency Inversion**:
  - Query objects accept explicit filter/repository parameters and return structured value hashes or `ActiveRecord::Relation` objects, allowing independent unit testing and easy extension of new insights without modifying existing controllers.
- **DRY & Shared Concerns**:
  - `Api::ErrorHandler` centralizes `ActiveRecord::RecordNotFound`, `ActiveRecord::RecordInvalid`, and `ActionController::ParameterMissing` error mapping into uniform JSON error envelopes.

### Frontend (`frontend/`)
- **Next.js App Router + TypeScript** with **Tailwind CSS** (light theme palette: slate surfaces, white cards, subtle borders, indigo primary accents, emerald/amber semantic highlights).
- **Clear Separation**:
  - `src/lib/api/` — Typed HTTP client and endpoint wrappers.
  - `src/types/` — Domain interfaces matching API contracts.
  - `src/components/ui/` — Reusable light-theme primitives (Button, Card, Badge, Modal, Pagination).
  - `src/components/employees/` — Search/filter bar, sortable paginated table, Add/Edit employee modal, Delete confirmation modal, employee detail drawer.
  - `src/components/insights/` — Executive KPI cards, Country Min/Avg/Median/Max explorer, Job Title in Country calculator/table, Department breakdown, Salary Band distribution bars.

## Database Schema & Indexing Strategy

Single primary `employees` table optimized for 10,000+ rows and fast analytical queries:
- `id` (bigint primary key)
- `employee_code` (string, unique index — e.g. `EMP-00001`)
- `full_name` (string, indexed)
- `email` (string, nullable/unique when present)
- `job_title` (string, indexed)
- `department` (string, indexed)
- `country` (string, indexed)
- `employment_type` (string, default `'full_time'`, indexed)
- `salary` (numeric(12,2), not null, check `salary > 0`)
- `currency` (string(3), default `'USD'`, not null)
- `hired_on` (date)
- Composite indexes:
  - `(country, job_title)` — directly accelerates "average salary for a job title in a country" and country-scoped job breakdowns.
  - `(country, department)` — accelerates country + department aggregations.
  - `(country, salary)` — accelerates country-level min/max/percentile scans.
