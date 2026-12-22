import type { APIResponse } from '@playwright/test';
import { BaseApiService } from './BaseApiService';

export class GitHubUserService extends BaseApiService {
  /** GET /user */
  async getAuthenticatedUser(): Promise<APIResponse> {
    return this.get('/user');
  }
}
