import fs from 'fs';
import { test, expect } from '../../src/fixtures';
import { env } from '../../config/env';
import { AUTH_STATE_FILE } from '../../config/paths';
import apiData from '../../testdata/apiData.json';

const hasAuthState = fs.existsSync(AUTH_STATE_FILE);

// Storage state holds session cookies: load it only when present and never record traces/screenshots of it.
test.use({ storageState: hasAuthState ? AUTH_STATE_FILE : undefined, trace: 'off', screenshot: 'off' });

test.describe('Authenticated navigation', { tag: ['@ui', '@auth'] }, () => {
  test.skip(!hasAuthState, 'No storage state – run "npm run auth:save" once to sign in manually');
  test('UI-06 signed-in user can open the private Capstone repository', async ({ authenticatedHomePage, repositoryPage }) => {
    await authenticatedHomePage.open();
    expect(await authenticatedHomePage.isSignedIn(), 'Storage state should give a signed-in session (re-run auth:save if expired)').toBe(true);

    const response = await repositoryPage.open(env.username, env.testRepository);
    expect(response?.status()).toBe(200);
    expect((await repositoryPage.getOwner()).toLowerCase()).toBe(env.username.toLowerCase());
    expect(await repositoryPage.getRepositoryName()).toBe(env.testRepository);
    expect(await repositoryPage.getVisibility()).toBe('Private');
    expect(await repositoryPage.getDefaultBranch()).toBe(apiData.capstoneRepository.expectedDefaultBranch);
    expect(await repositoryPage.isFileListed('README.md'), 'README.md should be listed').toBe(true);
  });
});
