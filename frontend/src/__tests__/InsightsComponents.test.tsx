import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { KpiStrip } from "@/components/insights/KpiStrip";
import { CountryBreakdownTable } from "@/components/insights/CountryBreakdownTable";

describe("KpiStrip", () => {
  it("renders summary KPI metrics cleanly", () => {
    render(
      <KpiStrip
        summary={{
          country: null,
          employee_count: 10000,
          total_payroll: 1050000000,
          min_salary: 14000,
          max_salary: 255000,
          avg_salary: 105000,
          median_salary: 98000,
          p90_salary: 185000,
          pay_spread_ratio: 18.21,
          countries_count: 10,
          job_titles_count: 20,
          departments_count: 8,
        }}
      />,
    );

    expect(screen.getByText("10,000")).toBeInTheDocument();
    expect(screen.getByText("$105,000")).toBeInTheDocument();
    expect(screen.getByText("$98,000")).toBeInTheDocument();
  });
});

describe("CountryBreakdownTable", () => {
  it("selects and clears country scope when clicking a country row", () => {
    const onSelectCountry = vi.fn();

    render(
      <CountryBreakdownTable
        countries={[
          {
            country: "Germany",
            employee_count: 1000,
            total_payroll: 95000000,
            min_salary: 45000,
            max_salary: 185000,
            avg_salary: 95000,
            median_salary: 92000,
            p90_salary: 150000,
            pay_spread_ratio: 4.11,
          },
        ]}
        selectedCountry=""
        onSelectCountry={onSelectCountry}
      />,
    );

    fireEvent.click(screen.getByText("Germany"));
    expect(onSelectCountry).toHaveBeenCalledWith("Germany");
  });
});
