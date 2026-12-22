import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '..', '.env'), quiet: true });

function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(
      `Missing mandatory environment variable "${name}". ` +
        `Copy .env.example to .env (locally) or add it as a GitHub Actions secret (CI).`,
    );
  }
  return value;
}

function optional(name: string): string | undefined {
  return process.env[name]?.trim() || undefined;
}

/**
 * Central, validated configuration. Values are read lazily so that UI tests on
 * public pages can run even when the API token is not configured.
 * The token is never logged or included in error messages.
 */
export const env = {
  get uiBaseUrl(): string {
    return required('GITHUB_UI_BASE_URL');
  },
  get apiBaseUrl(): string {
    return required('GITHUB_API_BASE_URL');
  },
  get username(): string {
    return required('GITHUB_USERNAME');
  },
  get token(): string {
    return required('GITHUB_TOKEN');
  },
  get testRepository(): string {
    return required('GITHUB_TEST_REPOSITORY');
  },
  get allowRepoCreation(): boolean {
    return optional('ALLOW_REPO_CREATION')?.toLowerCase() === 'true';
  },
  hasToken(): boolean {
    return Boolean(process.env.GITHUB_TOKEN?.trim());
  },
};
