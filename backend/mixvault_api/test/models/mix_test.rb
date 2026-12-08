require "test_helper"

class MixTest < ActiveSupport::TestCase
  test "mixes query returns mixes in a stable title order" do
    %w[003 001 002].each do |number|
      Mix.create!(title: "Session #{number}", dj_name: "DJ", duration_seconds: 3600)
    end

    result = MixvaultApiSchema.execute("query { mixes { title } }").to_h

    assert_nil result["errors"]
    titles = result.dig("data", "mixes").map { |mix| mix["title"] }
    assert_equal titles.sort, titles
    assert_equal [ "Session 001", "Session 002", "Session 003" ], titles.last(3)
  end
end
