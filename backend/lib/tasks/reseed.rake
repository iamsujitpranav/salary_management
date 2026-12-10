# frozen_string_literal: true

namespace :db do
  desc "Force-reseed 10,000 employees cleanly and print benchmark timing"
  task reseed: :environment do
    count = ENV.fetch("EMP_COUNT", Seeds::EmployeeSeeder::DEFAULT_COUNT).to_i
    result = Seeds::EmployeeSeeder.new(count: count, reseed: true).call
    puts "Reseeded #{result.inserted_count} employees in #{result.duration_seconds}s."
  end
end
