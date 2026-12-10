# frozen_string_literal: true

require "rails_helper"

RSpec.describe "Api::V1 Error Handling", type: :request do
  it "returns 400 bad_request when min_salary is non-numeric" do
    get "/api/v1/employees", params: { min_salary: "not-a-number" }

    expect(response).to have_http_status(:bad_request)
    expect(response.parsed_body.dig("error", "code")).to eq("bad_request")
  end

  it "returns 400 bad_request when employee root key is missing on create" do
    post "/api/v1/employees", params: { full_name: "Missing Root" }

    expect(response).to have_http_status(:bad_request)
    expect(response.parsed_body.dig("error", "code")).to eq("bad_request")
  end

  it "returns 400 bad_request when country is omitted on country_job_titles" do
    get "/api/v1/insights/country_job_titles"

    expect(response).to have_http_status(:bad_request)
    expect(response.parsed_body.dig("error", "code")).to eq("bad_request")
  end

  it "returns 404 not_found when fetching a nonexistent employee" do
    get "/api/v1/employees/999999"

    expect(response).to have_http_status(:not_found)
    expect(response.parsed_body.dig("error", "code")).to eq("not_found")
  end
end
