# PayPulse HR — Salary Management & Compensation Insights

An end-to-end salary management and compensation analytics application built for HR Managers handling **10,000+ employees**, using **Ruby on Rails 8**, **PostgreSQL**, **Next.js (TypeScript)**, and **Tailwind CSS** (light theme).

**Live Deployment:** https://salary-management-task.sujitpranavreddy.dev/

- **Salary Insights Dashboard:** https://salary-management-task.sujitpranavreddy.dev/
- **Employee Directory:** https://salary-management-task.sujitpranavreddy.dev/employees
- **API Health Check:** https://salary-management-task.sujitpranavreddy.dev/api/v1/health

---

## Architecture & Engineering Principles

- **Backend (`backend/`)**: Ruby on Rails 8 API following Convention over Configuration, SOLID, and clean OOP:
  - `app/models/employee.rb` — Domain validations, attribute normalization, and auto-generated `employee_code`.
  - `app/queries/employees/` — Server-side search, multi-filter, allowlisted sorting, pagination (`SearchQuery`), and distinct filter metadata (`FilterOptionsQuery`).
  - `app/queries/insights/` — PostgreSQL-native single-pass analytical aggregations (`BaseMetricsQuery` shared base, `OverviewQuery`, `CountryBreakdownQuery`, `JobTitleCountryMetricsQuery`, `DepartmentBreakdownQuery`, `EmploymentTypeBreakdownQuery`, `SalaryDistributionQuery`).
  - `app/services/employees/` & `app/services/seeds/` — Explicit persistence (`CreateService`, `UpdateService`) and high-performance bulk seeding (`EmployeeSeeder`, `NamePoolLoader`, `SalaryProfileGenerator`).
  - `app/presenters/employee_presenter.rb` — Consistent JSON presentation.
  - `app/controllers/concerns/api/error_handler.rb` — Centralized JSON error mapping (`400`, `404`, `422`).
- **Frontend (`frontend/`)**: Next.js 16 (App Router, TypeScript) + Tailwind CSS light-theme UI:
  - `/` — **Salary Insights Dashboard**: Org & country KPIs, interactive Country + Job Title benchmark lookup (avg, median, min, max, `% vs country avg`), all-country summary table, salary band distribution, and department breakdown.
  - `/employees` — **Employee Directory**: Debounced search, multi-facet filters, server-side sorting & pagination (25/50/100 rows), Add/Edit modal, Employee detail modal, and Delete confirmation dialog.
- **Artifacts (`docs/`)**:
  - [Architecture & Schema](docs/ARCHITECTURE.md)
  - [Design Notes & Trade-Offs](docs/DESIGN_NOTES.md)
  - [AI-Driven Engineering Workflow](docs/AI_WORKFLOW.md)

---

## Key Assumptions

1. **Normalized Currency (`USD`)**: All salaries default to `USD` annual base compensation (`DECIMAL(12, 2) > 0`) so cross-country min, max, average, and median comparisons remain consistent.
2. **Required vs. Optional HR Fields**: `full_name`, `job_title`, `country`, and `salary` are required; `department` (default `"General"`), `employment_type` (`full_time`, `part_time`, `contract`), `currency` (`USD`), `email`, `employee_code` (auto-generated if omitted), and `hired_on` enrich HR reporting without slowing down quick data entry.

---

## High-Performance 10,000-Employee Seeding

The seed script combines `backend/db/seeds/data/first_names.txt` (194 names) and `backend/db/seeds/data/last_names.txt` (167 names) via `Seeds::EmployeeSeeder` using batched `Employee.insert_all!` (`batch_size: 2500`, deterministic `Random.new(42)`).

Observed local PostgreSQL 16 timings:
- **Initial 10,000-employee seed** (`bin/rails db:seed`): **2.49s**
- **Idempotent re-run** (`bin/rails db:seed` when >= 10,000 rows exist): **0.012s** (fast no-op)
- **Full clean reseed** (`bin/rails db:reseed` or `RESEED=true bin/rails db:seed`): **2.57s**

---

## Local Setup & Execution

### Prerequisites
- Ruby `3.3.3`, Bundler
- PostgreSQL `16+`
- Node.js `20+`, npm

### 1. Backend Setup (Rails API + PostgreSQL)

```bash
cd backend
bundle install
bin/rails db:create db:migrate db:seed
bin/rails server -p 3001
```

> Note: Configure `PGHOST`, `PGPORT`, `PGUSER`, `PGPASSWORD` (or `DATABASE_URL`) as needed; see `.env.example`.

### 2. Frontend Setup (Next.js + Tailwind CSS)

```bash
cd frontend
npm install
NEXT_PUBLIC_API_URL=http://localhost:3001 npm run dev
```

Open `http://localhost:3000` for **Salary Insights** and `http://localhost:3000/employees` for **Employee Management**.

---

## API Endpoints

| Method | Path | Description |
| :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Health check + DB connectivity + employee count |
| `GET` | `/api/v1/employees` | Paginated, searchable, filterable, sortable employee list |
| `GET` | `/api/v1/employees/filters` | Distinct countries, job titles, departments, employment types |
| `GET` | `/api/v1/employees/:id` | Single employee details |
| `POST` | `/api/v1/employees` | Create employee |
| `PATCH` | `/api/v1/employees/:id` | Update employee |
| `DELETE` | `/api/v1/employees/:id` | Delete employee |
| `GET` | `/api/v1/insights/overview` | Summary KPIs, department breakdown, employment types, salary bands (optional `?country=`) |
| `GET` | `/api/v1/insights/countries` | Min, max, avg, median, P90, spread, payroll per country |
| `GET` | `/api/v1/insights/job_title` | Salary stats for `?country=...&job_title=...` + `% vs country avg` |
| `GET` | `/api/v1/insights/country_job_titles` | All job titles with salary stats within `?country=...` |

---

## Running Tests & Linting

### Backend (RSpec + RuboCop)
```bash
cd backend
bundle exec rspec
bin/rubocop
```

### Frontend (Vitest + ESLint + Production Build)
```bash
cd frontend
npm test
npm run lint
npm run build
```

Or use the root `Makefile` shortcuts (`make test`, `make lint`, `make seed`, `make reseed`, `make build`).

---

## Deployment

- **Live Production URL**: https://salary-management-task.sujitpranavreddy.dev/ (reverse-proxied via Caddy with automatic HTTPS to Next.js on port `7200` and Rails 8 API on port `7201`).
- **Docker Compose**: Run the full stack (`postgres`, `backend`, `frontend`) with:
  ```bash
  docker compose up --build
  ```
- **Render**: A `render.yaml` Blueprint is included at the repository root to provision PostgreSQL, the Rails API service, and the Next.js web service.
