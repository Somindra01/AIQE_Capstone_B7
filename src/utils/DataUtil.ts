/**
 * Generates safe, unique, non-secret test data.
 */
export class DataUtil {
  /** Prefix that identifies repositories created by this framework (used as a cleanup guard). */
  static readonly TEST_REPO_PREFIX = 'aiqe-capstone-';

  /** Compact timestamp, e.g. 20261217T183045123 */
  static timestamp(date: Date = new Date()): string {
    return date.toISOString().replace(/[-:.Z]/g, '');
  }

  /** Short random lowercase alphanumeric string. */
  static randomSuffix(length = 6): string {
    return Math.random().toString(36).slice(2, 2 + length).padEnd(length, '0');
  }

  /** Unique repository name, e.g. aiqe-capstone-20261217T183045123-k3j9x1 */
  static uniqueRepositoryName(): string {
    return `${DataUtil.TEST_REPO_PREFIX}${DataUtil.timestamp()}-${DataUtil.randomSuffix()}`;
  }

  /** Search text that should never match a real repository. */
  static noMatchSearchText(prefix: string): string {
    return `${prefix}-${DataUtil.randomSuffix(10)}`;
  }

  /** Turns a test title into a safe file-name fragment. */
  static sanitize(text: string): string {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 80);
  }
}
