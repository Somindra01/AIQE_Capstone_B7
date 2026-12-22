import { test as base, type APIRequestContext } from '@playwright/test';
import { env } from '../../config/env';
import { ApiUtil } from '../utils/ApiUtil';
import { DataUtil } from '../utils/DataUtil';
import negativeData from '../../testdata/negativeApiData.json';
import { GitHubUserService } from '../services/GitHubUserService';
import { GitHubRepositoryService } from '../services/GitHubRepositoryService';

type ApiFixtures = {
  /** Request context authenticated with GITHUB_TOKEN. Tests using it are skipped when no token is configured. */
  authRequest: APIRequestContext;
  /** Request context with an intentionally invalid token (negative auth scenarios). */
  invalidTokenRequest: APIRequestContext;
  /** Request context without any credentials (only for scenarios that must be anonymous). */
  anonymousRequest: APIRequestContext;
  /**
   * For reading public resources: uses the token when available (5,000 req/h) and falls back to anonymous (60 req/h per IP).
   * Avoids false failures from the anonymous rate limit on shared CI runner IPs.
   */
  publicApiRequest: APIRequestContext;
  userService: GitHubUserService;
  repositoryService: GitHubRepositoryService;
};

export const test = base.extend<ApiFixtures>({
  authRequest: async ({ playwright }, use, testInfo) => {
    testInfo.skip(!env.hasToken(), 'GITHUB_TOKEN is not configured');
    const context = await playwright.request.newContext({
      baseURL: env.apiBaseUrl,
      extraHTTPHeaders: ApiUtil.buildHeaders(env.token),
    });
    await use(context);
    await context.dispose();
  },

  invalidTokenRequest: async ({ playwright }, use) => {
    // Clearly fake, generated at runtime – not a secret and never a real credential.
    const fakeToken = `${negativeData.invalidToken.prefix}${DataUtil.randomSuffix(20)}`;
    const context = await playwright.request.newContext({
      baseURL: env.apiBaseUrl,
      extraHTTPHeaders: ApiUtil.buildHeaders(fakeToken),
    });
    await use(context);
    await context.dispose();
  },

  anonymousRequest: async ({ playwright }, use) => {
    const context = await playwright.request.newContext({
      baseURL: env.apiBaseUrl,
      extraHTTPHeaders: ApiUtil.buildHeaders(),
    });
    await use(context);
    await context.dispose();
  },

  publicApiRequest: async ({ playwright }, use) => {
    const context = await playwright.request.newContext({
      baseURL: env.apiBaseUrl,
      extraHTTPHeaders: ApiUtil.buildHeaders(env.hasToken() ? env.token : undefined),
    });
    await use(context);
    await context.dispose();
  },

  userService: async ({ authRequest }, use) => {
    await use(new GitHubUserService(authRequest));
  },

  repositoryService: async ({ authRequest }, use) => {
    await use(new GitHubRepositoryService(authRequest));
  },
});

export { expect } from '@playwright/test';
