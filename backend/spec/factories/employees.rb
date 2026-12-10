# frozen_string_literal: true

FactoryBot.define do
  factory :employee do
    sequence(:employee_code) { |n| format("EMP-%05d", n) }
    sequence(:full_name) { |n| "Employee #{n}" }
    sequence(:email) { |n| "employee#{n}@company.com" }
    job_title { "Software Engineer" }
    department { "Engineering" }
    country { "United States" }
    employment_type { "full_time" }
    salary { 120_000.00 }
    currency { "USD" }
    hired_on { Date.new(2023, 6, 15) }
  end
end
