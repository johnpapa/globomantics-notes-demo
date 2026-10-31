import { TestBed } from '@angular/core/testing';
import { CUSTOMER_NOTES } from './testing/note-fixtures';
import { NotesService, STORAGE_KEY, normalizeTags } from './notes.service';

describe('NotesService', () => {
  let service: NotesService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(NotesService);
  });

  it('starts with seed notes when storage is empty', () => {
    expect(service.notes().length).toBe(3);
  });

  it('falls back to seed notes when storage holds something other than a list', () => {
    localStorage.setItem(STORAGE_KEY, '{"not":"a list"}');
    TestBed.resetTestingModule();

    expect(TestBed.inject(NotesService).notes().length).toBe(3);
  });

  it('falls back to seed notes when storage holds invalid JSON', () => {
    localStorage.setItem(STORAGE_KEY, '{oops');
    TestBed.resetTestingModule();

    expect(TestBed.inject(NotesService).notes().length).toBe(3);
  });

  it('creates a note and persists it', () => {
    const note = service.create({ title: 'New idea', body: 'Details', tags: [] });

    expect(service.getById(note.id)?.title).toBe('New idea');
    expect(localStorage.getItem(STORAGE_KEY)).toContain('New idea');
  });

  it('uses "Untitled" for a blank title', () => {
    const note = service.create({ title: '   ', body: '', tags: [] });

    expect(note.title).toBe('Untitled');
  });

  it('updates an existing note', () => {
    const note = service.create({ title: 'Draft', body: 'v1', tags: [] });

    service.update(note.id, { title: 'Final', body: 'v2', tags: [] });

    expect(service.getById(note.id)).toEqual(
      expect.objectContaining({ title: 'Final', body: 'v2', tags: [] }),
    );
  });

  it('returns undefined when updating a missing note', () => {
    expect(service.update('missing', { title: 'x', body: 'y', tags: [] })).toBeUndefined();
  });

  it('removes a note', () => {
    const note = service.create({ title: 'Temp', body: '', tags: [] });

    service.remove(note.id);

    expect(service.getById(note.id)).toBeUndefined();
  });

  it('lists the most recently updated note first', () => {
    const note = service.create({ title: 'Newest', body: '', tags: [] });

    expect(service.notes()[0].id).toBe(note.id);
  });

  it('normalizes tags on save', () => {
    const note = service.create({
      title: 'Tagged',
      body: '',
      tags: [' Work', 'work', '', 'Ideas '],
    });

    expect(note.tags).toEqual(['work', 'ideas']);
  });

  it('lists every tag in use', () => {
    expect(service.allTags()).toEqual(['course', 'getting-started', 'personal', 'work']);
  });

  it('filters notes that have all of the given tags', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(CUSTOMER_NOTES));
    TestBed.resetTestingModule();
    service = TestBed.inject(NotesService);

    const titles = service.filterByTags(['customer', 'sales']).map((note) => note.title);

    expect(titles).toEqual([
      'Hiro Tanabe (Ironleaf Analytics)',
      'Avery Lindqvist (Bluefin Bakery)',
    ]);
  });

  it('returns every note when no tags are given', () => {
    expect(service.filterByTags([]).length).toBe(3);
  });

  it('adds an empty tag list to notes saved before tags existed', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([
        { id: 'old', title: 'Old', body: '', updatedAt: '2026-01-01T00:00:00.000Z' },
      ]),
    );
    TestBed.resetTestingModule();
    service = TestBed.inject(NotesService);

    expect(service.getById('old')?.tags).toEqual([]);
  });

  it('exposes normalizeTags for callers', () => {
    expect(normalizeTags(['A', 'a'])).toEqual(['a']);
  });
});
