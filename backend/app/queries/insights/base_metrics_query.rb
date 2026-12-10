# frozen_string_literal: true

module Insights
  # Shared PostgreSQL aggregation helpers for compensation analytics queries.
  # Keeps percentile, min, max, average, and payroll calculations DRY across query objects.
  class BaseMetricsQuery
    AGGREGATE_SELECT_SQL = <<~SQL.squish.freeze
      COUNT(*)::integer AS employee_count,
      COALESCE(SUM(salary), 0)::float8 AS total_payroll,
      MIN(salary)::float8 AS min_salary,
      MAX(salary)::float8 AS max_salary,
      AVG(salary)::float8 AS avg_salary,
      PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY salary)::float8 AS median_salary,
      PERCENTILE_CONT(0.9) WITHIN GROUP (ORDER BY salary)::float8 AS p90_salary
    SQL

    def initialize(relation: Employee.all)
      @relation = relation
    end

    protected

    attr_reader :relation

    def format_metrics(row)
      count = row.read_attribute(:employee_count).to_i
      return empty_metrics if count.zero?

      min_sal = round_currency(row.read_attribute(:min_salary))
      max_sal = round_currency(row.read_attribute(:max_salary))
      avg_sal = round_currency(row.read_attribute(:avg_salary))
      med_sal = round_currency(row.read_attribute(:median_salary))
      p90_sal = round_currency(row.read_attribute(:p90_salary))
      spread = min_sal&.positive? ? (max_sal / min_sal).round(2) : nil

      {
        employee_count: count,
        total_payroll: round_currency(row.read_attribute(:total_payroll)),
        min_salary: min_sal,
        max_salary: max_sal,
        avg_salary: avg_sal,
        median_salary: med_sal,
        p90_salary: p90_sal,
        pay_spread_ratio: spread
      }
    end

    def empty_metrics
      {
        employee_count: 0,
        total_payroll: 0.0,
        min_salary: nil,
        max_salary: nil,
        avg_salary: nil,
        median_salary: nil,
        p90_salary: nil,
        pay_spread_ratio: nil
      }
    end

    def round_currency(value)
      return nil if value.nil?

      value.to_f.round(2)
    end
  end
end
