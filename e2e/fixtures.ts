import { expect, test as base, type Page } from '@playwright/test';

export const STORAGE_KEY = 'globomantics-notes';

/**
 * Every test starts on the home page with the seed notes and fails if the app
 * logs a console error or throws, so a broken demo is caught before recording.
 */
export const test = base.extend<{ errors: string[] }>({
  errors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on('console', (message) => {
        if (message.type() === 'error') {
          errors.push(message.text());
        }
      });
      page.on('pageerror', (error) => errors.push(error.message));
      await use(errors);
      expect(errors, 'console errors').toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

export function notesList(page: Page) {
  return page.getByRole('list').getByRole('button');
}

export function noteTitles(page: Page) {
  return page.getByRole('list').locator('.title');
}

export function storedTitles(page: Page): Promise<string[]> {
  return page.evaluate((key) => {
    const notes = JSON.parse(localStorage.getItem(key) ?? '[]') as { title: string }[];
    return notes.map((note) => note.title);
  }, STORAGE_KEY);
}
