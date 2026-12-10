# frozen_string_literal: true

module Employees
  class CreateService
    def initialize(attributes)
      @attributes = attributes
    end

    def call
      Employee.create!(@attributes)
    end
  end
end
