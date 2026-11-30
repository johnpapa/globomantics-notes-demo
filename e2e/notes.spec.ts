import { expect, noteTitles, notesList, storedTitles, test } from './fixtures';

const SEED_TITLES = [
  'Welcome to Globomantics Notes',
  'Sprint 14 plan',
  'Release checklist',
  'Design review notes',
  'Course outline',
  'Customer feedback roundup',
  'Team offsite ideas',
  'Groceries',
];

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('shows the app title and the seed notes, newest first', async ({ page }) => {
  await expect(page).toHaveTitle('Globomantics Notes');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Globomantics Notes');
  await expect(noteTitles(page)).toHaveText(SEED_TITLES);
  await expect(page.getByText('Select a note or create a new one.')).toBeVisible();
});

test('selecting a note opens it in the editor', async ({ page }) => {
  await notesList(page).filter({ hasText: 'Course outline' }).click();

  await expect(page.getByLabel('Title')).toHaveValue('Course outline');
  await expect(page.getByLabel('Body')).toHaveValue('Plan mode, permissions, sandboxing, review.');
  await expect(notesList(page).filter({ hasText: 'Course outline' })).toHaveAttribute(
    'aria-current',
    'true',
  );
});

test('creates a note and opens it in the editor', async ({ page }) => {
  await page.getByRole('button', { name: 'New note' }).click();

  await expect(page.getByLabel('Title')).toHaveValue('Untitled');
  await expect(page.getByLabel('Body')).toHaveValue('');
  await expect(noteTitles(page).first()).toHaveText('Untitled');
  await expect(noteTitles(page)).toHaveCount(SEED_TITLES.length + 1);
});

test('saves edits, moves the note to the top, and keeps them after a reload', async ({ page }) => {
  await notesList(page).filter({ hasText: 'Groceries' }).click();
  await page.getByLabel('Title').fill('Shopping list');
  await page.getByLabel('Body').fill('Coffee, oat milk, bread, apples.');
  await page.getByRole('button', { name: 'Save' }).click();

  await expect(noteTitles(page)).toHaveText(['Shopping list', ...SEED_TITLES.slice(0, -1)]);
  await expect(page.getByRole('status')).toHaveText('Note saved');
  expect(await storedTitles(page)).toContain('Shopping list');

  await page.reload();
  await expect(noteTitles(page).first()).toHaveText('Shopping list');
  await notesList(page).first().click();
  await expect(page.getByLabel('Body')).toHaveValue('Coffee, oat milk, bread, apples.');
});

test('requires a title and a body before saving', async ({ page }) => {
  const save = page.getByRole('button', { name: 'Save' });
  await notesList(page).first().click();
  await expect(save).toBeEnabled();

  await page.getByLabel('Title').fill('   ');
  await expect(page.getByText('Title is required.')).toBeVisible();
  await expect(save).toBeDisabled();

  await page.getByLabel('Title').fill('Kept title');
  await page.getByLabel('Body').fill('');
  await expect(page.getByText('Body is required.')).toBeVisible();
  await expect(save).toBeDisabled();

  await page.getByLabel('Body').fill('Back again.');
  await expect(page.getByText(/is required/)).toHaveCount(0);
  await expect(save).toBeEnabled();
});

test('a new note cannot be saved until it has a body', async ({ page }) => {
  await page.getByRole('button', { name: 'New note' }).click();

  await expect(page.getByText('Body is required.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Save' })).toBeDisabled();
});

test('switching notes discards unsaved edits', async ({ page }) => {
  await notesList(page).filter({ hasText: 'Groceries' }).click();
  await page.getByLabel('Title').fill('Not saved');
  await notesList(page).filter({ hasText: 'Course outline' }).click();
  await notesList(page).filter({ hasText: 'Groceries' }).click();

  await expect(page.getByLabel('Title')).toHaveValue('Groceries');
});

test('deletes a note and keeps it deleted after a reload', async ({ page }) => {
  await notesList(page).filter({ hasText: 'Groceries' }).click();
  await page.getByRole('button', { name: 'Delete' }).click();

  await expect(noteTitles(page)).toHaveText(SEED_TITLES.slice(0, -1));
  await expect(page.getByText('Select a note or create a new one.')).toBeVisible();

  await page.reload();
  await expect(noteTitles(page)).toHaveText(SEED_TITLES.slice(0, -1));
});

test('shows an empty message after every note is deleted', async ({ page }) => {
  for (let i = 0; i < SEED_TITLES.length; i++) {
    await notesList(page).first().click();
    await page.getByRole('button', { name: 'Delete' }).click();
  }

  await expect(page.getByText('No notes yet.')).toBeVisible();
  expect(await storedTitles(page)).toEqual([]);
});

test('recovers from bad saved data by showing the seed notes', async ({ page }) => {
  await page.evaluate(() => localStorage.setItem('globomantics-notes', 'null'));
  await page.reload();

  await expect(noteTitles(page)).toHaveText(SEED_TITLES);
});
