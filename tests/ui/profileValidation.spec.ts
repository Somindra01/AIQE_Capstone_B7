import { test, expect } from '../../src/fixtures';
import { ScreenshotUtil } from '../../src/utils/ScreenshotUtil';
import uiData from '../../testdata/uiData.json';

const profile = uiData.publicProfile;

test.describe('Public user profile', { tag: '@ui' }, () => {
  test('UI-02 validate a public user profile', { tag: '@smoke' }, async ({ page, baseURL, profilePage }, testInfo) => {
    const response = await profilePage.open(profile.username);

    expect(response?.status()).toBe(200);
    expect(profilePage.getCurrentURL()).toBe(`${baseURL}/${profile.username}`);
    expect(await profilePage.getPageTitle()).toContain(profile.username);
    expect(await profilePage.getNameAndUsername()).toEqual(expect.arrayContaining([profile.displayName, profile.username]));
    expect(await profilePage.getRepositoryCount()).toBeGreaterThan(0);
    expect(await profilePage.isFollowersSectionVisible(), 'Followers section should be visible').toBe(true);
    await ScreenshotUtil.capture(page, testInfo, 'profile-page');
  });
});
