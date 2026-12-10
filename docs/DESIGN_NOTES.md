# Design Notes, Trade-Offs & Performance Considerations

## 1. Domain Modeling Trade-Offs
- **Normalized Base Currency (`USD`)**:
  - Storing `salary` as `DECIMAL(12, 2)` with `currency` (defaulting to `USD`) ensures cross-country comparisons (`min`, `max`, `avg`, `median`) are mathematically valid without mixing local currencies (e.g., INR vs EUR vs USD).
  - An alternative would be storing local currency + FX conversion rates table; for an HR salary benchmarking tool at 10k scale, USD-normalized annual compensation with explicit `currency` labeling is clear, fast, and unambiguous.
- **Additional Meaningful HR Fields**:
  - Beyond the required `full_name`, `job_title`, `country`, and `salary`, the model captures `employee_code`, `email`, `department`, `employment_type` (`full_time`, `part_time`, `contract`), `currency`, and `hired_on`.
  - Only `full_name`, `job_title`, `country`, and `salary` are strictly required in the UI form; the remaining fields have sensible defaults or auto-generation (`employee_code`) so HR Managers can add employees rapidly while still unlocking rich department and tenure insights.

## 2. Database & Query Performance (10,000+ Employees)
- **PostgreSQL Native Aggregations**:
  - Instead of loading 10,000 ActiveRecord models into Ruby memory, all insight metrics (`MIN`, `MAX`, `AVG`, `COUNT`, `SUM`, `PERCENTILE_CONT(0.5)` for median, `PERCENTILE_CONT(0.9)` for P90, and `CASE` salary band histograms) execute directly inside PostgreSQL in single-pass aggregate queries.
- **Server-Side Pagination & Search**:
  - Loading 10,000 rows into the browser DOM would degrade UI responsiveness. The `/api/v1/employees` endpoint enforces server-side pagination (default 25 rows/page, max 100), SQL `ILIKE` search across name/code/email/job title, and indexed filtering by country, department, job title, and employment type.
- **Composite Indexes**:
  - `(country, job_title)` makes the core requirement ("Average salary for the given Job Title in a country") an index-assisted query.

## 3. High-Performance Seeding Strategy
- Engineers run `rails db:seed` repeatedly during development and testing, so runtime and idempotency matter:
  - **Bulk Insert (`insert_all!`)**: Inserting 10,000 records individually via `Employee.create!` executes 10,000+ round-trip SQL `INSERT` statements plus ActiveRecord callbacks/validations (~10–25 seconds). Using `Employee.insert_all!` in chunks (2,500 rows per batch inside a transaction) reduces 10,000 inserts to 4 SQL statements, benchmarked locally at **2.49 seconds** (and **2.57 seconds** for a full `db:reseed`).
  - **In-Memory Name Pool**: `first_names.txt` and `last_names.txt` are read once into memory, stripped/deduplicated, and sampled deterministically (configurable `SEED` env var) to generate 10,000 realistic full names.
  - **Idempotency & Modes**: By default, if `employees` already contains `>= 10_000` records, re-running `db:seed` is a fast no-op (**0.012 seconds** locally) unless `RESEED=true` is passed (which replaces cleanly). `EMP_COUNT` allows overriding target count for quick smoke tests.

## 4. Meaningful HR Metrics Beyond Minimum Requirements
- **Median (P50) & P90 Salary**: Averages are sensitive to high-paid executive outliers; median and P90 help HR Managers assess typical pay and upper-band spread.
- **Salary Distribution Bands**: Visualizes workforce clustering across compensation tiers (`<$60k`, `$60k–$99k`, `$100k–$139k`, `$140k–$179k`, `$180k+`).
- **Department & Employment Type Breakdown**: Enables spotting cross-functional pay disparities within a country.
- **Pay Spread Ratio (`Max / Min`)**: Highlights range width per country or role.
