# frozen_string_literal: true

require "rails_helper"

RSpec.describe Employee, type: :model do
  describe "validations" do
    subject(:employee) { build(:employee) }

    it "is valid with valid attributes" do
      expect(employee).to be_valid
    end

    it "auto-generates an employee_code on create when omitted" do
      record = create(:employee, employee_code: nil)
      expect(record.employee_code).to match(/\AEMP-[A-F0-9]{8}\z/)
    end

    it "requires full_name, job_title, country, and salary" do
      %i[full_name job_title country salary].each do |attr|
        invalid = build(:employee, attr => nil)
        expect(invalid).not_to be_valid
        expect(invalid.errors[attr]).to be_present
      end
    end

    it "rejects non-positive salaries" do
      expect(build(:employee, salary: 0)).not_to be_valid
      expect(build(:employee, salary: -5000)).not_to be_valid
    end

    it "enforces valid employment_type values" do
      expect(build(:employee, employment_type: "contract")).to be_valid
      expect(build(:employee, employment_type: "intern")).not_to be_valid
    end

    it "validates email format when provided and allows nil/blank email" do
      expect(build(:employee, email: "")).to be_valid
      expect(build(:employee, email: nil)).to be_valid
      expect(build(:employee, email: "invalid-email")).not_to be_valid
    end

    it "normalizes whitespace, email casing, and defaults" do
      record = create(
        :employee,
        full_name: "  Ada   Lovelace ",
        email: "  ADA@EXAMPLE.COM ",
        department: "",
        currency: "usd",
        employment_type: ""
      )

      expect(record.full_name).to eq("Ada Lovelace")
      expect(record.email).to eq("ada@example.com")
      expect(record.department).to eq("General")
      expect(record.currency).to eq("USD")
      expect(record.employment_type).to eq("full_time")
    end

    it "enforces unique employee_code case-insensitively" do
      create(:employee, employee_code: "EMP-99999")
      duplicate = build(:employee, employee_code: "emp-99999")
      expect(duplicate).not_to be_valid
    end
  end
end
