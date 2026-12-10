"use client";

import { Briefcase, Globe2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import type { JobTitleCountryMetrics } from "@/types/salary";
import {
  formatCurrency,
  formatNumber,
  formatPercentDelta,
} from "@/lib/format";

interface JobTitleBenchmarkProps {
  countries: string[];
  jobTitles: string[];
  selectedCountry: string;
  selectedJobTitle: string;
  onCountryChange: (country: string) => void;
  onJobTitleChange: (jobTitle: string) => void;
  benchmark: JobTitleCountryMetrics | null;
  countryJobTitles: JobTitleCountryMetrics[];
  loading: boolean;
}

export function JobTitleBenchmark({
  countries,
  jobTitles,
  selectedCountry,
  selectedJobTitle,
  onCountryChange,
  onJobTitleChange,
  benchmark,
  countryJobTitles,
  loading,
}: JobTitleBenchmarkProps) {
  const delta = benchmark?.vs_country_avg_pct ?? null;
  const deltaVariant =
    delta === null ? "slate" : delta >= 0 ? "emerald" : "amber";

  return (
    <Card
      title="Job Title Salary Lookup by Country"
      subtitle="Compare average, median, minimum, and maximum compensation for any role in a specific country"
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label
            htmlFor="benchmark-country"
            className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-700"
          >
            <Globe2 className="h-3.5 w-3.5 text-slate-400" />
            Country
          </label>
          <select
            id="benchmark-country"
            value={selectedCountry}
            onChange={(e) => onCountryChange(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
          >
            {countries.map((country) => (
              <option key={country} value={country}>
                {country}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="benchmark-job-title"
            className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-700"
          >
            <Briefcase className="h-3.5 w-3.5 text-slate-400" />
            Job Title
          </label>
          <select
            id="benchmark-job-title"
            value={selectedJobTitle}
            onChange={(e) => onJobTitleChange(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
          >
            {jobTitles.map((title) => (
              <option key={title} value={title}>
                {title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-5 rounded-xl border border-indigo-100 bg-indigo-50/50 p-4">
        {loading ? (
          <p className="text-sm text-slate-500">Calculating role benchmark...</p>
        ) : benchmark && benchmark.employee_count > 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium uppercase tracking-wider text-indigo-700">
                  {benchmark.job_title} · {benchmark.country}
                </span>
                <Badge variant={deltaVariant}>
                  {formatPercentDelta(delta)} vs country avg
                </Badge>
              </div>
              <p className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
                {formatCurrency(benchmark.avg_salary)}{" "}
                <span className="text-xs font-normal text-slate-500">
                  avg annual salary
                </span>
              </p>
            </div>

            <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-xs sm:grid-cols-4">
              <div>
                <span className="block text-slate-500">Employees</span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {formatNumber(benchmark.employee_count)}
                </span>
              </div>
              <div>
                <span className="block text-slate-500">Median</span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {formatCurrency(benchmark.median_salary)}
                </span>
              </div>
              <div>
                <span className="block text-slate-500">Min</span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {formatCurrency(benchmark.min_salary)}
                </span>
              </div>
              <div>
                <span className="block text-slate-500">Max</span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {formatCurrency(benchmark.max_salary)}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-600">
            No employees found with title{" "}
            <span className="font-medium">{selectedJobTitle}</span> in{" "}
            <span className="font-medium">{selectedCountry}</span>.
          </p>
        )}
      </div>

      {countryJobTitles.length > 0 && (
        <div className="mt-5">
          <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
            All Roles in {selectedCountry} ({countryJobTitles.length})
          </h3>
          <div className="max-h-72 overflow-auto rounded-lg border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="sticky top-0 bg-slate-50 text-xs font-semibold text-slate-600">
                <tr>
                  <th className="px-3.5 py-2.5">Job Title</th>
                  <th className="px-3.5 py-2.5 text-right">Headcount</th>
                  <th className="px-3.5 py-2.5 text-right">Min</th>
                  <th className="px-3.5 py-2.5 text-right">Average</th>
                  <th className="px-3.5 py-2.5 text-right">Median</th>
                  <th className="px-3.5 py-2.5 text-right">Max</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {countryJobTitles.map((row) => {
                  const isSelected = row.job_title === selectedJobTitle;
                  return (
                    <tr
                      key={row.job_title}
                      onClick={() => onJobTitleChange(row.job_title)}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? "bg-indigo-50/70"
                          : "hover:bg-slate-50"
                      }`}
                    >
                      <td className="px-3.5 py-2 font-medium text-slate-900">
                        {row.job_title}
                      </td>
                      <td className="px-3.5 py-2 text-right text-slate-600 tabular-nums">
                        {formatNumber(row.employee_count)}
                      </td>
                      <td className="px-3.5 py-2 text-right text-slate-600 tabular-nums">
                        {formatCurrency(row.min_salary)}
                      </td>
                      <td className="px-3.5 py-2 text-right font-semibold text-slate-900 tabular-nums">
                        {formatCurrency(row.avg_salary)}
                      </td>
                      <td className="px-3.5 py-2 text-right text-slate-600 tabular-nums">
                        {formatCurrency(row.median_salary)}
                      </td>
                      <td className="px-3.5 py-2 text-right text-slate-600 tabular-nums">
                        {formatCurrency(row.max_salary)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Card>
  );
}
