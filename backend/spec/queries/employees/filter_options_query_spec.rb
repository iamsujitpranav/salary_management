# frozen_string_literal: true

require "rails_helper"

RSpec.describe Employees::FilterOptionsQuery, type: :model do
  it "returns sorted, deduplicated countries, job titles, departments, and employment types" do
    create(:employee, country: "United States", job_title: "Staff Engineer", department: "Engineering")
    create(:employee, country: "Germany", job_title: "Product Manager", department: "Product")
    create(:employee, country: "United States", job_title: "Product Manager", department: "Engineering")

    options = described_class.new.call

    expect(options[:countries]).to eq([ "Germany", "United States" ])
    expect(options[:job_titles]).to eq([ "Product Manager", "Staff Engineer" ])
    expect(options[:departments]).to eq([ "Engineering", "Product" ])
    expect(options[:employment_types]).to eq(Employee::EMPLOYMENT_TYPES)
  end
end
