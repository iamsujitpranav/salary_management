# frozen_string_literal: true

module Seeds
  # Generates realistic, domain-calibrated job titles, departments, countries, and salaries
  # so seeded insights reflect realistic international compensation bands.
  class SalaryProfileGenerator
    COUNTRIES = [
      { name: "United States", weight: 28, multiplier: 1.00 },
      { name: "India", weight: 22, multiplier: 0.36 },
      { name: "United Kingdom", weight: 12, multiplier: 0.82 },
      { name: "Germany", weight: 10, multiplier: 0.78 },
      { name: "Canada", weight: 8, multiplier: 0.84 },
      { name: "Singapore", weight: 6, multiplier: 0.86 },
      { name: "Australia", weight: 5, multiplier: 0.80 },
      { name: "Netherlands", weight: 4, multiplier: 0.76 },
      { name: "Brazil", weight: 3, multiplier: 0.38 },
      { name: "Poland", weight: 2, multiplier: 0.45 }
    ].freeze

    ROLES = [
      { title: "Software Engineer", department: "Engineering", base_min: 95_000, base_max: 145_000 },
      { title: "Senior Software Engineer", department: "Engineering", base_min: 135_000, base_max: 195_000 },
      { title: "Staff Engineer", department: "Engineering", base_min: 180_000, base_max: 255_000 },
      { title: "Engineering Manager", department: "Engineering", base_min: 165_000, base_max: 230_000 },
      { title: "QA Engineer", department: "Engineering", base_min: 75_000, base_max: 115_000 },
      { title: "DevOps Engineer", department: "Engineering", base_min: 115_000, base_max: 170_000 },
      { title: "Data Engineer", department: "Data", base_min: 110_000, base_max: 165_000 },
      { title: "Data Scientist", department: "Data", base_min: 120_000, base_max: 180_000 },
      { title: "Product Manager", department: "Product", base_min: 125_000, base_max: 185_000 },
      { title: "Senior Product Manager", department: "Product", base_min: 160_000, base_max: 225_000 },
      { title: "Product Designer", department: "Design", base_min: 95_000, base_max: 150_000 },
      { title: "UX Researcher", department: "Design", base_min: 90_000, base_max: 135_000 },
      { title: "Account Executive", department: "Sales", base_min: 85_000, base_max: 165_000 },
      { title: "Sales Director", department: "Sales", base_min: 160_000, base_max: 240_000 },
      { title: "Marketing Specialist", department: "Marketing", base_min: 65_000, base_max: 105_000 },
      { title: "Growth Manager", department: "Marketing", base_min: 105_000, base_max: 155_000 },
      { title: "Financial Analyst", department: "Finance", base_min: 80_000, base_max: 125_000 },
      { title: "HR Business Partner", department: "People & HR", base_min: 85_000, base_max: 130_000 },
      { title: "Technical Recruiter", department: "People & HR", base_min: 75_000, base_max: 120_000 },
      { title: "Customer Success Manager", department: "Customer Success", base_min: 70_000, base_max: 115_000 }
    ].freeze

    EMPLOYMENT_TYPE_POOL = (
      Array.new(82, "full_time") +
      Array.new(10, "contract") +
      Array.new(8, "part_time")
    ).freeze

    def initialize(rng:)
      @rng = rng
      @weighted_countries = COUNTRIES.flat_map { |c| Array.new(c[:weight], c) }
      @base_hire_date = Date.new(2019, 1, 1)
    end

    def next_profile
      country = @weighted_countries[@rng.rand(@weighted_countries.length)]
      role = ROLES[@rng.rand(ROLES.length)]
      employment_type = EMPLOYMENT_TYPE_POOL[@rng.rand(EMPLOYMENT_TYPE_POOL.length)]

      base_salary = @rng.rand(role[:base_min]..role[:base_max])
      type_factor = employment_type == "part_time" ? 0.6 : 1.0
      salary = ((base_salary * country[:multiplier] * type_factor) / 100.0).round * 100.0

      {
        job_title: role[:title],
        department: role[:department],
        country: country[:name],
        employment_type: employment_type,
        salary: salary,
        currency: "USD",
        hired_on: @base_hire_date + @rng.rand(0..2500)
      }
    end
  end
end
