import { Component, input, output } from '@angular/core';
import { Note } from '../note.model';

@Component({
  selector: 'app-notes-list',
  template: `
    <div class="list-header">
      <h2>
        Notes <span class="count">{{ notes().length }}</span>
      </h2>
      <button type="button" (click)="create.emit()">New note</button>
    </div>
    @if (notes().length === 0) {
      <p class="empty">No notes yet.</p>
    } @else {
      <ul>
        @for (note of notes(); track note.id) {
          <li>
            <button
              type="button"
              class="note"
              [class.selected]="note.id === selectedId()"
              [attr.aria-current]="note.id === selectedId() ? 'true' : null"
              (click)="select.emit(note.id)"
            >
              <span class="title">{{ note.title }}</span>
              <span class="preview">{{ note.body }}</span>
            </button>
          </li>
        }
      </ul>
    }
  `,
  styles: `
    :host {
      padding: 1.25rem 1rem;
    }
    .list-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 0.25rem;
      margin-bottom: 1rem;
    }
    h2 {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin: 0;
      font-size: 1.1rem;
      font-weight: 700;
    }
    .count {
      padding: 0 0.5rem;
      border-radius: 999px;
      background: var(--accent-soft);
      color: var(--accent);
      font-size: 0.8rem;
      font-weight: 600;
      line-height: 1.6;
    }
    .list-header button {
      padding: 0.5rem 1rem;
      border: 0;
      border-radius: 8px;
      background: var(--accent);
      color: #fff;
      font-size: 0.95rem;
      font-weight: 600;
      box-shadow: 0 1px 2px rgb(37 99 235 / 30%);
      cursor: pointer;
    }
    .list-header button:focus-visible,
    .note:focus-visible {
      outline: none;
      box-shadow: 0 0 0 3px var(--accent-ring);
    }
    .list-header button:hover {
      background: var(--accent-hover);
    }
    ul {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }
    .note {
      display: block;
      width: 100%;
      text-align: left;
      padding: 0.75rem 0.9rem;
      border: 0;
      border-left: 3px solid transparent;
      border-radius: 8px;
      background: none;
      color: inherit;
      cursor: pointer;
    }
    .note:hover {
      background: #eef3fb;
    }
    .note.selected {
      background: var(--accent-soft);
      border-left-color: var(--accent);
    }
    .title {
      display: block;
      font-weight: 600;
      font-size: 1rem;
    }
    .preview {
      display: block;
      margin-top: 0.15rem;
      font-size: 0.9rem;
      color: var(--muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .empty {
      padding: 0 0.25rem;
      color: var(--muted);
    }
  `,
})
export class NotesList {
  readonly notes = input.required<Note[]>();
  readonly selectedId = input<string | null>(null);
  readonly select = output<string>();
  readonly create = output<void>();
}
