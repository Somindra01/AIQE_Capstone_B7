import { test as base } from '@playwright/test';
import { GitHubHomePage } from '../pages/GitHubHomePage';
import { SearchResultsPage } from '../pages/SearchResultsPage';
import { RepositoryPage } from '../pages/RepositoryPage';
import { ProfilePage } from '../pages/ProfilePage';
import { AuthenticatedHomePage } from '../pages/AuthenticatedHomePage';

type UiFixtures = {
  homePage: GitHubHomePage;
  searchResultsPage: SearchResultsPage;
  repositoryPage: RepositoryPage;
  profilePage: ProfilePage;
  authenticatedHomePage: AuthenticatedHomePage;
};

/** Page objects are created per test from that test's own isolated `page`. */
export const test = base.extend<UiFixtures>({
  homePage: async ({ page }, use) => use(new GitHubHomePage(page)),
  searchResultsPage: async ({ page }, use) => use(new SearchResultsPage(page)),
  repositoryPage: async ({ page }, use) => use(new RepositoryPage(page)),
  profilePage: async ({ page }, use) => use(new ProfilePage(page)),
  authenticatedHomePage: async ({ page }, use) => use(new AuthenticatedHomePage(page)),
});
