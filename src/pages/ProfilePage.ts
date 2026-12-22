import type { Locator, Page, Response } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProfilePage extends BasePage {
  private readonly profileNav: Locator;
  private readonly repositoriesTab: Locator;
  private readonly followersLink: Locator;
  private readonly nameHeading: Locator;

  constructor(page: Page) {
    super(page);
    this.profileNav = page.getByRole('navigation', { name: 'User profile' });
    this.repositoriesTab = this.profileNav.getByRole('link', { name: /^Repositories/ });
    this.followersLink = page.getByRole('link', { name: /followers/i }).first();
    this.nameHeading = page.getByRole('main').getByRole('heading', { level: 1 }).first();
  }

  async open(username: string): Promise<Response | null> {
    return this.navigateTo(`/${username}`);
  }

  /** Heading text contains the display name and the username on separate lines. */
  async getNameAndUsername(): Promise<string[]> {
    return (await this.nameHeading.innerText()).split('\n').map((s) => s.trim()).filter(Boolean);
  }

  /** Repository count shown on the "Repositories" tab badge. */
  async getRepositoryCount(): Promise<number> {
    const text = await this.repositoriesTab.innerText();
    const match = text.replace(/,/g, '').match(/\d+/);
    if (!match) throw new Error(`No repository count found in tab text "${text}"`);
    return Number(match[0]);
  }

  async isFollowersSectionVisible(): Promise<boolean> {
    try {
      await this.followersLink.waitFor({ state: 'visible', timeout: 10_000 });
      return true;
    } catch {
      return false;
    }
  }
}
