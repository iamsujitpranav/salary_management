# frozen_string_literal: true

class CreateEmployees < ActiveRecord::Migration[8.1]
  def change
    create_table :employees do |t|
      t.string :employee_code, null: false, limit: 32
      t.string :full_name, null: false, limit: 150
      t.string :email, limit: 180
      t.string :job_title, null: false, limit: 120
      t.string :department, null: false, default: "General", limit: 100
      t.string :country, null: false, limit: 100
      t.string :employment_type, null: false, default: "full_time", limit: 30
      t.decimal :salary, precision: 12, scale: 2, null: false
      t.string :currency, null: false, default: "USD", limit: 3
      t.date :hired_on

      t.timestamps
    end

    add_index :employees, :employee_code, unique: true
    add_index :employees, :email, unique: true, where: "email IS NOT NULL AND email <> ''"
    add_index :employees, :full_name
    add_index :employees, :country
    add_index :employees, :job_title
    add_index :employees, :department
    add_index :employees, :employment_type
    add_index :employees, [ :country, :job_title ]
    add_index :employees, [ :country, :department ]
    add_index :employees, [ :country, :salary ]

    add_check_constraint :employees, "salary > 0", name: "employees_salary_positive"
  end
end
