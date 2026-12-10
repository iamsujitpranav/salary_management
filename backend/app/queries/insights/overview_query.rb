# frozen_string_literal: true

module Insights
  # Computes high-level compensation KPIs for the organization or a selected country.
  class OverviewQuery < BaseMetricsQuery
    def initialize(relation: Employee.all, country: nil)
      super(relation: relation)
      @country = country.presence
    end

    def call
      scope = @country ? relation.in_country(@country) : relation
      row = scope.select(
        Arel.sql(
          "#{AGGREGATE_SELECT_SQL}, " \
          "COUNT(DISTINCT country)::integer AS countries_count, " \
          "COUNT(DISTINCT job_title)::integer AS job_titles_count, " \
          "COUNT(DISTINCT department)::integer AS departments_count"
        )
      ).take

      metrics = row ? format_metrics(row) : empty_metrics
      metrics.merge(
        country: @country,
        countries_count: row ? row.read_attribute(:countries_count).to_i : 0,
        job_titles_count: row ? row.read_attribute(:job_titles_count).to_i : 0,
        departments_count: row ? row.read_attribute(:departments_count).to_i : 0
      )
    end
  end
end
