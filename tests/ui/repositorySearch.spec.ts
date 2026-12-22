import { test, expect } from '../../src/fixtures';
import { ScreenshotUtil } from '../../src/utils/ScreenshotUtil';
import { DataUtil } from '../../src/utils/DataUtil';
import uiData from '../../testdata/uiData.json';

const repo = uiData.publicRepository;

test.describe('Repository search', { tag: '@ui' }, () => {
  test('UI-01 search for a public repository and open it', { tag: '@smoke' }, async ({ page, baseURL, homePage, searchResultsPage, repositoryPage }, testInfo) => {
    const fullName = `${repo.owner}/${repo.name}`;

    await test.step('Search from the GitHub home page', async () => {
      await homePage.open();
      await homePage.search(repo.searchKeyword);
    });

    await test.step('Repository appears in the search results', async () => {
      expect(await searchResultsPage.getRepositoryResultNames()).toContain(fullName);
    });

    await test.step('Open the repository and validate its details', async () => {
      await searchResultsPage.openRepository(fullName);
      expect(repositoryPage.getCurrentURL()).toBe(`${baseURL}/${fullName}`);
      expect(await repositoryPage.getRepositoryName()).toBe(repo.name);
      expect(await repositoryPage.getOwner()).toBe(repo.owner);
      expect(await repositoryPage.isReadmeVisible(), 'README should be visible').toBe(true);
      expect(await repositoryPage.isTabVisible('Code'), 'Code tab should be visible').toBe(true);
      await ScreenshotUtil.capture(page, testInfo, 'repository-page');
    });
  });

  test('UI-04 search with random input shows the empty-results state', { tag: '@negative' }, async ({ page, homePage, searchResultsPage }, testInfo) => {
    const query = DataUtil.noMatchSearchText(uiData.negative.noMatchSearchPrefix);

    await homePage.open();
    await homePage.search(query);

    expect(await searchResultsPage.hasNoResults(), 'Empty-results state should be shown').toBe(true);
    expect(await searchResultsPage.getDisplayedResultCount()).toBe(0);
    await ScreenshotUtil.capture(page, testInfo, 'empty-results');
  });
});
