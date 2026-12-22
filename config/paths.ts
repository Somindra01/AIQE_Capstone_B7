import path from 'path';

/** Playwright storage state produced by `npm run auth:save`. Git-ignored – contains session cookies. */
export const AUTH_STATE_FILE = path.resolve(__dirname, '..', 'playwright', '.auth', 'user.json');
