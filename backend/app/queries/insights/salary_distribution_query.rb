# frozen_string_literal: true

module Insights
  # Buckets salaries into compensation bands for visual distribution analysis.
  class SalaryDistributionQuery
    BANDS = [
      { key: "under_60k", label: "< $60k", min: 0, max: 60_000 },
      { key: "from_60k_to_100k", label: "$60k – $99k", min: 60_000, max: 100_000 },
      { key: "from_100k_to_140k", label: "$100k – $139k", min: 100_000, max: 140_000 },
      { key: "from_140k_to_180k", label: "$140k – $179k", min: 140_000, max: 180_000 },
      { key: "above_180k", label: "$180k+", min: 180_000, max: nil }
    ].freeze

    def initialize(relation: Employee.all, country: nil)
      @relation = relation
      @country = country.presence
    end

    def call
      scope = @country ? @relation.in_country(@country) : @relation
      counts_row = scope.select(Arel.sql(band_count_sql)).take
      total = BANDS.sum { |band| counts_row ? counts_row.read_attribute(band[:key]).to_i : 0 }

      BANDS.map do |band|
        count = counts_row ? counts_row.read_attribute(band[:key]).to_i : 0
        percentage = total.positive? ? ((count.to_f / total) * 100.0).round(1) : 0.0
        {
          key: band[:key],
          label: band[:label],
          count: count,
          percentage: percentage
        }
      end
    end

    private

    def band_count_sql
      BANDS.map do |band|
        condition = if band[:max]
                      "salary >= #{band[:min]} AND salary < #{band[:max]}"
        else
                      "salary >= #{band[:min]}"
        end
        "COUNT(*) FILTER (WHERE #{condition})::integer AS #{band[:key]}"
      end.join(", ")
    end
  end
end
