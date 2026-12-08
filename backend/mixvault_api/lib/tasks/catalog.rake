namespace :catalog do
  DEFAULT_TRACK_DURATION_SECONDS = 420

  # Additive and idempotent: never deletes records (unlike db/seeds.rb, which
  # runs delete_all and must not be run against the development database).
  desc "Backfill missing track durations and add the Godai Tribe starter catalog"
  task enrich: :environment do
    backfilled = Track.where(duration_seconds: nil)
                      .update_all(duration_seconds: DEFAULT_TRACK_DURATION_SECONDS, updated_at: Time.current)
    puts "Backfilled duration_seconds on #{backfilled} track(s)"

    godai = Label.find_or_create_by!(name: "Godai Tribe")

    catalog = [
      { title: "Lantern Season", artist: "Kairo Vale", bpm: 122, duration_seconds: 428 },
      { title: "Tidal Memory", artist: "Sunya & Mirren", bpm: 124, duration_seconds: 461 },
      { title: "Northern Static", artist: "Orbital Drift", bpm: 126, duration_seconds: 395 },
      { title: "Hollow Light", artist: "Kairo Vale", bpm: 123, duration_seconds: 512 },
      { title: "Seventh Gate", artist: "Aya Nomura", bpm: 125, duration_seconds: 437 },
      { title: "Slow Ignition", artist: "Mirren", bpm: 121, duration_seconds: 489 },
      { title: "Glass Cathedral", artist: "Sunya", bpm: 127, duration_seconds: 404 },
      { title: "Afterglow Protocol", artist: "Orbital Drift & Aya Nomura", bpm: 124, duration_seconds: 453 }
    ]

    created = 0
    catalog.each_with_index do |attrs, index|
      track = Track.find_or_create_by!(title: attrs[:title], artist: attrs[:artist]) do |t|
        t.bpm = attrs[:bpm]
        t.duration_seconds = attrs[:duration_seconds]
        t.label = godai
        t.isrc = format("MOCKISRC1%02d", index + 1)
        t.pool_eligible = true
      end
      created += 1 if track.previously_new_record?
    end

    puts "Godai Tribe catalog: #{created} created, #{catalog.size - created} already present"
    puts "Total tracks: #{Track.count}"
  end
end
