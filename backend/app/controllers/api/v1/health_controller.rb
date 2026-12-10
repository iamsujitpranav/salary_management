# frozen_string_literal: true

module Api
  module V1
    class HealthController < ApplicationController
      def show
        ActiveRecord::Base.connection.execute("SELECT 1")
        render json: {
          status: "ok",
          database: "connected",
          employees_count: Employee.count
        }
      end
    end
  end
end
