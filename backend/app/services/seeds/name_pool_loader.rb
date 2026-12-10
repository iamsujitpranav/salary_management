# frozen_string_literal: true

module Seeds
  # Loads and sanitizes first and last name lists from disk once per seeding run.
  class NamePoolLoader
    DEFAULT_FIRST_NAMES_PATH = Rails.root.join("db/seeds/data/first_names.txt")
    DEFAULT_LAST_NAMES_PATH = Rails.root.join("db/seeds/data/last_names.txt")

    def initialize(first_names_path: DEFAULT_FIRST_NAMES_PATH, last_names_path: DEFAULT_LAST_NAMES_PATH)
      @first_names_path = Pathname.new(first_names_path)
      @last_names_path = Pathname.new(last_names_path)
    end

    def load
      {
        first_names: read_names(@first_names_path, "first_names.txt"),
        last_names: read_names(@last_names_path, "last_names.txt")
      }
    end

    private

    def read_names(path, label)
      raise Errno::ENOENT, "Missing #{label} at #{path}" unless path.exist?

      names = path.readlines(chomp: true).map { |line| line.strip.capitalize }.reject(&:blank?).uniq
      raise ArgumentError, "#{label} must contain at least one name" if names.empty?

      names
    end
  end
end
