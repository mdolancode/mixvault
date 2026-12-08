require "test_helper"

class TrackTest < ActiveSupport::TestCase
  TRACKS_QUERY = <<~GRAPHQL
    query { tracks { id durationSeconds durationFormatted } }
  GRAPHQL

  def run_tracks_query
    MixvaultApiSchema.execute(TRACKS_QUERY).to_h
  end

  test "tracks query returns null durations instead of raising" do
    label = Label.create!(name: "Test Label")
    Track.create!(title: "No Length", artist: "A", bpm: 120, label: label, duration_seconds: nil)

    result = run_tracks_query

    assert_nil result["errors"]
    track = result.dig("data", "tracks").find { |t| t["durationSeconds"].nil? }
    assert track, "expected a track with a null duration"
    assert_nil track["durationFormatted"]
  end

  test "tracks query formats known durations" do
    label = Label.create!(name: "Test Label")
    Track.create!(title: "Seven", artist: "A", bpm: 120, label: label, duration_seconds: 428)

    result = run_tracks_query

    assert_nil result["errors"]
    formatted = result.dig("data", "tracks").map { |t| t["durationFormatted"] }
    assert_includes formatted, "7:08"
  end
end
