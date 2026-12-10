import { Card } from "@/components/ui/Card";
import type {
  DepartmentMetrics,
  EmploymentTypeMetrics,
  SalaryBand,
} from "@/types/salary";
import {
  formatCompactCurrency,
  formatCurrency,
  formatEmploymentType,
  formatNumber,
} from "@/lib/format";

interface DistributionAndDepartmentsProps {
  distribution: SalaryBand[];
  departments: DepartmentMetrics[];
  employmentTypes: EmploymentTypeMetrics[];
  countryLabel: string;
}

export function DistributionAndDepartments({
  distribution,
  departments,
  employmentTypes,
  countryLabel,
}: DistributionAndDepartmentsProps) {
  const maxPct = Math.max(...distribution.map((d) => d.percentage), 1);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <Card
        title="Salary Distribution"
        subtitle={`Compensation bands · ${countryLabel}`}
      >
        <div className="space-y-3.5">
          {distribution.map((band) => (
            <div key={band.key}>
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700">{band.label}</span>
                <span className="text-slate-600 tabular-nums">
                  {formatNumber(band.count)} ({band.percentage}%)
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-indigo-600 transition-all duration-300"
                  style={{
                    width: `${Math.max((band.percentage / maxPct) * 100, band.count > 0 ? 3 : 0)}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 border-t border-slate-100 pt-4">
          <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
            By Employment Type
          </h3>
          <div className="space-y-2">
            {employmentTypes.map((item) => (
              <div
                key={item.employment_type}
                className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs"
              >
                <div>
                  <span className="font-medium text-slate-800">
                    {formatEmploymentType(item.employment_type)}
                  </span>
                  <span className="ml-2 text-slate-500 tabular-nums">
                    ({formatNumber(item.employee_count)})
                  </span>
                </div>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {formatCurrency(item.avg_salary)} avg
                </span>
              </div>
            ))}
          </div>
        </div>
      </Card>

      <Card
        title="Department Compensation"
        subtitle={`Headcount, min/avg/median/max, and total payroll · ${countryLabel}`}
        className="lg:col-span-2"
      >
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold text-slate-600">
              <tr>
                <th className="px-3.5 py-2.5">Department</th>
                <th className="px-3.5 py-2.5 text-right">Headcount</th>
                <th className="px-3.5 py-2.5 text-right">Min</th>
                <th className="px-3.5 py-2.5 text-right">Average</th>
                <th className="px-3.5 py-2.5 text-right">Median</th>
                <th className="px-3.5 py-2.5 text-right">Max</th>
                <th className="px-3.5 py-2.5 text-right">Payroll</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {departments.map((dept) => (
                <tr key={dept.department} className="hover:bg-slate-50">
                  <td className="px-3.5 py-2.5 font-medium text-slate-900">
                    {dept.department}
                  </td>
                  <td className="px-3.5 py-2.5 text-right text-slate-600 tabular-nums">
                    {formatNumber(dept.employee_count)}
                  </td>
                  <td className="px-3.5 py-2.5 text-right text-slate-600 tabular-nums">
                    {formatCurrency(dept.min_salary)}
                  </td>
                  <td className="px-3.5 py-2.5 text-right font-semibold text-slate-900 tabular-nums">
                    {formatCurrency(dept.avg_salary)}
                  </td>
                  <td className="px-3.5 py-2.5 text-right text-slate-600 tabular-nums">
                    {formatCurrency(dept.median_salary)}
                  </td>
                  <td className="px-3.5 py-2.5 text-right text-slate-600 tabular-nums">
                    {formatCurrency(dept.max_salary)}
                  </td>
                  <td className="px-3.5 py-2.5 text-right font-medium text-slate-800 tabular-nums">
                    {formatCompactCurrency(dept.total_payroll)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
