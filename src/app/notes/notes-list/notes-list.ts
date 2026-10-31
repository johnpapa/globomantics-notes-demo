import { Component, computed, input, output, signal } from '@angular/core';
import { Note } from '../note.model';

@Component({
  selector: 'app-notes-list',
  template: `
    <div class="list-header">
      <h2>Notes</h2>
      <button type="button" (click)="create.emit()">New note</button>
    </div>
    @if (allTags().length > 0) {
      <div class="tag-filter" aria-label="Filter by tag">
        @for (tag of allTags(); track tag) {
          <button
            type="button"
            class="tag"
            [class.active]="selectedTags().includes(tag)"
            [attr.aria-pressed]="selectedTags().includes(tag)"
            (click)="toggleTag(tag)"
          >
            {{ tag }}
          </button>
        }
        @if (selectedTags().length > 0) {
          <button type="button" class="clear" (click)="selectedTags.set([])">Clear</button>
        }
      </div>
    }
    @if (filteredNotes().length === 0) {
      <p class="empty">
        {{ notes().length === 0 ? 'No notes yet.' : 'No notes match these tags.' }}
      </p>
    } @else {
      <ul>
        @for (note of filteredNotes(); track note.id) {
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
              @if (note.tags.length > 0) {
                <span class="note-tags">{{ note.tags.join(', ') }}</span>
              }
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
    .tag-filter {
      display: flex;
      flex-wrap: wrap;
      gap: 0.25rem;
      margin-bottom: 0.75rem;
    }
    .tag {
      border: 1px solid #99a;
      border-radius: 999px;
      background: none;
      padding: 0.1rem 0.6rem;
      cursor: pointer;
    }
    .tag.active {
      background: #2f5bd3;
      border-color: #2f5bd3;
      color: #fff;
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
    .note-tags {
      display: block;
      color: #2f5bd3;
      font-size: 0.8rem;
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

  protected readonly selectedTags = signal<string[]>([]);
  protected readonly allTags = computed(() =>
    [...new Set(this.notes().flatMap((note) => note.tags))].sort(),
  );
  protected readonly filteredNotes = computed(() => {
    const tags = this.selectedTags();
    return this.notes().filter((note) => tags.every((tag) => note.tags.includes(tag)));
  });

  protected toggleTag(tag: string): void {
    this.selectedTags.update((tags) =>
      tags.includes(tag) ? tags.filter((t) => t !== tag) : [...tags, tag],
    );
  }
}
