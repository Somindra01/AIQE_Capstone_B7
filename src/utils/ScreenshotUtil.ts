import path from 'path';
import type { Page, TestInfo } from '@playwright/test';
import { DataUtil } from './DataUtil';

/**
 * Consistent screenshot naming, storage and report attachment.
 * Screenshots are written to /screenshots (git-ignored) and attached to the HTML report.
 */
export class ScreenshotUtil {
  static readonly SCREENSHOT_DIR = path.resolve(__dirname, '..', '..', 'screenshots');

  /** e.g. ui-01-public-repository-search__repository-page__20261217T183045123.png */
  static buildFileName(testTitle: string, step: string): string {
    return `${DataUtil.sanitize(testTitle)}__${DataUtil.sanitize(step)}__${DataUtil.timestamp()}.png`;
  }

  static buildPath(fileName: string): string {
    return path.join(ScreenshotUtil.SCREENSHOT_DIR, fileName);
  }

  /** Captures a full-page screenshot and attaches it to the Playwright HTML report. */
  static async capture(page: Page, testInfo: TestInfo, step: string): Promise<string> {
    const filePath = ScreenshotUtil.buildPath(ScreenshotUtil.buildFileName(testInfo.title, step));
    await page.screenshot({ path: filePath, fullPage: true });
    await testInfo.attach(step, { path: filePath, contentType: 'image/png' });
    return filePath;
  }
}
