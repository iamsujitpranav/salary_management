# frozen_string_literal: true

module Insights
  # Computes compensation breakdown by department (overall or within a country).
  class DepartmentBreakdownQuery < BaseMetricsQuery
    def initialize(relation: Employee.all, country: nil)
      super(relation: relation)
      @country = country.presence
    end

    def call
      scope = @country ? relation.in_country(@country) : relation
      rows = scope
             .group(:department)
             .select(Arel.sql("department, #{AGGREGATE_SELECT_SQL}"))
             .order(Arel.sql("total_payroll DESC, department ASC"))

      rows.map do |row|
        format_metrics(row).merge(department: row.department, country: @country)
      end
    end
  end
end
