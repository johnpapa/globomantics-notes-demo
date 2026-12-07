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
    expect(service.notes().length).toBe(8);
  });

  it('falls back to seed notes when storage holds something other than a list', () => {
    localStorage.setItem(STORAGE_KEY, '{"not":"a list"}');
    TestBed.resetTestingModule();

    expect(TestBed.inject(NotesService).notes().length).toBe(8);
  });

  it('falls back to seed notes when storage holds invalid JSON', () => {
    localStorage.setItem(STORAGE_KEY, '{oops');
    TestBed.resetTestingModule();

    expect(TestBed.inject(NotesService).notes().length).toBe(8);
  });

  it('creates a note and persists it', () => {
    const note = service.create({ title: 'New idea', body: 'Details', tags: [] });

    expect(service.getById(note.id)?.title).toBe('New idea');
    expect(localStorage.getItem(STORAGE_KEY)).toContain('New idea');
  });

  it('starts a new note with a blank title', () => {
    const note = service.create({ title: '   ', body: '', tags: [] });

    expect(note.title).toBe('');
  });

  it('uses "Untitled" when an existing note is saved with a blank title', () => {
    const note = service.create({ title: 'Draft', body: 'v1', tags: [] });

    expect(service.update(note.id, { title: '   ', body: 'v1', tags: [] })?.title).toBe('Untitled');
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

  it('pins and unpins a note without changing when it was edited', () => {
    const note = service.create({ title: 'Pin me', body: 'Body', tags: [] });

    service.togglePin(note.id);
    expect(service.getById(note.id)?.pinned).toBe(true);
    expect(service.getById(note.id)?.updatedAt).toBe(note.updatedAt);

    service.togglePin(note.id);
    expect(service.getById(note.id)?.pinned).toBe(false);
  });

  it('resets to the starter notes', () => {
    service.create({ title: 'Extra', body: 'Body', tags: [] });
    service.remove(service.notes()[1].id);

    service.resetToSamples();

    expect(service.notes().length).toBe(8);
    expect(service.notes().some((note) => note.title === 'Extra')).toBe(false);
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
    expect(service.allTags()).toEqual(['course', 'design', 'getting-started', 'personal', 'work']);
  });

  it('filters notes that have all of the given tags', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(CUSTOMER_NOTES));
    TestBed.resetTestingModule();
    service = TestBed.inject(NotesService);

    const titles = service.filterByTags(['customer', 'sales']).map((note) => note.title);

    expect(titles).toEqual([CUSTOMER_NOTES[2].title, CUSTOMER_NOTES[0].title]);
  });

  it('returns every note when no tags are given', () => {
    expect(service.filterByTags([]).length).toBe(8);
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
