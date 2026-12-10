# frozen_string_literal: true

module Insights
  # Computes salary metrics for a specific job title within a country,
  # or lists all job title metrics within a country when job_title is omitted.
  class JobTitleCountryMetricsQuery < BaseMetricsQuery
    def initialize(relation: Employee.all, country:, job_title: nil)
      super(relation: relation)
      @country = country.to_s.strip
      @job_title = job_title.to_s.strip.presence
    end

    def call
      raise ArgumentError, "country parameter is required" if @country.blank?

      if @job_title
        single_job_title_metrics
      else
        all_job_titles_in_country
      end
    end

    private

    def single_job_title_metrics
      row = relation
            .in_country(@country)
            .with_job_title(@job_title)
            .select(Arel.sql(AGGREGATE_SELECT_SQL))
            .take

      country_overview = OverviewQuery.new(relation: relation, country: @country).call
      metrics = row ? format_metrics(row) : empty_metrics
      country_avg = country_overview[:avg_salary]

      delta_pct = if metrics[:avg_salary] && country_avg&.positive?
                    (((metrics[:avg_salary] - country_avg) / country_avg) * 100.0).round(2)
      end

      metrics.merge(
        country: @country,
        job_title: @job_title,
        country_avg_salary: country_avg,
        vs_country_avg_pct: delta_pct
      )
    end

    def all_job_titles_in_country
      rows = relation
             .in_country(@country)
             .group(:job_title)
             .select(Arel.sql("job_title, #{AGGREGATE_SELECT_SQL}"))
             .order(Arel.sql("avg_salary DESC, job_title ASC"))

      rows.map do |row|
        format_metrics(row).merge(country: @country, job_title: row.job_title)
      end
    end
  end
end
