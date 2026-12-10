# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Insights Queries", type: :model do
  before do
    create(:employee, country: "United States", job_title: "Software Engineer", department: "Engineering", employment_type: "full_time", salary: 120_000)
    create(:employee, country: "United States", job_title: "Software Engineer", department: "Engineering", employment_type: "full_time", salary: 160_000)
    create(:employee, country: "United States", job_title: "Product Manager", department: "Product", employment_type: "contract", salary: 200_000)
    create(:employee, country: "India", job_title: "Software Engineer", department: "Engineering", employment_type: "full_time", salary: 50_000)
    create(:employee, country: "India", job_title: "Software Engineer", department: "Engineering", employment_type: "part_time", salary: 70_000)
  end

  describe Insights::OverviewQuery do
    it "calculates organization-wide min, max, avg, median, and counts" do
      result = described_class.new.call

      expect(result[:employee_count]).to eq(5)
      expect(result[:min_salary]).to eq(50_000.0)
      expect(result[:max_salary]).to eq(200_000.0)
      expect(result[:avg_salary]).to eq(120_000.0)
      expect(result[:median_salary]).to eq(120_000.0)
      expect(result[:total_payroll]).to eq(600_000.0)
      expect(result[:countries_count]).to eq(2)
      expect(result[:job_titles_count]).to eq(2)
      expect(result[:departments_count]).to eq(2)
    end

    it "returns zero/nil safely on empty dataset" do
      result = described_class.new(relation: Employee.none).call
      expect(result[:employee_count]).to eq(0)
      expect(result[:avg_salary]).to be_nil
      expect(result[:total_payroll]).to eq(0.0)
    end
  end

  describe Insights::CountryBreakdownQuery do
    it "calculates min, max, and avg salary per country" do
      rows = described_class.new.call
      us = rows.find { |r| r[:country] == "United States" }
      india = rows.find { |r| r[:country] == "India" }

      expect(us[:employee_count]).to eq(3)
      expect(us[:min_salary]).to eq(120_000.0)
      expect(us[:max_salary]).to eq(200_000.0)
      expect(us[:avg_salary]).to eq(160_000.0)
      expect(us[:median_salary]).to eq(160_000.0)

      expect(india[:employee_count]).to eq(2)
      expect(india[:min_salary]).to eq(50_000.0)
      expect(india[:max_salary]).to eq(70_000.0)
      expect(india[:avg_salary]).to eq(60_000.0)
    end
  end

  describe Insights::JobTitleCountryMetricsQuery do
    it "calculates exact average salary for a given job title in a country" do
      result = described_class.new(country: "United States", job_title: "Software Engineer").call

      expect(result[:employee_count]).to eq(2)
      expect(result[:avg_salary]).to eq(140_000.0)
      expect(result[:min_salary]).to eq(120_000.0)
      expect(result[:max_salary]).to eq(160_000.0)
      expect(result[:country_avg_salary]).to eq(160_000.0)
      expect(result[:vs_country_avg_pct]).to eq(-12.5)
    end

    it "lists all job titles in a country when job_title is omitted" do
      rows = described_class.new(country: "United States").call
      expect(rows.map { |r| r[:job_title] }).to eq([ "Product Manager", "Software Engineer" ])
    end
  end

  describe Insights::SalaryDistributionQuery do
    it "buckets employees into salary bands" do
      bands = described_class.new.call.index_by { |b| b[:key] }

      expect(bands["under_60k"][:count]).to eq(1)
      expect(bands["from_60k_to_100k"][:count]).to eq(1)
      expect(bands["from_100k_to_140k"][:count]).to eq(1)
      expect(bands["from_140k_to_180k"][:count]).to eq(1)
      expect(bands["above_180k"][:count]).to eq(1)
    end
  end
end
