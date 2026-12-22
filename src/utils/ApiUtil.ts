import type { APIResponse } from '@playwright/test';
import apiData from '../../testdata/apiData.json';

/**
 * Shared API helpers: common headers, safe parsing and safe logging.
 * Logging prints method, path, status and duration only – never headers or tokens.
 */
export class ApiUtil {
  static buildHeaders(token?: string): Record<string, string> {
    const headers: Record<string, string> = {
      Accept: apiData.headers.accept,
      'X-GitHub-Api-Version': apiData.headers.apiVersion,
    };
    if (token) headers.Authorization = `Bearer ${token}`;
    return headers;
  }

  static logResponse(method: string, response: APIResponse, startedAt: number): void {
    const { pathname, search } = new URL(response.url());
    const duration = Date.now() - startedAt;
    console.log(`[API] ${method.padEnd(6)} ${pathname}${search} -> ${response.status()} (${duration} ms)`);
  }

  /** Parses JSON and throws a readable error (with status + body preview) if it is not JSON. */
  static async parseJson<T = any>(response: APIResponse): Promise<T> {
    const text = await response.text();
    try {
      return JSON.parse(text) as T;
    } catch {
      throw new Error(`Expected JSON from ${response.url()} (status ${response.status()}), got: ${text.slice(0, 200)}`);
    }
  }

  /** Returns the field names from `required` that are missing in `body`. */
  static missingFields(body: Record<string, unknown>, required: string[]): string[] {
    return required.filter((field) => body[field] === undefined);
  }

  /**
   * True when GitHub rejected the request because the rate limit is exhausted
   * (403/429 with x-ratelimit-remaining: 0). Common for anonymous calls from shared CI runner IPs.
   */
  static isRateLimited(response: APIResponse): boolean {
    return [403, 429].includes(response.status()) && response.headers()['x-ratelimit-remaining'] === '0';
  }

  /** Extracts the rel="next" URL from a GitHub Link header, if present. */
  static nextPageUrl(response: APIResponse): string | undefined {
    const link = response.headers()['link'];
    return link?.match(/<([^>]+)>;\s*rel="next"/)?.[1];
  }
}
