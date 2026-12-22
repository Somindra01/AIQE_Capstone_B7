import { test, expect } from '../../src/fixtures';
import { ApiUtil } from '../../src/utils/ApiUtil';
import { ScreenshotUtil } from '../../src/utils/ScreenshotUtil';
import { GitHubRepositoryService } from '../../src/services/GitHubRepositoryService';
import uiData from '../../testdata/uiData.json';

test.describe('Integrated UI + API', { tag: '@integrated' }, () => {
  test('INT-02 repository details from the API match the UI', { tag: '@smoke' }, async ({ page, publicApiRequest, repositoryPage }, testInfo) => {
    const { owner, name } = uiData.publicRepository;

    const apiRepo = await test.step('API: get repository details', async () => {
      const response = await new GitHubRepositoryService(publicApiRequest).getRepository(owner, name);
      expect(response.status()).toBe(200);
      return ApiUtil.parseJson(response);
    });

    await test.step('UI: open the html_url returned by the API (correlation)', async () => {
      const response = await repositoryPage.navigateTo(apiRepo.html_url);
      expect(response?.status()).toBe(200);
    });

    await test.step('Compare API and UI values', async () => {
      expect(repositoryPage.getCurrentURL()).toBe(apiRepo.html_url);
      expect(await repositoryPage.getRepositoryName()).toBe(apiRepo.name);
      expect(await repositoryPage.getOwner()).toBe(apiRepo.owner.login);
      expect((await repositoryPage.getVisibility()).toLowerCase()).toBe(apiRepo.visibility);
      expect(await repositoryPage.getDefaultBranch()).toBe(apiRepo.default_branch);
      await ScreenshotUtil.capture(page, testInfo, 'ui-matches-api');
    });
  });
});
