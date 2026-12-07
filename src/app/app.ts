import { Component, computed, inject, signal } from '@angular/core';
import { ConfirmDialog } from './confirm-dialog/confirm-dialog';
import { NoteDraft } from './notes/note.model';
import { NoteEditor } from './notes/note-editor/note-editor';
import { NotesList } from './notes/notes-list/notes-list';
import { NotesService } from './notes/notes.service';

@Component({
  selector: 'app-root',
  imports: [NotesList, NoteEditor, ConfirmDialog],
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
      <div class="reset">
        <button type="button" class="ghost" (click)="confirmingReset.set(true)">
          <svg
            viewBox="0 0 24 24"
            width="15"
            height="15"
            fill="none"
            stroke="currentColor"
            stroke-width="2.25"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M3 12a9 9 0 1 0 3-6.7" />
            <path d="M3 4v5h5" />
          </svg>
          Reset sample notes
        </button>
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
        (pin)="notesService.togglePin($event)"
      />
    </main>
    <div class="toast-region" role="status" aria-live="polite">
      @if (toast(); as message) {
        <div class="toast">
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
          {{ message }}
        </div>
      }
    </div>
    @if (confirmingReset()) {
      <app-confirm-dialog
        heading="Reset sample notes?"
        detail="This replaces all of your notes with the eight starter notes."
        confirmLabel="Reset"
        (confirmed)="resetNotes()"
        (cancelled)="confirmingReset.set(false)"
      />
    }
    <footer class="disclaimer">
      Fictional names only. No affiliation with or endorsement by any real company.
    </footer>
  `,
  styles: `
    :host {
      display: block;
      max-width: 1240px;
      margin: 0 auto;
      padding: 1.5rem 2rem 1.5rem;
    }
    header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.85rem;
      margin-bottom: 1.25rem;
    }
    .reset {
      margin-left: auto;
    }
    .reset button {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      padding: 0.4rem 0.8rem;
      border-radius: 9px;
      font-size: 0.85rem;
      font-weight: 600;
      cursor: pointer;
      transition:
        background-color 0.15s ease,
        border-color 0.15s ease,
        color 0.15s ease;
    }
    .reset .ghost {
      border: 1px solid transparent;
      background: none;
      color: var(--muted);
    }
    .reset .ghost:hover {
      border-color: var(--border);
      background: rgb(255 255 255 / 70%);
      color: var(--text);
    }
    .reset button:focus-visible {
      outline: none;
      box-shadow: 0 0 0 3px var(--accent-ring);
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
      height: max(540px, calc(100vh - 175px));
      background: var(--surface);
      border: 1px solid rgb(255 255 255 / 70%);
      border-radius: 18px;
      box-shadow: var(--shadow);
      overflow: hidden;
    }
    app-notes-list {
      display: block;
      overflow-y: auto;
      background: linear-gradient(180deg, #f7faff, #f3f6fc);
      border-right: 1px solid var(--border);
    }
    app-note-editor {
      display: block;
      overflow-y: auto;
    }
    .toast-region {
      position: fixed;
      right: 1.5rem;
      bottom: 1.5rem;
      z-index: 10;
    }
    .toast {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.7rem 1.1rem;
      border-radius: 12px;
      background: #0f1f45;
      color: #fff;
      font-weight: 600;
      box-shadow: 0 12px 28px rgb(15 31 69 / 30%);
      animation: toast-in 0.25s ease-out;
    }
    .toast svg {
      color: #4ade80;
    }
    @keyframes toast-in {
      from {
        opacity: 0;
        transform: translateY(8px);
      }
      to {
        opacity: 1;
        transform: none;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .toast {
        animation: none;
      }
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
        height: auto;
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
  protected readonly toast = signal<string | null>(null);
  protected readonly confirmingReset = signal(false);
  private toastTimer: ReturnType<typeof setTimeout> | undefined;
  protected readonly selectedNote = computed(() => {
    const id = this.selectedId();
    return id ? (this.notesService.getById(id) ?? null) : null;
  });

  protected createNote(): void {
    const note = this.notesService.create({ title: '', body: '', tags: [] });
    this.selectedId.set(note.id);
  }

  protected saveNote(draft: NoteDraft): void {
    const id = this.selectedId();
    if (id) {
      this.notesService.update(id, draft);
      this.showToast('Note saved');
    }
  }

  protected removeNote(id: string): void {
    this.notesService.remove(id);
    this.selectedId.set(null);
    this.showToast('Note deleted');
  }

  protected resetNotes(): void {
    this.notesService.resetToSamples();
    this.selectedId.set(null);
    this.confirmingReset.set(false);
    this.showToast('Sample notes restored');
  }

  private showToast(message: string): void {
    clearTimeout(this.toastTimer);
    this.toast.set(message);
    this.toastTimer = setTimeout(() => this.toast.set(null), 2500);
  }
}
