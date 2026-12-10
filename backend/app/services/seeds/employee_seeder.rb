# frozen_string_literal: true

module Seeds
  # High-performance bulk seeder for 10,000+ employee records using insert_all! in batches.
  # Designed to be safe and fast when engineers re-run `rails db:seed` regularly.
  class EmployeeSeeder
    Result = Struct.new(:inserted_count, :skipped, :duration_seconds, keyword_init: true)

    DEFAULT_COUNT = 10_000
    DEFAULT_BATCH_SIZE = 2_500
    DEFAULT_RANDOM_SEED = 42

    def initialize(
      count: DEFAULT_COUNT,
      batch_size: DEFAULT_BATCH_SIZE,
      reseed: false,
      random_seed: DEFAULT_RANDOM_SEED,
      name_loader: NamePoolLoader.new
    )
      @count = count.to_i
      @batch_size = batch_size.to_i
      @reseed = reseed
      @random_seed = random_seed
      @name_loader = name_loader
    end

    def call
      started_at = Process.clock_gettime(Process::CLOCK_MONOTONIC)

      if !@reseed && Employee.count >= @count
        elapsed = (Process.clock_gettime(Process::CLOCK_MONOTONIC) - started_at).round(3)
        return Result.new(inserted_count: 0, skipped: true, duration_seconds: elapsed)
      end

      pool = @name_loader.load
      rng = Random.new(@random_seed)
      profiler = SalaryProfileGenerator.new(rng: rng)
      now = Time.current

      ActiveRecord::Base.transaction do
        Employee.delete_all if @reseed || Employee.exists?
        insert_in_batches(pool, rng, profiler, now)
      end

      elapsed = (Process.clock_gettime(Process::CLOCK_MONOTONIC) - started_at).round(3)
      Result.new(inserted_count: @count, skipped: false, duration_seconds: elapsed)
    end

    private

    def insert_in_batches(pool, rng, profiler, now)
      first_names = pool[:first_names]
      last_names = pool[:last_names]

      (1..@count).each_slice(@batch_size) do |slice|
        rows = slice.map do |index|
          first = first_names[rng.rand(first_names.length)]
          last = last_names[rng.rand(last_names.length)]
          profile = profiler.next_profile

          {
            employee_code: format("EMP-%05d", index),
            full_name: "#{first} #{last}",
            email: "#{first.downcase}.#{last.downcase}.#{index}@company.example.com",
            job_title: profile[:job_title],
            department: profile[:department],
            country: profile[:country],
            employment_type: profile[:employment_type],
            salary: profile[:salary],
            currency: profile[:currency],
            hired_on: profile[:hired_on],
            created_at: now,
            updated_at: now
          }
        end

        Employee.insert_all!(rows)
      end
    end
  end
end
