import type { APIResponse } from '@playwright/test';
import { BaseApiService } from './BaseApiService';
import { ApiUtil } from '../utils/ApiUtil';
import { DataUtil } from '../utils/DataUtil';

export interface CreateRepositoryOptions {
  description?: string;
  private?: boolean;
  autoInit?: boolean;
}

export class GitHubRepositoryService extends BaseApiService {
  /** GET /repos/{owner}/{repo} */
  async getRepository(owner: string, repo: string): Promise<APIResponse> {
    return this.get(`/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`);
  }

  /** GET /user/repos – a single page. */
  async listRepositories(perPage = 30, page = 1): Promise<APIResponse> {
    return this.get('/user/repos', { per_page: perPage, page });
  }

  /** GET /user/repos – follows Link rel="next" headers and returns every repository. */
  async listAllRepositories(perPage = 100): Promise<any[]> {
    const all: any[] = [];
    let response = await this.listRepositories(perPage);
    while (true) {
      if (!response.ok()) throw new Error(`Listing repositories failed with status ${response.status()}`);
      all.push(...(await ApiUtil.parseJson<any[]>(response)));
      const next = ApiUtil.nextPageUrl(response);
      if (!next) return all;
      response = await this.get(next);
    }
  }

  /** POST /user/repos – creates a repository under the authenticated user. */
  async createRepository(name: string, options: CreateRepositoryOptions = {}): Promise<APIResponse> {
    return this.post('/user/repos', {
      name,
      description: options.description,
      private: options.private ?? false,
      auto_init: options.autoInit ?? true,
    });
  }

  /**
   * DELETE /repos/{owner}/{repo} – guarded cleanup.
   * Refuses to delete anything that was not created by this framework (name prefix)
   * or that does not belong to the expected owner.
   */
  async deleteTestRepository(expectedOwner: string, owner: string, repo: string): Promise<APIResponse> {
    if (!repo.startsWith(DataUtil.TEST_REPO_PREFIX)) {
      throw new Error(`Refusing to delete "${repo}": name does not start with "${DataUtil.TEST_REPO_PREFIX}"`);
    }
    if (owner.toLowerCase() !== expectedOwner.toLowerCase()) {
      throw new Error(`Refusing to delete "${owner}/${repo}": owner is not "${expectedOwner}"`);
    }
    return this.delete(`/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`);
  }
}
