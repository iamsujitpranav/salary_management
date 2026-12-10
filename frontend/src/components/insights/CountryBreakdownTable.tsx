"use client";

import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import type { CountryMetrics } from "@/types/salary";
import {
  formatCompactCurrency,
  formatCurrency,
  formatNumber,
} from "@/lib/format";

interface CountryBreakdownTableProps {
  countries: CountryMetrics[];
  selectedCountry: string;
  onSelectCountry: (country: string) => void;
}

export function CountryBreakdownTable({
  countries,
  selectedCountry,
  onSelectCountry,
}: CountryBreakdownTableProps) {
  return (
    <Card
      title="Country Compensation Summary"
      subtitle="Minimum, maximum, average, median, and P90 salary across every country. Click a row to scope the dashboard."
      action={
        selectedCountry ? (
          <button
            type="button"
            onClick={() => onSelectCountry("")}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Clear country filter
          </button>
        ) : undefined
      }
    >
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold text-slate-600">
            <tr>
              <th className="px-4 py-3">Country</th>
              <th className="px-4 py-3 text-right">Employees</th>
              <th className="px-4 py-3 text-right">Min Salary</th>
              <th className="px-4 py-3 text-right">Average Salary</th>
              <th className="px-4 py-3 text-right">Median (P50)</th>
              <th className="px-4 py-3 text-right">Max Salary</th>
              <th className="px-4 py-3 text-right">P90</th>
              <th className="px-4 py-3 text-right">Spread</th>
              <th className="px-4 py-3 text-right">Total Payroll</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {countries.map((row) => {
              const active = selectedCountry === row.country;
              return (
                <tr
                  key={row.country}
                  onClick={() => onSelectCountry(active ? "" : row.country)}
                  className={`cursor-pointer transition-colors ${
                    active ? "bg-indigo-50/70" : "hover:bg-slate-50"
                  }`}
                >
                  <td className="px-4 py-3 font-medium text-slate-900">
                    <div className="flex items-center gap-2">
                      <span>{row.country}</span>
                      {active && <Badge variant="indigo">Filtered</Badge>}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right text-slate-700 tabular-nums">
                    {formatNumber(row.employee_count)}
                  </td>
                  <td className="px-4 py-3 text-right text-slate-600 tabular-nums">
                    {formatCurrency(row.min_salary)}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-slate-900 tabular-nums">
                    {formatCurrency(row.avg_salary)}
                  </td>
                  <td className="px-4 py-3 text-right text-slate-700 tabular-nums">
                    {formatCurrency(row.median_salary)}
                  </td>
                  <td className="px-4 py-3 text-right text-slate-600 tabular-nums">
                    {formatCurrency(row.max_salary)}
                  </td>
                  <td className="px-4 py-3 text-right text-slate-600 tabular-nums">
                    {formatCurrency(row.p90_salary)}
                  </td>
                  <td className="px-4 py-3 text-right text-slate-600 tabular-nums">
                    {row.pay_spread_ratio ? `${row.pay_spread_ratio}x` : "—"}
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-slate-800 tabular-nums">
                    {formatCompactCurrency(row.total_payroll)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
