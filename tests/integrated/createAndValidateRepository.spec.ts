import { test, expect } from '../../src/fixtures';
import { env } from '../../config/env';
import { ApiUtil } from '../../src/utils/ApiUtil';
import { DataUtil } from '../../src/utils/DataUtil';
import { ScreenshotUtil } from '../../src/utils/ScreenshotUtil';
import apiData from '../../testdata/apiData.json';

// Uses the authenticated API context: traces would record the Authorization header, so they are off for this file.
test.use({ trace: 'off' });

test.describe('Integrated UI + API – repository lifecycle', { tag: '@integrated' }, () => {
  test('INT-01 create a repository via API, validate it in the UI, delete it via API', { tag: ['@write', '@cleanup'] }, async ({ page, repositoryService, repositoryPage }, testInfo) => {
    test.skip(!env.allowRepoCreation, 'Set ALLOW_REPO_CREATION=true to run repository create/delete scenarios');

    const name = DataUtil.uniqueRepositoryName();
    let created = false;
    try {
      const apiRepo = await test.step('API: create a public test repository', async () => {
        const response = await repositoryService.createRepository(name, {
          description: apiData.testRepository.description,
          private: false,
          autoInit: true,
        });
        expect(response.status()).toBe(201);
        created = true;
        return ApiUtil.parseJson(response);
      });

      await test.step('API: wait until the repository is readable', async () => {
        await expect.poll(async () => (await repositoryService.getRepository(env.username, name)).status(), { timeout: 30_000 }).toBe(200);
      });

      await test.step('UI: open the captured html_url and validate', async () => {
        await expect.poll(async () => (await repositoryPage.navigateTo(apiRepo.html_url))?.status(), { timeout: 30_000 }).toBe(200);
        expect(await repositoryPage.getRepositoryName()).toBe(name);
        expect((await repositoryPage.getOwner()).toLowerCase()).toBe(env.username.toLowerCase());
        expect(await repositoryPage.getVisibility()).toBe('Public');
        await ScreenshotUtil.capture(page, testInfo, 'created-repository');
      });
    } finally {
      if (created) {
        await test.step('API: delete the test repository (cleanup)', async () => {
          const response = await repositoryService.deleteTestRepository(env.username, env.username, name);
          console.log(`[CLEANUP] delete ${name} -> ${response.status()}`);
          expect(response.status(), 'cleanup must succeed').toBe(204);
          expect((await repositoryService.getRepository(env.username, name)).status()).toBe(404);
        });
      }
    }
  });
});
