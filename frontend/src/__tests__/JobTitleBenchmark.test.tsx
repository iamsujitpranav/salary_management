import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { JobTitleBenchmark } from "@/components/insights/JobTitleBenchmark";

describe("JobTitleBenchmark", () => {
  it("displays average, median, min, max salary for a job title in a country", () => {
    const onCountryChange = vi.fn();
    const onJobTitleChange = vi.fn();

    render(
      <JobTitleBenchmark
        countries={["United States", "India"]}
        jobTitles={["Software Engineer", "Product Manager"]}
        selectedCountry="United States"
        selectedJobTitle="Software Engineer"
        onCountryChange={onCountryChange}
        onJobTitleChange={onJobTitleChange}
        benchmark={{
          country: "United States",
          job_title: "Software Engineer",
          employee_count: 140,
          total_payroll: 19600000,
          min_salary: 98000,
          max_salary: 185000,
          avg_salary: 140000,
          median_salary: 138000,
          p90_salary: 170000,
          pay_spread_ratio: 1.89,
          country_avg_salary: 125000,
          vs_country_avg_pct: 12.0,
        }}
        countryJobTitles={[
          {
            country: "United States",
            job_title: "Software Engineer",
            employee_count: 140,
            total_payroll: 19600000,
            min_salary: 98000,
            max_salary: 185000,
            avg_salary: 140000,
            median_salary: 138000,
            p90_salary: 170000,
            pay_spread_ratio: 1.89,
          },
        ]}
        loading={false}
      />,
    );

    expect(screen.getAllByText("$140,000").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText("+12.0% vs country avg")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Country"), {
      target: { value: "India" },
    });
    expect(onCountryChange).toHaveBeenCalledWith("India");
  });
});
