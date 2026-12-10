# frozen_string_literal: true

module Insights
  # Computes compensation metrics grouped by employment type (full_time, part_time, contract).
  class EmploymentTypeBreakdownQuery < BaseMetricsQuery
    def initialize(relation: Employee.all, country: nil)
      super(relation: relation)
      @country = country.presence
    end

    def call
      scope = @country ? relation.in_country(@country) : relation
      rows = scope
             .group(:employment_type)
             .select(Arel.sql("employment_type, #{AGGREGATE_SELECT_SQL}"))
             .order(Arel.sql("employee_count DESC, employment_type ASC"))

      rows.map do |row|
        format_metrics(row).merge(employment_type: row.employment_type, country: @country)
      end
    end
  end
end
