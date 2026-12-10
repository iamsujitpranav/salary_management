# frozen_string_literal: true

module Api
  module V1
    class EmployeesController < ApplicationController
      before_action :set_employee, only: %i[show update destroy]

      def index
        result = Employees::SearchQuery.new(params: filter_params).call
        render json: {
          data: EmployeePresenter.collection(result.records),
          meta: result.meta
        }
      end

      def filters
        render json: { data: Employees::FilterOptionsQuery.new.call }
      end

      def show
        render json: { data: EmployeePresenter.new(@employee).as_json }
      end

      def create
        employee = Employees::CreateService.new(employee_params).call
        render json: { data: EmployeePresenter.new(employee).as_json }, status: :created
      end

      def update
        employee = Employees::UpdateService.new(employee: @employee, attributes: employee_params).call
        render json: { data: EmployeePresenter.new(employee).as_json }
      end

      def destroy
        @employee.destroy!
        head :no_content
      end

      private

      def set_employee
        @employee = Employee.find(params[:id])
      end

      def filter_params
        params.permit(:search, :country, :job_title, :department, :employment_type,
                      :min_salary, :max_salary, :sort_by, :sort_dir, :page, :per_page)
      end

      def employee_params
        params.require(:employee).permit(
          :employee_code,
          :full_name,
          :email,
          :job_title,
          :department,
          :country,
          :employment_type,
          :salary,
          :currency,
          :hired_on
        )
      end
    end
  end
end
