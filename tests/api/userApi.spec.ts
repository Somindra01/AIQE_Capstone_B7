import { test, expect } from '../../src/fixtures/apiFixtures';
import { env } from '../../config/env';
import { ApiUtil } from '../../src/utils/ApiUtil';
import { GitHubUserService } from '../../src/services/GitHubUserService';
import apiData from '../../testdata/apiData.json';
import negativeData from '../../testdata/negativeApiData.json';

test.describe('User API', { tag: '@api' }, () => {
  test('API-01 GET /user returns the authenticated user', { tag: '@smoke' }, async ({ userService }) => {
    const response = await userService.getAuthenticatedUser();

    expect(response.status()).toBe(200);
    expect(response.ok()).toBe(true);
    expect(response.headers()['content-type']).toContain('application/json');

    const user = await ApiUtil.parseJson(response);
    expect(user.login.toLowerCase()).toBe(env.username.toLowerCase());
    expect(typeof user.id).toBe('number');
    expect(user.id).toBeGreaterThan(0);
    expect(ApiUtil.missingFields(user, apiData.requiredUserFields), 'missing required fields').toEqual([]);

    // Rate-limit headers (API-RATE-01)
    const headers = response.headers();
    expect(Number(headers['x-ratelimit-limit'])).toBeGreaterThan(0);
    expect(Number(headers['x-ratelimit-remaining'])).toBeLessThanOrEqual(Number(headers['x-ratelimit-limit']));
  });

  test('API-06 GET /user with an invalid token returns 401', { tag: '@negative' }, async ({ invalidTokenRequest }) => {
    const response = await new GitHubUserService(invalidTokenRequest).getAuthenticatedUser();

    expect(response.status()).toBe(negativeData.invalidToken.expectedStatus);
    const body = await ApiUtil.parseJson(response);
    expect(body.message).toBe(negativeData.invalidToken.expectedMessage);
    expect(body.documentation_url).toBeTruthy();
    expect(body.login, 'no user data must be returned').toBeUndefined();
  });

  test('API-07 GET /user without authentication returns 401', { tag: '@negative' }, async ({ anonymousRequest }) => {
    const response = await new GitHubUserService(anonymousRequest).getAuthenticatedUser();

    // Must be anonymous, so it is exposed to the 60 req/h per-IP limit (shared CI runner IPs often exhaust it).
    // A documented rate-limit rejection says nothing about authentication, so skip with the reason instead of failing.
    test.skip(ApiUtil.isRateLimited(response), `Anonymous rate limit exhausted for this IP (status ${response.status()}) – cannot evaluate authentication`);
    expect(response.status()).toBe(negativeData.noToken.expectedStatus);
    const body = await ApiUtil.parseJson(response);
    expect(body.message).toBe(negativeData.noToken.expectedMessage);
    expect(body.login, 'no user data must be returned').toBeUndefined();
  });
});
