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

    # Four distinct demo mixes. Mixes are matched by title, so existing records
    # keep their current attributes and tracklists; only missing mixes and
    # missing tracklist entries are added. Entries are listed in position
    # order so MixTrack's start-time ordering validation always passes.
    mix_plans = [
      {
        title: "MixVault Demo Session 001", dj_name: "Papa Kuma", duration_seconds: 3600,
        tracks: [
          [ "Breath of Life (Papa Kuma Remix)", 0 ], [ "Coil", 480 ], [ "Seventh Gate", 1200 ],
          [ "Lantern Season", 1700 ], [ "Tidal Memory", 2200 ]
        ]
      },
      {
        title: "MixVault Demo Session 002", dj_name: "Mirren", duration_seconds: 5400,
        tracks: [
          [ "Lantern Season", 0 ], [ "Tidal Memory", 450 ], [ "Northern Static", 930 ],
          [ "Hollow Light", 1380 ], [ "Slow Ignition", 1920 ], [ "Glass Cathedral", 2400 ],
          [ "Afterglow Protocol", 2880 ]
        ]
      },
      {
        title: "MixVault Demo Session 003", dj_name: "Papa Kuma", duration_seconds: 3720,
        tracks: [
          [ "Breath of Life (Papa Kuma Remix)", 0 ], [ "Hollow Light", 460 ], [ "Seventh Gate", 960 ],
          [ "Slow Ignition", 1440 ], [ "Coil", 1980 ]
        ]
      },
      {
        title: "MixVault Demo Session 004", dj_name: "Aya Nomura", duration_seconds: 4500,
        tracks: [
          [ "Glass Cathedral", 0 ], [ "Afterglow Protocol", 420 ], [ "Northern Static", 900 ],
          [ "Lantern Season", 1340 ], [ "Seventh Gate", 1800 ], [ "Tidal Memory", 2300 ],
          [ "Slow Ignition", 2800 ], [ "Hollow Light", 3320 ]
        ]
      }
    ]

    mix_plans.each_with_index do |plan, index|
      mix = Mix.find_or_create_by!(title: plan[:title]) do |m|
        m.dj_name = plan[:dj_name]
        m.duration_seconds = plan[:duration_seconds]
        m.audio_url = format("/uploads/mock_mix_%03d.mp3", index + 1)
        m.status = :draft
        m.recorded_at = Time.current
      end

      added = 0
      plan[:tracks].each_with_index do |(track_title, start_seconds), track_index|
        position = track_index + 1
        track = Track.find_by(title: track_title)

        if track.nil?
          puts "  skipped #{track_title.inspect}: not in catalog"
        elsif mix.mix_tracks.exists?(position: position) && !mix.mix_tracks.exists?(track_id: track.id, position: position)
          puts "  skipped #{plan[:title]} ##{position}: position already used by another track"
        else
          mix_track = MixTrack.find_or_create_by!(mix: mix, track: track) do |mt|
            mt.position = position
            mt.start_seconds = start_seconds
          end
          added += 1 if mix_track.previously_new_record?
        end
      end

      puts "#{mix.title}: #{mix.mix_tracks.count} track(s) (#{added} added)"
    end

    puts "Total mixes: #{Mix.count}"
  end
end
