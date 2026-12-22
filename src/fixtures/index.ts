import { mergeTests } from '@playwright/test';
import { test as apiTest } from './apiFixtures';
import { test as uiTest } from './uiFixtures';

/**
 * Single entry point for tests: page-object fixtures + API fixtures.
 * Fixtures are lazy – a UI test that never asks for `authRequest` is never skipped for a missing token.
 */
export const test = mergeTests(apiTest, uiTest);
export { expect } from '@playwright/test';
