import { test, expect } from '../../src/fixtures';
import type { RepositoryTab } from '../../src/pages/RepositoryPage';
import { ScreenshotUtil } from '../../src/utils/ScreenshotUtil';
import { env } from '../../config/env';
import uiData from '../../testdata/uiData.json';

const repo = uiData.publicRepository;

test.describe('Repository page validation', { tag: '@ui' }, () => {
  test('UI-03 public repository shows tabs, files, visibility and default branch', async ({ page, repositoryPage }, testInfo) => {
    const response = await repositoryPage.open(repo.owner, repo.name);
    expect(response?.status()).toBe(200);

    expect(await repositoryPage.getOwner()).toBe(repo.owner);
    expect(await repositoryPage.getRepositoryName()).toBe(repo.name);
    expect(await repositoryPage.getVisibility()).toBe(repo.expectedVisibility);
    expect(await repositoryPage.getDefaultBranch()).toBe(repo.expectedDefaultBranch);

    for (const tab of repo.expectedTabs as RepositoryTab[]) {
      expect(await repositoryPage.isTabVisible(tab), `"${tab}" tab should be visible`).toBe(true);
    }
    for (const file of repo.expectedFiles) {
      expect(await repositoryPage.isFileListed(file), `"${file}" should be in the file listing`).toBe(true);
    }
    await ScreenshotUtil.capture(page, testInfo, 'repository-details');
  });

  test('UI-05 invalid repository URL shows the 404 page', { tag: '@negative' }, async ({ page, repositoryPage }, testInfo) => {
    const response = await repositoryPage.open(repo.owner, uiData.negative.nonExistingRepositoryName);

    expect(response?.status()).toBe(404);
    expect(await repositoryPage.getPageTitle()).toContain(uiData.negative.notFoundTitle);
    expect(await repositoryPage.isTabVisible('Code', 2_000), 'Repository tabs must not be shown').toBe(false);
    await ScreenshotUtil.capture(page, testInfo, 'not-found');
  });

  test('UI-07 private Capstone repository is not disclosed to anonymous visitors', { tag: ['@negative', '@security'] }, async ({ repositoryPage }) => {
    const response = await repositoryPage.open(env.username, env.testRepository);

    // GitHub returns 404 (not 403) so the existence of a private repository is concealed (BR-09).
    expect(response?.status()).toBe(404);
    expect(await repositoryPage.isTabVisible('Code', 2_000), 'Repository content must not be shown').toBe(false);
  });
});
