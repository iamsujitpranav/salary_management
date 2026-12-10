# AI-Driven Engineering Workflow & Artifacts

This document records how AI tooling was directed intentionally during development while maintaining strict correctness, clean OOP/SOLID design, and test verification.

## Architectural & Prompting Strategy
1. **Requirements Decomposition First**: Mapped the HR Manager persona requirements (CRUD + Country & Job Title Salary Insights + 10k Seeding Performance) into explicit backend boundaries before generating code.
2. **Enforced Engineering Standards**:
   - **Rails Backend**: PostgreSQL, SOLID separation (`Models` vs `Query Objects` vs `Service Objects` vs `Presenters` vs `Thin Controllers`), Rails conventions over configuration, centralized API error handling.
   - **Next.js Frontend**: App Router + TypeScript + Tailwind CSS with a crisp light theme, server-side pagination/filtering for 10,000 records, and dedicated Salary Insights views.
   - **Testing**: RSpec unit/request tests for backend services, queries, validations, and endpoints; Vitest + React Testing Library tests for frontend formatting, API client, and UI components.
3. **Verification Loop**: Every layer was verified immediately after creation (migrations, RSpec suite, seeder timing benchmark, Next.js build & unit tests, and live API + UI smoke test) prior to committing incrementally.
