import { Injectable, computed, signal } from '@angular/core';
import { Note, NoteDraft } from './note.model';

export const STORAGE_KEY = 'globomantics-notes';

const SEED_NOTES: Note[] = [
  {
    id: 'seed-1',
    title: 'Welcome to Globomantics Notes',
    body: 'Select a note to edit it, or create a new one.',
    tags: ['getting-started'],
    updatedAt: '2026-01-05T09:00:00.000Z',
  },
  {
    id: 'seed-2',
    title: 'Course outline',
    body: 'Plan mode, permissions, sandboxing, review.',
    tags: ['work', 'course'],
    updatedAt: '2026-01-04T09:00:00.000Z',
  },
  {
    id: 'seed-3',
    title: 'Groceries',
    body: 'Coffee, oat milk, bread.',
    tags: ['personal'],
    updatedAt: '2026-01-03T09:00:00.000Z',
  },
];

@Injectable({ providedIn: 'root' })
export class NotesService {
  private readonly notesSignal = signal<Note[]>(this.load());

  /** All notes, most recently updated first. */
  readonly notes = computed(() =>
    [...this.notesSignal()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
  );

  /** Every tag used by at least one note, sorted alphabetically. */
  readonly allTags = computed(() =>
    [...new Set(this.notesSignal().flatMap((note) => note.tags))].sort(),
  );

  /** Notes that have every one of the given tags. No tags returns all notes. */
  filterByTags(tags: string[]): Note[] {
    return this.notes().filter((note) => tags.every((tag) => note.tags.includes(tag)));
  }

  getById(id: string): Note | undefined {
    return this.notesSignal().find((note) => note.id === id);
  }

  create(draft: NoteDraft): Note {
    const note: Note = {
      id: crypto.randomUUID(),
      title: draft.title.trim() || 'Untitled',
      body: draft.body,
      tags: normalizeTags(draft.tags),
      updatedAt: new Date().toISOString(),
    };
    this.save([...this.notesSignal(), note]);
    return note;
  }

  update(id: string, draft: NoteDraft): Note | undefined {
    const existing = this.getById(id);
    if (!existing) {
      return undefined;
    }
    const updated: Note = {
      ...existing,
      title: draft.title.trim() || 'Untitled',
      body: draft.body,
      tags: normalizeTags(draft.tags),
      updatedAt: new Date().toISOString(),
    };
    this.save(this.notesSignal().map((note) => (note.id === id ? updated : note)));
    return updated;
  }

  remove(id: string): void {
    this.save(this.notesSignal().filter((note) => note.id !== id));
  }

  private load(): Note[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed: unknown = raw ? JSON.parse(raw) : null;
      // Anything that isn't a list of notes (old or hand-edited data) falls back to the seeds.
      const notes = Array.isArray(parsed) ? (parsed as Note[]) : [...SEED_NOTES];
      return notes.map((note) => ({ ...note, tags: note.tags ?? [] }));
    } catch {
      return [...SEED_NOTES];
    }
  }

  private save(notes: Note[]): void {
    this.notesSignal.set(notes);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    } catch {
      // Storage unavailable (private mode, quota). Keep notes in memory only.
    }
  }
}

export function normalizeTags(tags: string[]): string[] {
  return [...new Set(tags.map((tag) => tag.trim().toLowerCase()).filter(Boolean))];
}
