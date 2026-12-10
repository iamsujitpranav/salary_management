import { Users, DollarSign, TrendingUp, Scale, ArrowUpDown } from "lucide-react";
import type { OverviewSummary } from "@/types/salary";
import {
  formatCompactCurrency,
  formatCurrency,
  formatNumber,
} from "@/lib/format";

export function KpiStrip({ summary }: { summary: OverviewSummary }) {
  const cards = [
    {
      label: summary.country ? `Headcount (${summary.country})` : "Total Employees",
      value: formatNumber(summary.employee_count),
      hint: summary.country
        ? `${summary.job_titles_count} roles · ${summary.departments_count} depts`
        : `${summary.countries_count} countries · ${summary.departments_count} depts`,
      icon: Users,
      accent: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Annual Payroll",
      value: formatCompactCurrency(summary.total_payroll),
      hint: `Exact: ${formatCurrency(summary.total_payroll)}`,
      icon: DollarSign,
      accent: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Average Salary",
      value: formatCurrency(summary.avg_salary),
      hint: `P90 upper band: ${formatCurrency(summary.p90_salary)}`,
      icon: TrendingUp,
      accent: "bg-sky-50 text-sky-600",
    },
    {
      label: "Median Salary (P50)",
      value: formatCurrency(summary.median_salary),
      hint: summary.pay_spread_ratio
        ? `Spread ratio (Max/Min): ${summary.pay_spread_ratio}x`
        : "No spread data",
      icon: Scale,
      accent: "bg-amber-50 text-amber-600",
    },
    {
      label: "Min – Max Range",
      value:
        summary.min_salary !== null && summary.max_salary !== null
          ? `${formatCompactCurrency(summary.min_salary)} – ${formatCompactCurrency(summary.max_salary)}`
          : "—",
      hint: `${formatCurrency(summary.min_salary)} to ${formatCurrency(summary.max_salary)}`,
      icon: ArrowUpDown,
      accent: "bg-slate-100 text-slate-700",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {cards.map(({ label, value, hint, icon: Icon, accent }) => (
        <div
          key={label}
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500">{label}</span>
            <span className={`rounded-lg p-1.5 ${accent}`}>
              <Icon className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 text-xl font-semibold tracking-tight text-slate-900 tabular-nums">
            {value}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">{hint}</p>
        </div>
      ))}
    </div>
  );
}
