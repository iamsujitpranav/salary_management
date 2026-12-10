# frozen_string_literal: true

count = ENV.fetch("EMP_COUNT", Seeds::EmployeeSeeder::DEFAULT_COUNT).to_i
reseed = ENV.fetch("RESEED", "false") == "true"

result = Seeds::EmployeeSeeder.new(count: count, reseed: reseed).call

if result.skipped
  puts "Seed skipped: #{Employee.count} employees already exist (#{result.duration_seconds}s). Pass RESEED=true to regenerate."
else
  puts "Seeded #{result.inserted_count} employees in #{result.duration_seconds}s."
end
