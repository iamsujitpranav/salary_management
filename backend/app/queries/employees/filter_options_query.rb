# frozen_string_literal: true

module Employees
  # Returns distinct filter values directly from PostgreSQL for UI dropdown selectors.
  class FilterOptionsQuery
    def initialize(relation: Employee.all)
      @relation = relation
    end

    def call
      {
        countries: distinct_sorted(:country),
        job_titles: distinct_sorted(:job_title),
        departments: distinct_sorted(:department),
        employment_types: Employee::EMPLOYMENT_TYPES
      }
    end

    private

    attr_reader :relation

    def distinct_sorted(column)
      relation.distinct.order(column => :asc).pluck(column).compact_blank
    end
  end
end
