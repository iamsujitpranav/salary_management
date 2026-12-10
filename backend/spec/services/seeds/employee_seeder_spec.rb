# frozen_string_literal: true

require "rails_helper"

RSpec.describe Seeds::EmployeeSeeder do
  describe "#call" do
    it "seeds the requested number of employees combining first_names.txt and last_names.txt" do
      pool = Seeds::NamePoolLoader.new.load
      result = described_class.new(count: 150, batch_size: 50, reseed: true).call

      expect(result.skipped).to be(false)
      expect(result.inserted_count).to eq(150)
      expect(Employee.count).to eq(150)

      sample = Employee.first
      first, last = sample.full_name.split(" ", 2)
      expect(pool[:first_names]).to include(first)
      expect(pool[:last_names]).to include(last)
      expect(sample.salary).to be > 0
      expect(Employee::EMPLOYMENT_TYPES).to include(sample.employment_type)
    end

    it "is idempotent and skips quickly when target count already exists" do
      described_class.new(count: 25, reseed: true).call

      second_run = described_class.new(count: 25, reseed: false).call
      expect(second_run.skipped).to be(true)
      expect(second_run.inserted_count).to eq(0)
      expect(Employee.count).to eq(25)
    end

    it "regenerates records cleanly when reseed is true" do
      create(:employee, full_name: "Legacy Record")
      result = described_class.new(count: 30, reseed: true).call

      expect(result.skipped).to be(false)
      expect(Employee.count).to eq(30)
      expect(Employee.where(full_name: "Legacy Record")).to be_empty
    end
  end
end
