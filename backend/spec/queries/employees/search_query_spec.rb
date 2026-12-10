# frozen_string_literal: true

require "rails_helper"

RSpec.describe Employees::SearchQuery, type: :model do
  let!(:us_eng) { create(:employee, full_name: "Alice Johnson", country: "United States", job_title: "Staff Engineer", department: "Engineering", salary: 185_000) }
  let!(:in_eng) { create(:employee, full_name: "Rohan Sharma", country: "India", job_title: "Software Engineer", department: "Engineering", salary: 48_000) }
  let!(:de_pm)  { create(:employee, full_name: "Clara Weber", country: "Germany", job_title: "Product Manager", department: "Product", salary: 112_000, employment_type: "contract") }

  it "filters by search term across name and job_title" do
    result = described_class.new(params: { search: "staff" }).call
    expect(result.records).to contain_exactly(us_eng)
  end

  it "filters by country, department, and employment_type" do
    result = described_class.new(params: { country: "Germany", employment_type: "contract" }).call
    expect(result.records).to contain_exactly(de_pm)
  end

  it "filters by salary range and sorts ascending" do
    result = described_class.new(params: { min_salary: 45_000, max_salary: 120_000, sort_by: "salary", sort_dir: "asc" }).call
    expect(result.records).to eq([ in_eng, de_pm ])
  end

  it "paginates and caps per_page at MAX_PER_PAGE" do
    result = described_class.new(params: { page: 1, per_page: 2 }).call
    expect(result.records.size).to eq(2)
    expect(result.meta).to eq(page: 1, per_page: 2, total_count: 3, total_pages: 2)

    capped = described_class.new(params: { per_page: 500 }).call
    expect(capped.meta[:per_page]).to eq(Employees::SearchQuery::MAX_PER_PAGE)
  end

  it "ignores unallowlisted sort_by columns safely" do
    result = described_class.new(params: { sort_by: "DROP TABLE employees;", sort_dir: "asc" }).call
    expect(result.records.size).to eq(3)
  end
end
