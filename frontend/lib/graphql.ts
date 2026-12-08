import type { MutationPayload } from "./types";

type GraphQLError = { message: string };

type GraphQLResponse<T> = {
  data?: T;
  errors?: GraphQLError[];
};

export async function gql<T>(
  query: string,
  variables?: Record<string, unknown>
): Promise<T> {
  const url = process.env.NEXT_PUBLIC_API_URL;

  if (!url) {
    throw new Error("NEXT_PUBLIC_API_URL is not set");
  }

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
    cache: "no-store",
  });

  // Read the body exactly once; a Response body can't be consumed twice.
  const text = await res.text();

  let json: GraphQLResponse<T> | null = null;
  try {
    json = text ? (JSON.parse(text) as GraphQLResponse<T>) : null;
  } catch {
    json = null;
  }

  if (json?.errors?.length) {
    throw new Error(json.errors.map((e) => e.message).join(" | "));
  }

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}${text ? `: ${text.slice(0, 300)}` : ""}`);
  }

  if (!json?.data) {
    throw new Error("No data returned from GraphQL");
  }

  return json.data;
}

export type MutationResult<P extends MutationPayload> = {
  /** True only when the server returned an empty `errors` list. */
  ok: boolean;
  /** Validation messages from the payload, or a transport error message. */
  errors: string[];
  /** The raw payload, or null if the request itself failed. */
  payload: P | null;
};

/**
 * Runs a Relay-style Rails mutation and normalizes the result.
 *
 * Model validation failures are returned in `errors` (not thrown), so UI code
 * can render them next to the form. Network/HTTP/GraphQL-level failures are
 * also folded into `errors` so callers have a single path to handle.
 *
 * @param mutation  GraphQL document taking a single `$input` variable
 * @param field     Root mutation field name, e.g. "addTrackToMix"
 * @param input     The mutation input object
 */
export async function runMutation<P extends MutationPayload>(
  mutation: string,
  field: string,
  input: Record<string, unknown>
): Promise<MutationResult<P>> {
  try {
    const data = await gql<Record<string, P | null>>(mutation, { input });
    const payload = data[field] ?? null;

    if (!payload) {
      return {
        ok: false,
        errors: ["The server returned an empty response."],
        payload: null,
      };
    }

    return { ok: payload.errors.length === 0, errors: payload.errors, payload };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Something went wrong.";
    return { ok: false, errors: [message], payload: null };
  }
}
