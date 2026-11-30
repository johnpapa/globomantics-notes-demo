import { TestBed } from '@angular/core/testing';
import { NotesService, STORAGE_KEY } from './notes.service';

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
    const note = service.create({ title: 'New idea', body: 'Details' });

    expect(service.getById(note.id)?.title).toBe('New idea');
    expect(localStorage.getItem(STORAGE_KEY)).toContain('New idea');
  });

  it('starts a new note with a blank title', () => {
    const note = service.create({ title: '   ', body: '' });

    expect(note.title).toBe('');
  });

  it('uses "Untitled" when an existing note is saved with a blank title', () => {
    const note = service.create({ title: 'Draft', body: 'v1' });

    expect(service.update(note.id, { title: '   ', body: 'v1' })?.title).toBe('Untitled');
  });

  it('updates an existing note', () => {
    const note = service.create({ title: 'Draft', body: 'v1' });

    service.update(note.id, { title: 'Final', body: 'v2' });

    expect(service.getById(note.id)).toEqual(
      expect.objectContaining({ title: 'Final', body: 'v2' }),
    );
  });

  it('returns undefined when updating a missing note', () => {
    expect(service.update('missing', { title: 'x', body: 'y' })).toBeUndefined();
  });

  it('pins and unpins a note without changing when it was edited', () => {
    const note = service.create({ title: 'Pin me', body: 'Body' });

    service.togglePin(note.id);
    expect(service.getById(note.id)?.pinned).toBe(true);
    expect(service.getById(note.id)?.updatedAt).toBe(note.updatedAt);

    service.togglePin(note.id);
    expect(service.getById(note.id)?.pinned).toBe(false);
  });

  it('resets to the starter notes', () => {
    service.create({ title: 'Extra', body: 'Body' });
    service.remove(service.notes()[1].id);

    service.resetToSamples();

    expect(service.notes().length).toBe(8);
    expect(service.notes().some((note) => note.title === 'Extra')).toBe(false);
  });

  it('removes a note', () => {
    const note = service.create({ title: 'Temp', body: '' });

    service.remove(note.id);

    expect(service.getById(note.id)).toBeUndefined();
  });

  it('lists the most recently updated note first', () => {
    const note = service.create({ title: 'Newest', body: '' });

    expect(service.notes()[0].id).toBe(note.id);
  });
});
