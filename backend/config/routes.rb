# frozen_string_literal: true

Rails.application.routes.draw do
  get "up" => "rails/health#show", as: :rails_health_check

  namespace :api do
    namespace :v1 do
      get "health", to: "health#show"

      resources :employees do
        collection do
          get :filters
        end
      end

      namespace :insights do
        get :overview
        get :countries
        get :job_title
        get :country_job_titles
      end
    end
  end
end
