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
      <span class="logo" aria-hidden="true">G</span>
      <h1>Globomantics Notes</h1>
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
      max-width: 1200px;
      margin: 0 auto;
      padding: 1.5rem 2rem 2rem;
    }
    header {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 1.25rem;
    }
    .logo {
      display: grid;
      place-items: center;
      width: 2.25rem;
      height: 2.25rem;
      border-radius: 10px;
      background: linear-gradient(135deg, var(--accent), var(--accent-2));
      box-shadow: 0 2px 6px rgb(37 99 235 / 35%);
      color: #fff;
      font-weight: 700;
      font-size: 1.15rem;
    }
    h1 {
      margin: 0;
      font-size: 1.5rem;
      font-weight: 700;
      letter-spacing: -0.01em;
    }
    main {
      display: grid;
      grid-template-columns: 340px 1fr;
      min-height: 560px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-top: 3px solid var(--accent);
      border-radius: var(--radius);
      box-shadow: var(--shadow);
      overflow: hidden;
    }
    app-notes-list {
      display: block;
      background: var(--surface-muted);
      border-right: 1px solid var(--border);
    }
    app-note-editor {
      display: block;
    }
    .disclaimer {
      margin-top: 1.25rem;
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
