# frozen_string_literal: true

class EmployeePresenter
  def initialize(employee)
    @employee = employee
  end

  def as_json(*)
    {
      id: @employee.id,
      employee_code: @employee.employee_code,
      full_name: @employee.full_name,
      email: @employee.email,
      job_title: @employee.job_title,
      department: @employee.department,
      country: @employee.country,
      employment_type: @employee.employment_type,
      salary: @employee.salary.to_f.round(2),
      currency: @employee.currency,
      hired_on: @employee.hired_on&.iso8601,
      created_at: @employee.created_at&.iso8601,
      updated_at: @employee.updated_at&.iso8601
    }
  end

  def self.collection(employees)
    employees.map { |employee| new(employee).as_json }
  end
end
