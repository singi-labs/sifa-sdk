/**
 * Foundation HTTP client for talking to the Sifa AppView.
 *
 * Stateless. Consumers supply a {@link SifaApiConfig} per call (the React
 * hooks read it from context; non-React consumers pass it explicitly). No
 * singletons, no module-level state.
 */

/** Configuration passed to every fetcher. */
export interface SifaApiConfig {
  /** Base URL of the sifa-api AppView, e.g. `https://api.sifa.id`. No trailing slash. */
  baseUrl: string;
  /**
   * Optional fetch implementation. Defaults to {@link globalThis.fetch}.
   * Lets Next.js consumers pass their cache-enhanced fetch; node/Expo
   * consumers can leave this unset.
   */
  fetch?: typeof fetch;
  /**
   * Optional per-request auth-token minter for auth-required reads. The NATIVE
   * app supplies this (it has no sifa-api session cookie): given a method NSID
   * (`lxm`), it mints a short-lived AT Protocol service-auth JWT on the user's
   * PDS (see the SDK's `/atproto` `mintServiceAuthToken`) and returns it; the
   * fetcher attaches it as `Authorization: Bearer`. Web omits this and relies on
   * its session cookie (`credentials: 'include'`). Return `null` to send no
   * token. See `sifa-api` `createIdentityMiddleware`.
   */
  getAuthToken?: (lxm: string) => Promise<string | null>;
}

/** Options accepted by {@link apiFetch}. */
export interface ApiFetchOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  /** Request body. Serialized to JSON automatically. */
  body?: unknown;
  /**
   * Raw request body, sent as is (no JSON serialisation). Unlike `body`, it
   * does not set `Content-Type` automatically: pass one in `headers`. Takes
   * precedence over `body`.
   */
  rawBody?: Blob | ArrayBuffer | Uint8Array;
  /** AbortSignal. Defaults to `AbortSignal.timeout(timeoutMs)` if `timeoutMs` is set. */
  signal?: AbortSignal;
  /** Per-call timeout in milliseconds. Default: 10_000. Ignored if `signal` is provided. */
  timeoutMs?: number;
  /** Retry on HTTP 429 up to 3 times with the server's `Retry-After` delay (capped at 3s). */
  retryOn429?: boolean;
  /** Additional headers. `Content-Type: application/json` is set automatically when `body` is present. */
  headers?: Record<string, string>;
  credentials?: RequestCredentials;
  cache?: RequestCache;
  /**
   * Next.js-specific cache hints. Ignored on non-Next runtimes. Passed
   * through transparently as part of {@link RequestInit}.
   */
  next?: { revalidate?: number | false; tags?: string[] };
}

/** Error thrown by {@link apiFetch} on non-2xx responses. */
export class ApiError extends Error {
  readonly status: number;
  readonly body: unknown;
  /** Seconds until a rate limit resets, read from the headers of a 429. */
  readonly retryAfterSeconds?: number;

  constructor(message: string, status: number, body?: unknown, retryAfterSeconds?: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
    if (retryAfterSeconds !== undefined) this.retryAfterSeconds = retryAfterSeconds;
  }
}

const DEFAULT_TIMEOUT_MS = 10_000;
const MAX_RATE_LIMIT_RETRIES = 3;
const RATE_LIMIT_RETRY_CAP_SECONDS = 3;

/**
 * Headers sifa-api (`@fastify/rate-limit`) sets on a 429, in preference order.
 * Both carry an integer count of seconds until the limit resets.
 */
const RATE_LIMIT_RESET_HEADERS = ['retry-after', 'x-ratelimit-reset'] as const;

/**
 * Seconds to wait before retrying a rate-limited response, or `undefined` when
 * no header carries a positive integer (`Retry-After` may also be an HTTP
 * date, which sifa-api never sends).
 */
function parseRetryAfterSeconds(headers: Headers): number | undefined {
  for (const name of RATE_LIMIT_RESET_HEADERS) {
    const seconds = Number.parseInt(headers.get(name) ?? '', 10);
    if (Number.isFinite(seconds) && seconds > 0) return seconds;
  }
  return undefined;
}

/**
 * Encode a handle or DID for safe interpolation into a request path,
 * idempotently.
 *
 * Plain {@link encodeURIComponent} double-encodes an already-encoded
 * identifier: Next.js hands route params to RSC pages percent-encoded on a
 * hard navigation (`did%3Aplc%3A...`) but decoded on client-side navigation
 * (`did:plc:...`). Encoding the former again turns `%` into `%25`, so the
 * AppView reads `did%3A...` as a literal handle, finds no match, and 404s —
 * which is why DID profile links broke on direct visits but worked when
 * clicked within the app.
 *
 * AT identifiers (handles are domain names, DIDs are `did:method:...`) never
 * contain a literal `%`, so decoding a decoded value is a no-op. A malformed
 * percent sequence (lone `%`) makes {@link decodeURIComponent} throw; in that
 * case we keep the original value so behaviour matches the prior bare
 * `encodeURIComponent`.
 */
export function encodeIdentifier(value: string): string {
  let decoded = value;
  try {
    decoded = decodeURIComponent(value);
  } catch {
    // Malformed percent-encoding — fall back to the raw value.
  }
  return encodeURIComponent(decoded);
}

/**
 * Generic fetcher used by all SDK query and mutation functions.
 *
 * Returns parsed JSON typed as `T`. Throws {@link ApiError} on non-2xx
 * responses. Use {@link apiFetchOrNull} when 404 should resolve to `null`
 * instead.
 */
export async function apiFetch<T = unknown>(
  config: SifaApiConfig,
  path: string,
  options: ApiFetchOptions = {},
): Promise<T> {
  const fetchFn = config.fetch ?? globalThis.fetch;
  const url = `${config.baseUrl}${path}`;
  const maxRetries = options.retryOn429 ? MAX_RATE_LIMIT_RETRIES : 0;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const signal = options.signal ?? AbortSignal.timeout(options.timeoutMs ?? DEFAULT_TIMEOUT_MS);

    const headers: Record<string, string> = { ...(options.headers ?? {}) };
    let body: BodyInit | undefined;
    if (options.rawBody !== undefined) {
      body = options.rawBody as BodyInit;
    } else if (options.body !== undefined) {
      headers['Content-Type'] ??= 'application/json';
      body = JSON.stringify(options.body);
    }

    // `next` is a Next.js extension to RequestInit; cast through.
    const init = {
      method: options.method ?? 'GET',
      headers,
      body,
      signal,
      credentials: options.credentials,
      cache: options.cache,
      ...(options.next ? { next: options.next } : {}),
    } as RequestInit;

    const res = await fetchFn(url, init);

    if (res.status === 429 && attempt < maxRetries) {
      const retryAfterRaw = res.headers.get('retry-after');
      const retryAfter = retryAfterRaw ? Number.parseInt(retryAfterRaw, 10) : 2;
      const waitSeconds = Math.min(
        Number.isFinite(retryAfter) ? retryAfter : 2,
        RATE_LIMIT_RETRY_CAP_SECONDS,
      );
      await new Promise((r) => setTimeout(r, waitSeconds * 1000));
      continue;
    }

    if (!res.ok) {
      let errBody: unknown;
      try {
        errBody = (await res.json()) as unknown;
      } catch {
        try {
          errBody = await res.text();
        } catch {
          errBody = undefined;
        }
      }
      throw new ApiError(
        `Sifa API ${res.status} on ${path}`,
        res.status,
        errBody,
        res.status === 429 ? parseRetryAfterSeconds(res.headers) : undefined,
      );
    }

    // 204 and 205 are defined to carry no body, so res.json() throws on them.
    // apiWrite treats that throw as a failed write, which turned every
    // successful no-content response (roadmap unvote, remove reaction,
    // dismiss endorsement) into a reported error.
    if (res.status === 204 || res.status === 205) {
      return undefined as T;
    }

    return (await res.json()) as T;
  }

  throw new ApiError(`Sifa API exhausted retries on ${path}`, 429);
}

/**
 * Variant of {@link apiFetch} that resolves to `null` on HTTP 404 instead
 * of throwing. Useful for "fetch by handle" reads where missing is
 * expected (e.g. unknown profile).
 */
export async function apiFetchOrNull<T>(
  config: SifaApiConfig,
  path: string,
  options: ApiFetchOptions = {},
): Promise<T | null> {
  try {
    return await apiFetch<T>(config, path, options);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

/**
 * Failed branch of a {@link WriteResult}.
 *
 * Never throws -- writes against the user's PDS can fail in many ways
 * (network, PDS unreachable, rate limit) and the UI needs structured
 * results to render appropriate messages.
 */
export interface WriteFailure {
  success: false;
  error?: string;
  /**
   * PDS hostname returned by sifa-api when a write failed at the user's
   * Personal Data Server (issue #167). Lets the UI render
   * "Your data server (eurosky.social) isn't responding" instead of a
   * generic "Request failed (500)".
   */
  pdsHost?: string;
  /** HTTP status of a failed write. Absent on network errors. */
  status?: number;
  /**
   * Seconds until the rate limit resets, when a write was rejected with 429
   * and the server said how long to wait (sifa-workspace#533). Lets the UI say
   * "try again in N seconds" instead of a generic failure.
   */
  retryAfterSeconds?: number;
  /**
   * Stable, machine-readable error code from the response body (for example
   * `'CustomDomainRequired'`), when sifa-api sends one (sifa-workspace#736).
   * Branch on this instead of matching the `error` text, which can change.
   * Present only when the body carries a non-empty string `code`.
   */
  code?: string;
  /**
   * Field-level validation problems from a 400 `ValidationError` body (the
   * Zod `error.issues` of sifa-api). Present only when the body carries an
   * array; malformed entries are dropped. `path` locates the field.
   */
  issues?: WriteIssue[];
}

/** One validation problem reported by sifa-api, shaped like a Zod issue. */
export interface WriteIssue {
  path: (string | number)[];
  message: string;
  code?: string;
}

/**
 * Successful branch of a {@link WriteResult}: the response body fields
 * (`TExtra`) plus the optional failure fields. A body field that shares a name
 * with a failure field (e.g. a body `status`) keeps its body type here, so it
 * never collides with the HTTP status on the failure branch.
 */
export type WriteSuccess<TExtra extends object = Record<never, never>> = { success: true } & Omit<
  WriteFailure,
  'success' | keyof TExtra
> &
  TExtra;

/**
 * Result returned by record-write mutations (create / update / delete),
 * discriminated on `success`. Narrow on `success` to read a body `status`
 * (success) or the HTTP `status` (failure). Other fields stay readable without
 * narrowing.
 */
export type WriteResult<TExtra extends object = Record<never, never>> =
  WriteSuccess<TExtra> | (WriteFailure & Partial<Omit<TExtra, keyof WriteFailure>>);

/** Result returned by create mutations. Includes the newly created `rkey`. */
export type CreateResult = WriteResult<{ rkey?: string }>;

interface ApiErrorBody {
  message?: string;
  error?: string;
  pdsHost?: string;
  code?: unknown;
  issues?: unknown;
}

function parseWriteIssues(raw: unknown): WriteIssue[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const issues: WriteIssue[] = [];
  for (const entry of raw as unknown[]) {
    if (!entry || typeof entry !== 'object') continue;
    const { path, message, code } = entry as { path?: unknown; message?: unknown; code?: unknown };
    if (typeof message !== 'string' || !Array.isArray(path)) continue;
    const segments: unknown[] = path;
    if (!segments.every((p) => typeof p === 'string' || typeof p === 'number')) continue;
    issues.push({
      path: segments,
      message,
      ...(typeof code === 'string' ? { code } : {}),
    });
  }
  return issues;
}

function extractWriteError(e: ApiError): Omit<WriteFailure, 'success'> {
  const body = (e.body && typeof e.body === 'object' ? e.body : {}) as ApiErrorBody;
  const issues = parseWriteIssues(body.issues);
  return {
    // Fastify puts the detail in `message` and the status phrase in `error`;
    // sifa-api's own handlers (and the rate limiter) only set `error`.
    error: body.message ?? body.error ?? `Request failed (${e.status})`,
    status: e.status,
    ...(e.retryAfterSeconds !== undefined ? { retryAfterSeconds: e.retryAfterSeconds } : {}),
    ...(body.pdsHost ? { pdsHost: body.pdsHost } : {}),
    ...(typeof body.code === 'string' && body.code !== '' ? { code: body.code } : {}),
    ...(issues ? { issues } : {}),
  };
}

/**
 * Write mutation against the Sifa AppView. Wraps {@link apiFetch} with the
 * never-throws contract used by all sifa-web mutations: returns a
 * structured {@link WriteResult} on both success and failure, and
 * preserves the `pdsHost` field when the AppView reports a PDS-side
 * failure (issue #167) and the `code` field when the AppView sends a
 * stable error code.
 *
 * On success: returns `{ success: true, ...payload }` where `payload` is
 * whatever the server returned in JSON (or `{}` for 204).
 *
 * On failure: returns `{ success: false, error, status?, retryAfterSeconds?,
 * pdsHost?, code? }`. Never throws.
 *
 * Use {@link apiWriteCreate} when you specifically need the `rkey` from a
 * create response folded into the result shape.
 */
export async function apiWrite<TExtra extends object = Record<never, never>>(
  config: SifaApiConfig,
  path: string,
  method: 'POST' | 'PUT' | 'DELETE' | 'PATCH',
  options: Omit<ApiFetchOptions, 'method'> = {},
): Promise<WriteResult<TExtra>> {
  try {
    const data = await apiFetch<TExtra>(config, path, {
      method,
      credentials: 'include',
      ...options,
    });
    return { success: true, ...(data ?? ({} as TExtra)) };
  } catch (e) {
    if (e instanceof ApiError) {
      return { success: false, ...extractWriteError(e) };
    }
    return { success: false, error: 'Network error' };
  }
}

/**
 * Write mutation that expects the server to return a record key (`rkey`)
 * in its response body. Wraps {@link apiWrite} and folds the `rkey` into
 * the result shape so consumers get `{ success, rkey?, error?, pdsHost? }`.
 *
 * If the server returns additional fields (e.g. `feedUrl` from external
 * account creation), pass them via the `TExtra` generic to keep them
 * typed.
 */
export function apiWriteCreate<TExtra extends object = Record<never, never>>(
  config: SifaApiConfig,
  path: string,
  body: unknown,
  options: Omit<ApiFetchOptions, 'method' | 'body'> = {},
): Promise<WriteResult<{ rkey?: string } & TExtra>> {
  return apiWrite<{ rkey?: string } & TExtra>(config, path, 'POST', {
    body,
    ...options,
  });
}
