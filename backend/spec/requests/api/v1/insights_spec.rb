# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Api::V1::Insights", type: :request do
  before do
    create(:employee, country: "Germany", job_title: "Backend Engineer", department: "Engineering", salary: 90_000)
    create(:employee, country: "Germany", job_title: "Backend Engineer", department: "Engineering", salary: 110_000)
    create(:employee, country: "Germany", job_title: "Designer", department: "Design", salary: 80_000)
    create(:employee, country: "Canada", job_title: "Backend Engineer", department: "Engineering", salary: 130_000)
  end

  describe "GET /api/v1/insights/overview" do
    it "returns summary, departments, employment_types, and distribution" do
      get "/api/v1/insights/overview"

      expect(response).to have_http_status(:ok)
      data = response.parsed_body["data"]
      expect(data.dig("summary", "employee_count")).to eq(4)
      expect(data["departments"].size).to eq(2)
      expect(data["distribution"].size).to eq(5)
    end

    it "scopes overview to a specific country when requested" do
      get "/api/v1/insights/overview", params: { country: "Germany" }

      expect(response).to have_http_status(:ok)
      summary = response.parsed_body.dig("data", "summary")
      expect(summary["employee_count"]).to eq(3)
      expect(summary["min_salary"]).to eq(80_000.0)
      expect(summary["max_salary"]).to eq(110_000.0)
    end
  end

  describe "GET /api/v1/insights/countries" do
    it "returns min, max, and average salary per country" do
      get "/api/v1/insights/countries"

      expect(response).to have_http_status(:ok)
      germany = response.parsed_body["data"].find { |c| c["country"] == "Germany" }
      expect(germany["min_salary"]).to eq(80_000.0)
      expect(germany["max_salary"]).to eq(110_000.0)
      expect(germany["avg_salary"]).to eq(93_333.33)
    end
  end

  describe "GET /api/v1/insights/job_title" do
    it "returns average salary for the given job title in a country" do
      get "/api/v1/insights/job_title", params: { country: "Germany", job_title: "Backend Engineer" }

      expect(response).to have_http_status(:ok)
      data = response.parsed_body["data"]
      expect(data["avg_salary"]).to eq(100_000.0)
      expect(data["employee_count"]).to eq(2)
    end

    it "returns 400 when required parameters are missing" do
      get "/api/v1/insights/job_title", params: { country: "Germany" }

      expect(response).to have_http_status(:bad_request)
      expect(response.parsed_body.dig("error", "code")).to eq("bad_request")
    end
  end

  describe "GET /api/v1/insights/country_job_titles" do
    it "returns all job titles with salary stats for a country" do
      get "/api/v1/insights/country_job_titles", params: { country: "Germany" }

      expect(response).to have_http_status(:ok)
      titles = response.parsed_body["data"].map { |r| r["job_title"] }
      expect(titles).to eq([ "Backend Engineer", "Designer" ])
    end
  end
end
