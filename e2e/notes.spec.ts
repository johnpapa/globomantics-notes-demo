import { expect, noteTitles, notesList, storedTitles, test } from './fixtures';

// The welcome note is pinned, so it stays first.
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

  await expect(page.getByLabel('Title')).toHaveValue('');
  await expect(page.getByLabel('Title')).toBeFocused();
  await expect(page.getByLabel('Body')).toHaveValue('');
  await expect(noteTitles(page).nth(1)).toHaveText('Untitled');
  await expect(noteTitles(page)).toHaveCount(SEED_TITLES.length + 1);
});

test('saves edits, moves the note to the top, and keeps them after a reload', async ({ page }) => {
  await notesList(page).filter({ hasText: 'Groceries' }).click();
  await page.getByLabel('Title').fill('Shopping list');
  await page.getByLabel('Body').fill('Coffee, oat milk, bread, apples.');
  await page.getByRole('button', { name: 'Save' }).click();

  await expect(noteTitles(page)).toHaveText([
    SEED_TITLES[0],
    'Shopping list',
    ...SEED_TITLES.slice(1, -1),
  ]);
  await expect(page.getByRole('status')).toHaveText('Note saved');
  expect(await storedTitles(page)).toContain('Shopping list');

  await page.reload();
  await expect(noteTitles(page).nth(1)).toHaveText('Shopping list');
  await notesList(page).nth(1).click();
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

test('a new note opens without errors and saves once it has a title and body', async ({ page }) => {
  const save = page.getByRole('button', { name: 'Save' });
  await page.getByRole('button', { name: 'New note' }).click();

  await expect(page.getByText(/is required/)).toHaveCount(0);
  await expect(save).toBeDisabled();

  await page.getByLabel('Title').press('Tab');
  await expect(page.getByText('Title is required.')).toBeVisible();

  await page.getByLabel('Title').fill('Standup notes');
  await page.getByLabel('Body').fill('Demo went well.');
  await save.click();

  await expect(noteTitles(page).nth(1)).toHaveText('Standup notes');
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
  await page.getByRole('button', { name: 'Delete note' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();

  await expect(noteTitles(page)).toHaveText(SEED_TITLES.slice(0, -1));
  await expect(page.getByText('Select a note or create a new one.')).toBeVisible();

  await page.reload();
  await expect(noteTitles(page)).toHaveText(SEED_TITLES.slice(0, -1));
});

test('shows an empty message after every note is deleted', async ({ page }) => {
  for (let i = 0; i < SEED_TITLES.length; i++) {
    await notesList(page).first().click();
    await page.getByRole('button', { name: 'Delete note' }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();
  }

  await expect(page.getByText('No notes yet.')).toBeVisible();
  expect(await storedTitles(page)).toEqual([]);
});

test('recovers from bad saved data by showing the seed notes', async ({ page }) => {
  await page.evaluate(() => localStorage.setItem('globomantics-notes', 'null'));
  await page.reload();

  await expect(noteTitles(page)).toHaveText(SEED_TITLES);
});

test('asks before deleting, and Cancel keeps the note', async ({ page }) => {
  await notesList(page).filter({ hasText: 'Groceries' }).click();
  await page.getByRole('button', { name: 'Delete note' }).click();
  await expect(page.getByRole('dialog', { name: 'Delete this note?' })).toBeVisible();
  await page.getByRole('dialog').getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);

  await expect(noteTitles(page)).toHaveText(SEED_TITLES);
  await expect(page.getByLabel('Title')).toHaveValue('Groceries');
});

test('Escape closes the delete dialog without deleting', async ({ page }) => {
  await notesList(page).filter({ hasText: 'Groceries' }).click();
  await page.getByRole('button', { name: 'Delete note' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');

  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(noteTitles(page)).toHaveText(SEED_TITLES);
});

test('pinning a note keeps it at the top, even after a reload', async ({ page }) => {
  await notesList(page).filter({ hasText: 'Groceries' }).click();
  await page.getByRole('button', { name: 'Pin', exact: true }).click();

  await expect(page.getByRole('button', { name: 'Pinned', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(noteTitles(page).nth(1)).toHaveText('Groceries');

  await page.reload();
  await expect(noteTitles(page).nth(1)).toHaveText('Groceries');
});

test('shows a word count for the open note', async ({ page }) => {
  await notesList(page).filter({ hasText: 'Groceries' }).click();
  await expect(page.getByText('4 words')).toBeVisible();

  await page.getByLabel('Body').fill('Just two');
  await expect(page.getByText('2 words')).toBeVisible();
});

test('resets to the sample notes after a confirm', async ({ page }) => {
  await page.getByRole('button', { name: 'New note' }).click();
  await notesList(page).filter({ hasText: 'Groceries' }).click();
  await page.getByRole('button', { name: 'Delete note' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Delete' }).click();

  await page.getByRole('button', { name: 'Reset sample notes' }).click();
  await expect(page.getByRole('dialog', { name: 'Reset sample notes?' })).toBeVisible();
  await page.getByRole('dialog').getByRole('button', { name: 'Reset' }).click();

  await expect(noteTitles(page)).toHaveText(SEED_TITLES);
  await expect(page.getByRole('status')).toHaveText('Sample notes restored');
  await page.reload();
  await expect(noteTitles(page)).toHaveText(SEED_TITLES);
});
