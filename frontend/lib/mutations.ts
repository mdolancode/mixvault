const MIX_TRACK_FIELDS = /* GraphQL */ `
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
`;

export const ADD_TRACK_TO_MIX = /* GraphQL */ `
  mutation AddTrackToMix($input: AddTrackToMixInput!) {
    addTrackToMix(input: $input) {
      mixTrack {
        ${MIX_TRACK_FIELDS}
      }
      errors
    }
  }
`;

export const UPDATE_TRACK_IN_MIX = /* GraphQL */ `
  mutation UpdateTrackInMix($input: UpdateTrackInMixInput!) {
    updateTrackInMix(input: $input) {
      mixTrack {
        ${MIX_TRACK_FIELDS}
      }
      errors
    }
  }
`;

export const REMOVE_TRACK_FROM_MIX = /* GraphQL */ `
  mutation RemoveTrackFromMix($input: RemoveTrackFromMixInput!) {
    removeTrackFromMix(input: $input) {
      success
      errors
    }
  }
`;
