import { Injectable, computed, signal } from '@angular/core';
import { Note, NoteDraft } from './note.model';

export const STORAGE_KEY = 'globomantics-notes';

const SEED_NOTES: Note[] = [
  {
    id: 'seed-1',
    title: 'Welcome to Globomantics Notes',
    body: 'Select a note to edit it, or create a new one.',
    tags: ['getting-started'],
    updatedAt: '2026-01-12T09:00:00.000Z',
    pinned: true,
  },
  {
    id: 'seed-2',
    title: 'Sprint 14 plan',
    body: 'Ship the offline sync beta, fix the login timeout bug, and finish the accessibility audit.',
    tags: ['work'],
    updatedAt: '2026-01-11T09:00:00.000Z',
  },
  {
    id: 'seed-3',
    title: 'Release checklist',
    body: 'Run the full test suite, update the changelog, tag the release, and post the announcement.',
    tags: ['work'],
    updatedAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'seed-4',
    title: 'Design review notes',
    body: 'The team liked the two-pane layout. Follow-ups: bigger touch targets on mobile and a friendlier empty state.',
    tags: ['work', 'design'],
    updatedAt: '2026-01-09T09:00:00.000Z',
  },
  {
    id: 'seed-5',
    title: 'Course outline',
    body: 'Plan mode, permissions, sandboxing, review.',
    tags: ['work', 'course'],
    updatedAt: '2026-01-08T09:00:00.000Z',
  },
  {
    id: 'seed-6',
    title: 'Customer feedback roundup',
    body: 'Top requests this month: keyboard shortcuts, PDF export, and reminders.',
    tags: ['work'],
    updatedAt: '2026-01-07T09:00:00.000Z',
  },
  {
    id: 'seed-7',
    title: 'Team offsite ideas',
    body: 'Lakeside cabin, escape room, or a cooking class. Vote by Friday.',
    tags: ['personal'],
    updatedAt: '2026-01-06T09:00:00.000Z',
  },
  {
    id: 'seed-8',
    title: 'Groceries',
    body: 'Coffee, oat milk, bread.',
    tags: ['personal'],
    updatedAt: '2026-01-05T09:00:00.000Z',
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

  /** Creates a note. A new note may start with a blank title; the editor asks for one. */
  create(draft: NoteDraft): Note {
    const note: Note = {
      id: crypto.randomUUID(),
      title: draft.title.trim(),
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

  /** Pins or unpins a note. Doesn't change when it was last edited. */
  togglePin(id: string): void {
    this.save(
      this.notesSignal().map((note) => (note.id === id ? { ...note, pinned: !note.pinned } : note)),
    );
  }

  /** Throws away every note and restores the starter notes, for a clean demo. */
  resetToSamples(): void {
    this.save([...SEED_NOTES]);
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
