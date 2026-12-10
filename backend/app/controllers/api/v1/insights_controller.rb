# frozen_string_literal: true

module Api
  module V1
    class InsightsController < ApplicationController
      def overview
        render json: {
          data: {
            summary: Insights::OverviewQuery.new(country: params[:country]).call,
            departments: Insights::DepartmentBreakdownQuery.new(country: params[:country]).call,
            employment_types: Insights::EmploymentTypeBreakdownQuery.new(country: params[:country]).call,
            distribution: Insights::SalaryDistributionQuery.new(country: params[:country]).call
          }
        }
      end

      def countries
        render json: {
          data: Insights::CountryBreakdownQuery.new(country: params[:country]).call
        }
      end

      def job_title
        country = params.require(:country)
        job_title = params.require(:job_title)
        render json: {
          data: Insights::JobTitleCountryMetricsQuery.new(country: country, job_title: job_title).call
        }
      end

      def country_job_titles
        country = params.require(:country)
        render json: {
          data: Insights::JobTitleCountryMetricsQuery.new(country: country).call
        }
      end
    end
  end
end
