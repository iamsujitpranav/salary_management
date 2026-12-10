# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Employees Persistence Services", type: :model do
  describe Employees::CreateService do
    it "creates a persisted Employee record" do
      employee = described_class.new(
        full_name: "Grace Hopper",
        job_title: "Principal Engineer",
        country: "United States",
        salary: 220_000
      ).call

      expect(employee).to be_persisted
      expect(employee.employee_code).to start_with("EMP-")
      expect(employee.department).to eq("General")
    end

    it "raises RecordInvalid on invalid attributes" do
      expect do
        described_class.new(full_name: "", salary: -1).call
      end.to raise_error(ActiveRecord::RecordInvalid)
    end
  end

  describe Employees::UpdateService do
    it "updates attributes and returns the updated record" do
      employee = create(:employee, job_title: "Engineer", salary: 100_000)

      updated = described_class.new(
        employee: employee,
        attributes: { job_title: "Senior Engineer", salary: 135_000 }
      ).call

      expect(updated.job_title).to eq("Senior Engineer")
      expect(updated.salary).to eq(135_000)
    end
  end
end
