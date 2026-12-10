# frozen_string_literal: true

module Api
  module ErrorHandler
    extend ActiveSupport::Concern

    included do
      rescue_from ActiveRecord::RecordNotFound, with: :render_not_found
      rescue_from ActiveRecord::RecordInvalid, with: :render_unprocessable_entity
      rescue_from ActionController::ParameterMissing, with: :render_bad_request
      rescue_from ArgumentError, with: :render_bad_request
    end

    private

    def render_not_found(exception)
      render json: {
        error: {
          code: "not_found",
          message: exception.message
        }
      }, status: :not_found
    end

    def render_unprocessable_entity(exception)
      record = exception.record
      render json: {
        error: {
          code: "validation_error",
          message: record.errors.full_messages.to_sentence,
          details: record.errors.to_hash(true)
        }
      }, status: :unprocessable_content
    end

    def render_bad_request(exception)
      render json: {
        error: {
          code: "bad_request",
          message: exception.message
        }
      }, status: :bad_request
    end
  end
end
