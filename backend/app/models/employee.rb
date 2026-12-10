# frozen_string_literal: true

require "securerandom"

class Employee < ApplicationRecord
  EMPLOYMENT_TYPES = %w[full_time part_time contract].freeze
  DEFAULT_CURRENCY = "USD"
  DEFAULT_DEPARTMENT = "General"
  DEFAULT_EMPLOYMENT_TYPE = "full_time"

  before_validation :normalize_attributes
  before_validation :assign_default_employee_code, on: :create

  validates :employee_code, presence: true, length: { maximum: 32 }, uniqueness: { case_sensitive: false }
  validates :full_name, presence: true, length: { minimum: 2, maximum: 150 }
  validates :email, length: { maximum: 180 },
                    format: { with: URI::MailTo::EMAIL_REGEXP },
                    uniqueness: { case_sensitive: false },
                    allow_nil: true
  validates :job_title, presence: true, length: { minimum: 2, maximum: 120 }
  validates :department, presence: true, length: { minimum: 2, maximum: 100 }
  validates :country, presence: true, length: { minimum: 2, maximum: 100 }
  validates :employment_type, presence: true, inclusion: { in: EMPLOYMENT_TYPES }
  validates :salary, presence: true, numericality: { greater_than: 0, less_than_or_equal_to: 100_000_000 }
  validates :currency, presence: true, format: { with: /\A[A-Z]{3}\z/, message: "must be a 3-letter ISO currency code" }

  scope :in_country, ->(country) { where(country: country) if country.present? }
  scope :with_job_title, ->(job_title) { where(job_title: job_title) if job_title.present? }
  scope :in_department, ->(department) { where(department: department) if department.present? }
  scope :of_employment_type, ->(employment_type) { where(employment_type: employment_type) if employment_type.present? }

  private

  def normalize_attributes
    self.employee_code = employee_code.to_s.strip.upcase.presence
    self.full_name = full_name.to_s.strip.squeeze(" ")
    self.email = email.to_s.strip.downcase.presence
    self.job_title = job_title.to_s.strip.squeeze(" ")
    self.department = department.to_s.strip.presence || DEFAULT_DEPARTMENT
    self.country = country.to_s.strip.squeeze(" ")
    self.employment_type = employment_type.to_s.strip.downcase.presence || DEFAULT_EMPLOYMENT_TYPE
    self.currency = (currency.to_s.strip.upcase.presence || DEFAULT_CURRENCY)
  end

  def assign_default_employee_code
    return if employee_code.present?

    self.employee_code = "EMP-#{SecureRandom.hex(4).upcase}"
  end
end
