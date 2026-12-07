import { Component, DestroyRef, computed, inject, input, output, signal } from '@angular/core';
import { Note } from '../note.model';
import { relativeTime } from '../relative-time';

@Component({
  selector: 'app-notes-list',
  template: `
    <div class="list-header">
      <h2>
        Notes <span class="count">{{ notes().length }}</span>
      </h2>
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
              <span class="avatar" aria-hidden="true">{{
                (note.title || 'Untitled').charAt(0)
              }}</span>
              <span class="title" [class.untitled]="!note.title">{{
                note.title || 'Untitled'
              }}</span>
              <span class="preview">{{ note.body }}</span>
              <span class="when" [title]="'Edited ' + timeAgo(note.updatedAt)">
                @if (note.pinned) {
                  <span class="pinned">
                    <svg
                      viewBox="0 0 24 24"
                      width="12"
                      height="12"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M16 3l5 5-3 1-4 4 1 5-2 2-4-4-5 5-1-1 5-5-4-4 2-2 5 1 4-4z" />
                    </svg>
                    <span class="visually-hidden">Pinned,</span>
                  </span>
                }
                <span class="visually-hidden">Edited</span>
                {{ timeAgo(note.updatedAt) }}
              </span>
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
    :host {
      padding: 1.4rem 1rem;
    }
    .list-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 0.35rem;
      margin-bottom: 1.1rem;
    }
    h2 {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin: 0;
      font-size: 1.15rem;
      font-weight: 700;
      letter-spacing: -0.01em;
    }
    .count {
      min-width: 1.5rem;
      padding: 0 0.45rem;
      border-radius: 999px;
      background: var(--accent-soft);
      color: var(--accent);
      font-size: 0.8rem;
      font-weight: 700;
      line-height: 1.6;
      text-align: center;
    }
    .list-header button {
      padding: 0.55rem 1.05rem;
      border: 0;
      border-radius: 10px;
      background: linear-gradient(180deg, #3b82f6, var(--accent));
      color: #fff;
      font-size: 0.95rem;
      font-weight: 600;
      box-shadow:
        0 4px 12px rgb(37 99 235 / 28%),
        inset 0 1px 0 rgb(255 255 255 / 25%);
      cursor: pointer;
      transition:
        box-shadow 0.15s ease,
        filter 0.15s ease;
    }
    .list-header button:hover {
      filter: brightness(1.06);
      box-shadow:
        0 6px 16px rgb(37 99 235 / 36%),
        inset 0 1px 0 rgb(255 255 255 / 25%);
    }
    .list-header button:focus-visible,
    .note:focus-visible {
      outline: none;
      box-shadow: 0 0 0 3px var(--accent-ring);
    }
    li {
      animation: slide-in 0.3s ease-out;
    }
    @keyframes slide-in {
      from {
        opacity: 0;
        transform: translateY(-6px);
      }
      to {
        opacity: 1;
        transform: none;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      li {
        animation: none;
      }
    }
    .tag-filter {
      display: flex;
      flex-wrap: wrap;
      gap: 0.4rem;
      padding: 0 0.35rem;
      margin-bottom: 1.1rem;
    }
    .tag,
    .clear {
      padding: 0.25rem 0.8rem;
      border-radius: 999px;
      font-size: 0.85rem;
      font-weight: 500;
      cursor: pointer;
      transition:
        background-color 0.15s ease,
        border-color 0.15s ease,
        color 0.15s ease;
    }
    .tag {
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--text);
    }
    .tag:hover {
      border-color: #93b4f6;
      color: var(--accent);
    }
    .tag.active {
      background: linear-gradient(180deg, #3b82f6, var(--accent));
      border-color: var(--accent);
      color: #fff;
      box-shadow: 0 2px 8px rgb(37 99 235 / 25%);
    }
    .clear {
      border: 0;
      background: none;
      color: var(--accent);
    }
    .clear:hover {
      text-decoration: underline;
    }
    ul {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 0.2rem;
    }
    .note {
      display: grid;
      grid-template-columns: 2.25rem 1fr auto;
      column-gap: 0.75rem;
      align-items: start;
      width: 100%;
      text-align: left;
      padding: 0.55rem 0.8rem;
      border: 1px solid transparent;
      border-radius: 12px;
      background: none;
      color: inherit;
      cursor: pointer;
      transition:
        background-color 0.15s ease,
        border-color 0.15s ease,
        box-shadow 0.15s ease;
    }
    .note:hover {
      background: rgb(255 255 255 / 75%);
      border-color: var(--border);
    }
    .note.selected {
      background: var(--surface);
      border-color: #bfd3fb;
      box-shadow:
        0 4px 14px rgb(30 64 140 / 10%),
        inset 3px 0 0 var(--accent);
    }
    .avatar {
      grid-row: span 3;
      display: grid;
      place-items: center;
      width: 2.25rem;
      height: 2.25rem;
      border-radius: 9px;
      background: var(--accent-soft);
      color: var(--accent);
      font-weight: 700;
      font-size: 1.05rem;
      text-transform: uppercase;
      transition:
        background-color 0.15s ease,
        color 0.15s ease;
    }
    .note.selected .avatar {
      background: linear-gradient(135deg, #3b82f6, #1d4ed8);
      color: #fff;
    }
    .note > :not(.avatar) {
      grid-column: 2 / 4;
      min-width: 0;
    }
    .note > .title {
      grid-column: 2;
      grid-row: 1;
    }
    .note > .when {
      grid-column: 3;
      grid-row: 1;
      align-self: center;
    }
    .title {
      display: block;
      font-weight: 600;
      font-size: 1rem;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .title.untitled {
      font-style: italic;
      color: var(--muted);
    }
    .preview {
      display: block;
      margin-top: 0.1rem;
      font-size: 0.9rem;
      color: var(--muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .when {
      display: flex;
      align-items: center;
      gap: 0.3rem;
      padding-left: 0.5rem;
      font-size: 0.75rem;
      white-space: nowrap;
      color: #7a8397;
    }
    .pinned {
      display: inline-grid;
      place-items: center;
      width: 1.15rem;
      height: 1.15rem;
      border-radius: 50%;
      background: #fff4d6;
      color: #b45309;
    }
    .visually-hidden {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }
    .note-tags {
      display: block;
      margin-top: 0.25rem;
      color: var(--accent);
      font-size: 0.8rem;
      font-weight: 500;
    }
    .empty {
      padding: 2rem 0.5rem;
      text-align: center;
      color: var(--muted);
    }
  `,
})
export class NotesList {
  readonly notes = input.required<Note[]>();
  readonly selectedId = input<string | null>(null);
  readonly select = output<string>();
  readonly create = output<void>();

  /** Pinned notes first, then the most recently edited. */
  protected readonly sortedNotes = computed(() =>
    [...this.notes()].sort(
      (a, b) => Number(!!b.pinned) - Number(!!a.pinned) || b.updatedAt.localeCompare(a.updatedAt),
    ),
  );

  /** Ticks every minute so "Edited 5 min ago" stays current. */
  private readonly now = signal(Date.now());

  constructor() {
    const timer = setInterval(() => this.now.set(Date.now()), 60_000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  protected timeAgo(iso: string): string {
    return relativeTime(iso, this.now());
  }

  protected readonly selectedTags = signal<string[]>([]);
  protected readonly allTags = computed(() =>
    [...new Set(this.notes().flatMap((note) => note.tags))].sort(),
  );
  protected readonly filteredNotes = computed(() => {
    const tags = this.selectedTags();
    return this.sortedNotes().filter((note) => tags.every((tag) => note.tags.includes(tag)));
  });

  protected toggleTag(tag: string): void {
    this.selectedTags.update((tags) =>
      tags.includes(tag) ? tags.filter((t) => t !== tag) : [...tags, tag],
    );
  }
}
