module Types
  class TrackType < Types::BaseObject
    field :id, ID, null: false
    field :title, String, null: false
    field :artist, String, null: false
    field :bpm, Integer, null: false
    # The column is nullable: tracks can exist before their length is known.
    field :duration_seconds, Integer, null: true

    field :duration_formatted, String, null: true

    def duration_formatted
      total = object.duration_seconds
      return nil if total.nil?

      minutes = total / 60
      seconds = total % 60
      format("%d:%02d", minutes, seconds)
    end

    field :label, Types::LabelType, null: false
  end
end
