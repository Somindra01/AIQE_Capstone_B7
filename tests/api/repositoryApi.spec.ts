import { test, expect } from '../../src/fixtures/apiFixtures';
import { env } from '../../config/env';
import { ApiUtil } from '../../src/utils/ApiUtil';
import { DataUtil } from '../../src/utils/DataUtil';
import { GitHubRepositoryService } from '../../src/services/GitHubRepositoryService';
import apiData from '../../testdata/apiData.json';
import negativeData from '../../testdata/negativeApiData.json';

const capstone = apiData.capstoneRepository;

test.describe('Repository API', { tag: '@api' }, () => {
  test('API-02 GET /repos/{owner}/{repo} returns the Capstone repository', { tag: '@smoke' }, async ({ repositoryService }) => {
    const response = await repositoryService.getRepository(env.username, env.testRepository);

    expect(response.status()).toBe(200);
    const repo = await ApiUtil.parseJson(response);
    expect(repo.name).toBe(env.testRepository);
    expect(repo.owner.login.toLowerCase()).toBe(env.username.toLowerCase());
    expect(repo.full_name.toLowerCase()).toBe(`${env.username}/${env.testRepository}`.toLowerCase());
    expect(repo.private).toBe(capstone.expectedPrivate);
    expect(repo.visibility).toBe(capstone.expectedVisibility);
    expect(repo.default_branch).toBe(capstone.expectedDefaultBranch);
    expect(repo.description).toBe(capstone.expectedDescription);
    expect(repo.html_url.toLowerCase()).toBe(`${env.uiBaseUrl}/${env.username}/${env.testRepository}`.toLowerCase());
    expect(ApiUtil.missingFields(repo, apiData.requiredRepositoryFields), 'missing required fields').toEqual([]);
  });

  test('API-03 GET /user/repos lists the Capstone repository', async ({ repositoryService }) => {
    const firstPage = await repositoryService.listRepositories(1);
    expect(firstPage.status()).toBe(200);
    const firstPageBody = await ApiUtil.parseJson(firstPage);
    expect(Array.isArray(firstPageBody)).toBe(true);
    expect(firstPageBody.length, 'per_page=1 must return exactly one item').toBe(1);

    const repositories = await repositoryService.listAllRepositories();
    expect(repositories.length).toBeGreaterThanOrEqual(1);
    const names = repositories.map((r) => r.name);
    expect(names).toContain(env.testRepository);
    for (const repo of repositories) {
      expect(ApiUtil.missingFields(repo, apiData.requiredRepositoryFields), `fields missing in ${repo.full_name}`).toEqual([]);
    }
  });

  test('API-05 GET a non-existing repository returns 404', { tag: '@negative' }, async ({ publicApiRequest }) => {
    // Runs with or without a token; uses the token when present to avoid the anonymous rate limit.
    const service = new GitHubRepositoryService(publicApiRequest);
    const response = await service.getRepository(env.username, negativeData.nonExistingRepository.name);

    expect(response.status()).toBe(negativeData.nonExistingRepository.expectedStatus);
    const body = await ApiUtil.parseJson(response);
    expect(body.message).toBe(negativeData.nonExistingRepository.expectedMessage);
    expect(body.documentation_url).toBeTruthy();
    expect(body.id, 'no repository data must be returned').toBeUndefined();
  });

  test('API-04 create a test repository and clean it up', { tag: ['@write', '@cleanup'] }, async ({ repositoryService }) => {
    test.skip(!env.allowRepoCreation, 'Set ALLOW_REPO_CREATION=true to run repository create/delete scenarios');

    const name = DataUtil.uniqueRepositoryName();
    let created = false;
    try {
      const response = await repositoryService.createRepository(name, {
        description: apiData.testRepository.description,
        private: apiData.testRepository.private,
      });
      expect(response.status()).toBe(201);
      created = true;

      const repo = await ApiUtil.parseJson(response);
      expect(repo.name).toBe(name);
      expect(repo.owner.login.toLowerCase()).toBe(env.username.toLowerCase());
      expect(repo.private).toBe(apiData.testRepository.private);
      expect(repo.html_url.toLowerCase()).toBe(`${env.uiBaseUrl}/${env.username}/${name}`.toLowerCase());
      expect(repo.default_branch).toBeTruthy();
      expect(ApiUtil.missingFields(repo, apiData.requiredRepositoryFields)).toEqual([]);
    } finally {
      if (created) {
        const deleteResponse = await repositoryService.deleteTestRepository(env.username, env.username, name);
        console.log(`[CLEANUP] delete ${name} -> ${deleteResponse.status()}`);
        expect(deleteResponse.status(), 'cleanup must succeed').toBe(204);
        expect((await repositoryService.getRepository(env.username, name)).status()).toBe(404);
      }
    }
  });
});
