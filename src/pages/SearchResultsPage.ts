import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class SearchResultsPage extends BasePage {
  private readonly resultsList: Locator;
  private readonly resultTitles: Locator;
  private readonly zeroResultsHeading: Locator;
  private readonly noMatchHeading: Locator;

  constructor(page: Page) {
    super(page);
    this.resultsList = page.getByTestId('results-list');
    this.resultTitles = this.resultsList.getByRole('heading', { level: 3 });
    this.zeroResultsHeading = page.getByRole('heading', { name: /^0 results$/i });
    this.noMatchHeading = page.getByRole('heading', { name: /did not match any repositories/i });
  }

  /** Waits for results and returns the "owner/name" titles that are displayed. */
  async getRepositoryResultNames(): Promise<string[]> {
    await this.resultTitles.first().waitFor();
    return (await this.resultTitles.allInnerTexts()).map((t) => t.trim());
  }

  async openRepository(fullName: string): Promise<void> {
    await this.resultsList.getByRole('link', { name: fullName, exact: true }).click();
    await this.page.waitForURL(new RegExp(`/${fullName}/?$`, 'i'));
  }

  /** True when GitHub shows the empty-results state. */
  async hasNoResults(): Promise<boolean> {
    try {
      await this.zeroResultsHeading.or(this.noMatchHeading).first().waitFor({ timeout: 10_000 });
      return true;
    } catch {
      return false;
    }
  }

  async getDisplayedResultCount(): Promise<number> {
    return this.resultTitles.count();
  }
}
