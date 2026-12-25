import type { ZodType } from 'zod';

const TIMEOUT_MS = 10_000;

/** A failed request. `status` is null when the server could not be reached. */
export class ApiError extends Error {
  constructor(readonly status: number | null) {
    super(status === null ? 'Could not reach the server' : `Request failed with status ${status}`);
    this.name = 'ApiError';
  }
}

type RequestOptions = {
  method?: 'GET' | 'POST';
  body?: Record<string, unknown>;
  accessToken?: string;
};

/**
 * Sends a JSON request and checks the reply against a Zod schema. The schema
 * also drops any fields we did not ask for.
 */
export async function requestJson<T>(
  url: string,
  schema: ZodType<T>,
  { method = 'GET', body, accessToken }: RequestOptions = {},
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      method,
      headers: {
        ...(body && { 'Content-Type': 'application/json' }),
        ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
      },
      body: body && JSON.stringify(body),
      signal: controller.signal,
      // DummyJSON also sends the tokens as cookies. Without this, the phone would
      // save them in its normal cookie store instead of only in SecureStore.
      credentials: 'omit',
    });

    if (!response.ok) {
      throw new ApiError(response.status);
    }

    const parsed = schema.safeParse(await response.json());
    if (!parsed.success) {
      throw new ApiError(response.status);
    }
    return parsed.data;
  } catch (error) {
    throw error instanceof ApiError ? error : new ApiError(null);
  } finally {
    clearTimeout(timer);
  }
}
