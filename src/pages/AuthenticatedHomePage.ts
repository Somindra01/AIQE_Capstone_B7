import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** Signed-in GitHub dashboard. Requires a storage state created by `npm run auth:save`. */
export class AuthenticatedHomePage extends BasePage {
  private readonly userMenuButton: Locator;
  private readonly signInLink: Locator;

  constructor(page: Page) {
    super(page);
    this.userMenuButton = page.getByRole('button', { name: /open user navigation menu/i });
    this.signInLink = page.getByRole('link', { name: /^sign in$/i });
  }

  async open(): Promise<void> {
    await this.navigateTo('/');
  }

  /** True when the signed-in user menu (avatar) is shown and no "Sign in" link is present. */
  async isSignedIn(): Promise<boolean> {
    try {
      await this.userMenuButton.waitFor({ state: 'visible', timeout: 10_000 });
      return (await this.signInLink.count()) === 0;
    } catch {
      return false;
    }
  }
}
