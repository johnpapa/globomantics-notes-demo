import { Component, input, output } from '@angular/core';
import { Note } from '../note.model';

@Component({
  selector: 'app-notes-list',
  template: `
    <div class="list-header">
      <h2>Notes</h2>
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
    .list-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    ul {
      list-style: none;
      margin: 0;
      padding: 0;
    }
    .note {
      display: block;
      width: 100%;
      text-align: left;
      padding: 0.5rem;
      border: 0;
      background: none;
      cursor: pointer;
    }
    .note.selected {
      background: #e8eefc;
    }
    .title {
      display: block;
      font-weight: 600;
    }
    .preview {
      display: block;
      color: #555;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .empty {
      color: #555;
    }
  `,
})
export class NotesList {
  readonly notes = input.required<Note[]>();
  readonly selectedId = input<string | null>(null);
  readonly select = output<string>();
  readonly create = output<void>();
}
