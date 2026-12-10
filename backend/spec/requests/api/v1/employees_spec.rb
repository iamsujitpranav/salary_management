# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Api::V1::Employees", type: :request do
  describe "GET /api/v1/employees" do
    before do
      create(:employee, full_name: "Maya Lin", country: "Canada", job_title: "Data Analyst", salary: 95_000)
      create(:employee, full_name: "Liam Patel", country: "India", job_title: "Backend Engineer", salary: 55_000)
    end

    it "returns paginated employees with metadata" do
      get "/api/v1/employees", params: { per_page: 1, page: 1 }

      expect(response).to have_http_status(:ok)
      body = response.parsed_body
      expect(body["data"].size).to eq(1)
      expect(body["meta"]).to include("page" => 1, "per_page" => 1, "total_count" => 2, "total_pages" => 2)
    end

    it "filters by country" do
      get "/api/v1/employees", params: { country: "Canada" }

      expect(response).to have_http_status(:ok)
      names = response.parsed_body["data"].map { |e| e["full_name"] }
      expect(names).to eq([ "Maya Lin" ])
    end
  end

  describe "GET /api/v1/employees/filters" do
    it "returns distinct filter options" do
      create(:employee, country: "Japan", job_title: "QA Engineer", department: "Quality")

      get "/api/v1/employees/filters"

      expect(response).to have_http_status(:ok)
      data = response.parsed_body["data"]
      expect(data["countries"]).to include("Japan")
      expect(data["job_titles"]).to include("QA Engineer")
      expect(data["departments"]).to include("Quality")
      expect(data["employment_types"]).to eq(Employee::EMPLOYMENT_TYPES)
    end
  end

  describe "POST /api/v1/employees" do
    let(:valid_payload) do
      {
        employee: {
          full_name: "Elena Rostova",
          job_title: "Engineering Manager",
          department: "Engineering",
          country: "United Kingdom",
          employment_type: "full_time",
          salary: 145_000
        }
      }
    end

    it "creates a new employee and returns 201" do
      expect do
        post "/api/v1/employees", params: valid_payload
      end.to change(Employee, :count).by(1)

      expect(response).to have_http_status(:created)
      data = response.parsed_body["data"]
      expect(data["full_name"]).to eq("Elena Rostova")
      expect(data["salary"]).to eq(145_000.0)
      expect(data["employee_code"]).to start_with("EMP-")
    end

    it "returns 422 with structured validation errors for invalid payload" do
      post "/api/v1/employees", params: { employee: { full_name: "", salary: -10 } }

      expect(response).to have_http_status(:unprocessable_content)
      expect(response.parsed_body.dig("error", "code")).to eq("validation_error")
      expect(response.parsed_body.dig("error", "details")).to include("full_name", "salary")
    end
  end

  describe "PATCH /api/v1/employees/:id" do
    let!(:employee) { create(:employee, salary: 100_000, job_title: "Engineer") }

    it "updates the employee record" do
      patch "/api/v1/employees/#{employee.id}", params: { employee: { salary: 118_500, job_title: "Senior Engineer" } }

      expect(response).to have_http_status(:ok)
      expect(response.parsed_body.dig("data", "salary")).to eq(118_500.0)
      expect(employee.reload.job_title).to eq("Senior Engineer")
    end

    it "returns 404 when employee does not exist" do
      patch "/api/v1/employees/999999", params: { employee: { salary: 100_000 } }

      expect(response).to have_http_status(:not_found)
      expect(response.parsed_body.dig("error", "code")).to eq("not_found")
    end
  end

  describe "DELETE /api/v1/employees/:id" do
    let!(:employee) { create(:employee) }

    it "deletes the employee record" do
      expect do
        delete "/api/v1/employees/#{employee.id}"
      end.to change(Employee, :count).by(-1)

      expect(response).to have_http_status(:no_content)
    end
  end
end
