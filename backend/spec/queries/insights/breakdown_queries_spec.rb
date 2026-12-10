# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Insights Breakdown Queries", type: :model do
  before do
    create(:employee, country: "Canada", department: "Engineering", employment_type: "full_time", salary: 120_000)
    create(:employee, country: "Canada", department: "Engineering", employment_type: "contract", salary: 140_000)
    create(:employee, country: "Canada", department: "Design", employment_type: "part_time", salary: 60_000)
    create(:employee, country: "India", department: "Engineering", employment_type: "full_time", salary: 50_000)
  end

  describe Insights::DepartmentBreakdownQuery do
    it "aggregates salary metrics per department ordered by total payroll" do
      rows = described_class.new(country: "Canada").call

      expect(rows.map { |r| r[:department] }).to eq([ "Engineering", "Design" ])
      eng = rows.first
      expect(eng[:employee_count]).to eq(2)
      expect(eng[:total_payroll]).to eq(260_000.0)
      expect(eng[:avg_salary]).to eq(130_000.0)
      expect(eng[:min_salary]).to eq(120_000.0)
      expect(eng[:max_salary]).to eq(140_000.0)
    end
  end

  describe Insights::EmploymentTypeBreakdownQuery do
    it "aggregates salary metrics per employment type" do
      rows = described_class.new.call.index_by { |r| r[:employment_type] }

      expect(rows["full_time"][:employee_count]).to eq(2)
      expect(rows["full_time"][:avg_salary]).to eq(85_000.0)
      expect(rows["contract"][:employee_count]).to eq(1)
      expect(rows["part_time"][:employee_count]).to eq(1)
    end
  end
end
