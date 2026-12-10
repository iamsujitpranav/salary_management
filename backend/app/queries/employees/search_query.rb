# frozen_string_literal: true

module Employees
  # Encapsulates filtering, allowlisted sorting, and server-side pagination for Employee records.
  class SearchQuery
    Result = Struct.new(:records, :meta, keyword_init: true)

    DEFAULT_PAGE = 1
    DEFAULT_PER_PAGE = 25
    MAX_PER_PAGE = 100
    SORTABLE_COLUMNS = {
      "id" => "employees.id",
      "employee_code" => "employees.employee_code",
      "full_name" => "employees.full_name",
      "job_title" => "employees.job_title",
      "department" => "employees.department",
      "country" => "employees.country",
      "employment_type" => "employees.employment_type",
      "salary" => "employees.salary",
      "hired_on" => "employees.hired_on",
      "created_at" => "employees.created_at"
    }.freeze

    def initialize(relation: Employee.all, params: {})
      @relation = relation
      @params = params.to_h.symbolize_keys
    end

    def call
      filtered = apply_filters(@relation)
      total_count = filtered.count
      page, per_page, total_pages = pagination_bounds(total_count)

      records = apply_sorting(filtered)
                .offset((page - 1) * per_page)
                .limit(per_page)

      Result.new(
        records: records,
        meta: {
          page: page,
          per_page: per_page,
          total_count: total_count,
          total_pages: total_pages
        }
      )
    end

    private

    attr_reader :relation, :params

    def apply_filters(scope)
      scope = apply_search(scope)
      scope = scope.in_country(params[:country].presence)
      scope = scope.with_job_title(params[:job_title].presence)
      scope = scope.in_department(params[:department].presence)
      scope = scope.of_employment_type(params[:employment_type].presence)
      scope = apply_salary_range(scope)
      scope
    end

    def apply_search(scope)
      term = params[:search].to_s.strip
      return scope if term.blank?

      pattern = "%#{ActiveRecord::Base.sanitize_sql_like(term)}%"
      scope.where(
        "employees.full_name ILIKE :q OR employees.employee_code ILIKE :q OR employees.email ILIKE :q OR employees.job_title ILIKE :q",
        q: pattern
      )
    end

    def apply_salary_range(scope)
      if params[:min_salary].present?
        scope = scope.where("employees.salary >= ?", BigDecimal(params[:min_salary].to_s))
      end
      if params[:max_salary].present?
        scope = scope.where("employees.salary <= ?", BigDecimal(params[:max_salary].to_s))
      end
      scope
    end

    def apply_sorting(scope)
      column = SORTABLE_COLUMNS.fetch(params[:sort_by].to_s, "employees.id")
      direction = params[:sort_dir].to_s.downcase == "asc" ? "ASC" : "DESC"
      scope.order(Arel.sql("#{column} #{direction}, employees.id #{direction}"))
    end

    def pagination_bounds(total_count)
      per_page = params[:per_page].to_i
      per_page = DEFAULT_PER_PAGE if per_page <= 0
      per_page = [ per_page, MAX_PER_PAGE ].min

      total_pages = total_count.zero? ? 1 : (total_count.to_f / per_page).ceil
      page = params[:page].to_i
      page = DEFAULT_PAGE if page <= 0
      page = [ page, total_pages ].min

      [ page, per_page, total_pages ]
    end
  end
end
