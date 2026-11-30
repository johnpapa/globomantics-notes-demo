import { Component, computed, inject, signal } from '@angular/core';
import { NoteDraft } from './notes/note.model';
import { NoteEditor } from './notes/note-editor/note-editor';
import { NotesList } from './notes/notes-list/notes-list';
import { NotesService } from './notes/notes.service';

@Component({
  selector: 'app-root',
  imports: [NotesList, NoteEditor],
  template: `
    <header>
      <span class="logo" aria-hidden="true">
        <svg
          viewBox="0 0 24 24"
          width="22"
          height="22"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M6 3h9l4 4v14H6z" />
          <path d="M15 3v4h4" />
          <path d="M9 12h7M9 16h5" />
        </svg>
      </span>
      <div class="brand">
        <h1>Globomantics Notes</h1>
        <span class="tagline">Ideas, plans, and lists for the Globomantics team</span>
      </div>
    </header>
    <main>
      <app-notes-list
        [notes]="notesService.notes()"
        [selectedId]="selectedId()"
        (select)="selectedId.set($event)"
        (create)="createNote()"
      />
      <app-note-editor
        [note]="selectedNote()"
        (save)="saveNote($event)"
        (remove)="removeNote($event)"
      />
    </main>
    <footer class="disclaimer">
      Fictional names only. No affiliation with or endorsement by any real company.
    </footer>
  `,
  styles: `
    :host {
      display: block;
      max-width: 1240px;
      margin: 0 auto;
      padding: 1.75rem 2rem 2rem;
    }
    header {
      display: flex;
      align-items: center;
      gap: 0.85rem;
      margin-bottom: 1.5rem;
    }
    .logo {
      display: grid;
      place-items: center;
      width: 2.75rem;
      height: 2.75rem;
      border-radius: 14px;
      background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 55%, #0ea5e9 100%);
      box-shadow:
        0 6px 16px rgb(37 99 235 / 35%),
        inset 0 1px 0 rgb(255 255 255 / 35%);
      color: #fff;
    }
    .brand {
      display: flex;
      flex-direction: column;
    }
    h1 {
      margin: 0;
      font-size: 1.6rem;
      font-weight: 750;
      letter-spacing: -0.02em;
      line-height: 1.15;
      background: linear-gradient(90deg, #0f1f45, #1d4ed8);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
    }
    .tagline {
      font-size: 0.9rem;
      color: var(--muted);
    }
    main {
      display: grid;
      grid-template-columns: 360px 1fr;
      min-height: 580px;
      background: var(--surface);
      border: 1px solid rgb(255 255 255 / 70%);
      border-radius: 18px;
      box-shadow: var(--shadow);
      overflow: hidden;
    }
    app-notes-list {
      display: block;
      background: linear-gradient(180deg, #f7faff, #f3f6fc);
      border-right: 1px solid var(--border);
    }
    app-note-editor {
      display: block;
    }
    .disclaimer {
      margin-top: 1.5rem;
      text-align: center;
      font-size: 0.85rem;
      color: var(--muted);
    }
    @media (max-width: 640px) {
      :host {
        padding: 1rem;
      }
      main {
        grid-template-columns: 1fr;
        min-height: 0;
      }
      app-notes-list {
        border-right: 0;
        border-bottom: 1px solid var(--border);
      }
    }
  `,
})
export class App {
  protected readonly notesService = inject(NotesService);
  protected readonly selectedId = signal<string | null>(null);
  protected readonly selectedNote = computed(() => {
    const id = this.selectedId();
    return id ? (this.notesService.getById(id) ?? null) : null;
  });

  protected createNote(): void {
    const note = this.notesService.create({ title: 'Untitled', body: '' });
    this.selectedId.set(note.id);
  }

  protected saveNote(draft: NoteDraft): void {
    const id = this.selectedId();
    if (id) {
      this.notesService.update(id, draft);
    }
  }

  protected removeNote(id: string): void {
    this.notesService.remove(id);
    this.selectedId.set(null);
  }
}
