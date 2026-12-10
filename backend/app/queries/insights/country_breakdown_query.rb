# frozen_string_literal: true

module Insights
  # Returns min, max, average, median, p90, headcount, and total payroll grouped by country.
  class CountryBreakdownQuery < BaseMetricsQuery
    def initialize(relation: Employee.all, country: nil)
      super(relation: relation)
      @country = country.presence
    end

    def call
      scope = @country ? relation.in_country(@country) : relation
      rows = scope
             .group(:country)
             .select(Arel.sql("country, #{AGGREGATE_SELECT_SQL}"))
             .order(Arel.sql("employee_count DESC, country ASC"))

      rows.map do |row|
        format_metrics(row).merge(country: row.country)
      end
    end
  end
end
