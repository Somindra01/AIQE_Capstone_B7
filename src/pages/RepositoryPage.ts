import type { Locator, Page, Response } from '@playwright/test';
import { BasePage } from './BasePage';

export type RepositoryTab = 'Code' | 'Issues' | 'Pull requests' | 'Actions';

export class RepositoryPage extends BasePage {
  private readonly breadcrumbLinks: Locator;
  private readonly repositoryNav: Locator;
  private readonly filesTable: Locator;
  private readonly readmeTab: Locator;
  private readonly visibilityLabel: Locator;
  private readonly branchButton: Locator;

  constructor(page: Page) {
    super(page);
    this.breadcrumbLinks = page.getByRole('navigation', { name: 'Breadcrumbs' }).getByRole('link');
    this.repositoryNav = page.getByRole('navigation', { name: 'Repository', exact: true });
    this.filesTable = page.getByRole('table', { name: 'Folders and files' });
    this.readmeTab = page.getByRole('navigation', { name: 'Repository files' }).getByRole('link', { name: 'README' });
    this.visibilityLabel = page.getByRole('main').getByText(/^(Public|Private)( template)?$/).first();
    this.branchButton = page.getByRole('main').getByRole('button', { name: /branch/i }).first();
  }

  async open(owner: string, repo: string): Promise<Response | null> {
    return this.navigateTo(`/${owner}/${repo}`);
  }

  async getOwner(): Promise<string> {
    return (await this.breadcrumbLinks.first().innerText()).trim();
  }

  async getRepositoryName(): Promise<string> {
    return (await this.breadcrumbLinks.nth(1).innerText()).trim();
  }

  /** Returns "Public" or "Private" as shown next to the repository name. */
  async getVisibility(): Promise<string> {
    return (await this.visibilityLabel.innerText()).trim();
  }

  async getDefaultBranch(): Promise<string> {
    return (await this.branchButton.innerText()).trim();
  }

  async isTabVisible(tab: RepositoryTab, timeout?: number): Promise<boolean> {
    return this.isVisible(this.repositoryNav.getByRole('link', { name: new RegExp(`^${tab}\\b`) }), timeout);
  }

  async isFileListed(fileName: string): Promise<boolean> {
    return this.isVisible(this.filesTable.getByRole('link', { name: new RegExp(`^${escapeRegExp(fileName)}\\b`) }).first());
  }

  async isReadmeVisible(): Promise<boolean> {
    return this.isVisible(this.readmeTab);
  }

  private async isVisible(locator: Locator, timeout = 10_000): Promise<boolean> {
    try {
      await locator.waitFor({ state: 'visible', timeout });
      return true;
    } catch {
      return false;
    }
  }
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
