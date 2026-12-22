import type { APIRequestContext, APIResponse } from '@playwright/test';
import { ApiUtil } from '../utils/ApiUtil';

/**
 * Sends requests through a pre-configured APIRequestContext (base URL + common headers + auth)
 * and logs every call safely. Services extend this; tests never build URLs or headers themselves.
 */
export abstract class BaseApiService {
  constructor(protected readonly request: APIRequestContext) {}

  protected async get(url: string, params?: Record<string, string | number>): Promise<APIResponse> {
    const started = Date.now();
    const response = await this.request.get(url, { params });
    ApiUtil.logResponse('GET', response, started);
    return response;
  }

  protected async post(url: string, data: unknown): Promise<APIResponse> {
    const started = Date.now();
    const response = await this.request.post(url, { data });
    ApiUtil.logResponse('POST', response, started);
    return response;
  }

  protected async delete(url: string): Promise<APIResponse> {
    const started = Date.now();
    const response = await this.request.delete(url);
    ApiUtil.logResponse('DELETE', response, started);
    return response;
  }
}
