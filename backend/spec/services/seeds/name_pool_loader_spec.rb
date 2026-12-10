# frozen_string_literal: true

require "rails_helper"
require "tempfile"

RSpec.describe Seeds::NamePoolLoader do
  it "loads, capitalizes, and deduplicates first and last name lists" do
    first_file = Tempfile.new("first")
    last_file = Tempfile.new("last")
    first_file.write("alice\n  alice \n\nbob\n")
    last_file.write("smith\njones\nsmith\n")
    first_file.close
    last_file.close

    pool = described_class.new(first_names_path: first_file.path, last_names_path: last_file.path).load

    expect(pool[:first_names]).to eq([ "Alice", "Bob" ])
    expect(pool[:last_names]).to eq([ "Smith", "Jones" ])
  ensure
    first_file&.unlink
    last_file&.unlink
  end

  it "raises ENOENT when a name file does not exist" do
    loader = described_class.new(first_names_path: "/nonexistent/first_names.txt")
    expect { loader.load }.to raise_error(Errno::ENOENT, /Missing first_names\.txt/)
  end
end
