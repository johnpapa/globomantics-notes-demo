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
      max-width: 960px;
      margin: 0 auto;
      padding: 1rem;
      font-family: system-ui, sans-serif;
    }
    main {
      display: grid;
      grid-template-columns: 280px 1fr;
      gap: 1.5rem;
    }
    .disclaimer {
      margin-top: 2rem;
      font-size: 0.8rem;
      color: #555;
    }
    @media (max-width: 640px) {
      main {
        grid-template-columns: 1fr;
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
    const note = this.notesService.create({ title: 'Untitled', body: '', tags: [] });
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
