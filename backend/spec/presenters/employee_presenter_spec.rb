# frozen_string_literal: true

require "rails_helper"

RSpec.describe EmployeePresenter do
  it "serializes employee attributes cleanly with rounded salary and ISO dates" do
    employee = create(
      :employee,
      employee_code: "EMP-12345",
      full_name: "Ada Lovelace",
      email: "ada@example.com",
      job_title: "Staff Engineer",
      department: "Engineering",
      country: "United Kingdom",
      employment_type: "full_time",
      salary: 145_678.90,
      currency: "USD",
      hired_on: Date.new(2024, 3, 15)
    )

    payload = described_class.new(employee).as_json

    expect(payload).to include(
      id: employee.id,
      employee_code: "EMP-12345",
      full_name: "Ada Lovelace",
      email: "ada@example.com",
      job_title: "Staff Engineer",
      department: "Engineering",
      country: "United Kingdom",
      employment_type: "full_time",
      salary: 145_678.9,
      currency: "USD",
      hired_on: "2024-03-15"
    )
    expect(payload[:created_at]).to be_present
    expect(payload[:updated_at]).to be_present
  end
end
