import type { Page, Response } from '@playwright/test';

/**
 * Common, feature-agnostic page behaviour shared by all page objects.
 * Feature-specific actions (search, profile checks, ...) belong in the specific page classes.
 */
export abstract class BasePage {
  protected constructor(protected readonly page: Page) {}

  /** Navigates to a path relative to the configured baseURL (or an absolute URL). */
  async navigateTo(pathOrUrl: string): Promise<Response | null> {
    return this.page.goto(pathOrUrl, { waitUntil: 'domcontentloaded' });
  }

  async getPageTitle(): Promise<string> {
    return this.page.title();
  }

  getCurrentURL(): string {
    return this.page.url();
  }

  async takeScreenshot(filePath: string): Promise<void> {
    await this.page.screenshot({ path: filePath, fullPage: true });
  }
}
