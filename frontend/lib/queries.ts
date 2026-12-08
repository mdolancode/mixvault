export const MIX_QUERY = /* GraphQL */ `
  query Mix($id: ID!) {
    mix(id: $id) {
      id
      title
      djName
      duration
      durationSeconds
      mixTracks {
        id
        position
        startSeconds
        endSeconds
        startTimecode
        endTimecode
        duration
        track {
          id
          title
          artist
        }
      }
    }
  }
`;

export const MIXES_QUERY = /* GraphQL */ `
  query Mixes {
    mixes {
      id
      title
      djName
      duration
      durationSeconds
      recordedAt
      mixTracks {
        id
      }
    }
  }
`;

// `durationSeconds` and `durationFormatted` are nullable on the API: a track
// can exist before its length is known, so consumers must handle null.
export const TRACKS_QUERY = /* GraphQL */ `
  query Tracks {
    tracks {
      id
      title
      artist
      bpm
      durationSeconds
      durationFormatted
    }
  }
`;
