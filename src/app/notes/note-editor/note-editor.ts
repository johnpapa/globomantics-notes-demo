import { DatePipe } from '@angular/common';
import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  output,
  untracked,
  viewChild,
} from '@angular/core';
import { ConfirmDialog } from '../../confirm-dialog/confirm-dialog';
import { relativeTime } from '../relative-time';
import { Note, NoteDraft } from '../note.model';

@Component({
  selector: 'app-note-editor',
  imports: [DatePipe, ConfirmDialog],
  template: `
    @if (note(); as current) {
      <form (submit)="onSave($event)" novalidate>
        <div class="topbar">
          <p class="meta" [title]="current.updatedAt | date: 'MMM d, y, h:mm a'">
            Last edited {{ editedAgo() }}
          </p>
          <button
            type="button"
            class="pin"
            [class.on]="current.pinned"
            [attr.aria-pressed]="!!current.pinned"
            (click)="pin.emit(current.id)"
          >
            <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true">
              <path d="M16 3l5 5-3 1-4 4 1 5-2 2-4-4-5 5-1-1 5-5-4-4 2-2 5 1 4-4z" />
            </svg>
            {{ current.pinned ? 'Pinned' : 'Pin' }}
          </button>
          <button
            type="button"
            class="trash"
            aria-label="Delete note"
            title="Delete note"
            (click)="confirmingDelete.set(true)"
          >
            <svg
              viewBox="0 0 24 24"
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
            </svg>
          </button>
        </div>
        <label>
          Title
          <input
            #titleInput
            name="title"
            placeholder="Give your note a title"
            required
            [attr.aria-invalid]="showTitleError()"
            [attr.aria-describedby]="showTitleError() ? 'title-error' : null"
            [value]="title()"
            (input)="title.set(inputValue($event)); titleTouched.set(true)"
            (blur)="titleTouched.set(true)"
          />
        </label>
        @if (showTitleError()) {
          <p class="error" id="title-error">Title is required.</p>
        }
        <label>
          Body
          <textarea
            name="body"
            rows="12"
            placeholder="Write your note…"
            required
            [attr.aria-invalid]="showBodyError()"
            [attr.aria-describedby]="showBodyError() ? 'body-error' : null"
            [value]="body()"
            (input)="body.set(inputValue($event)); bodyTouched.set(true)"
            (blur)="bodyTouched.set(true)"
          ></textarea>
        </label>
        @if (showBodyError()) {
          <p class="error" id="body-error">Body is required.</p>
        }
        <label>
          Tags
          <input
            name="tags"
            placeholder="work, ideas"
            [value]="tags()"
            (input)="tags.set(inputValue($event))"
          />
        </label>
        <div class="actions">
          <button type="submit" [disabled]="!canSave()">Save</button>
          <span class="word-count"
            >{{ wordCount() }} {{ wordCount() === 1 ? 'word' : 'words' }}</span
          >
        </div>
      </form>
      @if (confirmingDelete()) {
        <app-confirm-dialog
          heading="Delete this note?"
          [detail]="'“' + (current.title || 'Untitled') + '” will be removed.'"
          confirmLabel="Delete"
          (confirmed)="remove.emit(current.id)"
          (cancelled)="confirmingDelete.set(false)"
        />
      }
    } @else {
      <div class="empty">
        <span class="empty-icon" aria-hidden="true">
          <svg
            viewBox="0 0 24 24"
            width="34"
            height="34"
            fill="none"
            stroke="currentColor"
            stroke-width="1.75"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M6 3h9l4 4v14H6z" />
            <path d="M15 3v4h4" />
            <path d="M9 12h7M9 16h5" />
          </svg>
        </span>
        <p class="empty-title">No note selected</p>
        <p>Select a note or create a new one.</p>
      </div>
    }
  `,
  styles: `
    :host {
      display: block;
      height: 100%;
      box-sizing: border-box;
      padding: 1.75rem 2.25rem;
    }
    form {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
      height: 100%;
      animation: fade-in 0.25s ease-out;
    }
    .topbar {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: -0.25rem;
    }
    .pin {
      margin-left: auto;
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      padding: 0.3rem 0.8rem;
      border: 1px solid var(--border);
      border-radius: 999px;
      background: var(--surface);
      color: var(--muted);
      font-size: 0.85rem;
      font-weight: 600;
      cursor: pointer;
      transition:
        background-color 0.15s ease,
        border-color 0.15s ease,
        color 0.15s ease;
    }
    .pin:hover {
      border-color: #f2cf73;
      color: #a16207;
    }
    .pin.on {
      border-color: #f2cf73;
      background: #fff4d6;
      color: #a16207;
    }
    .pin.on svg {
      animation: pop 0.3s ease-out;
    }
    .trash {
      display: inline-grid;
      place-items: center;
      width: 2rem;
      height: 2rem;
      padding: 0;
      border: 1px solid transparent;
      border-radius: 50%;
      background: none;
      color: var(--muted);
      cursor: pointer;
      transition:
        background-color 0.15s ease,
        color 0.15s ease;
    }
    .trash:hover {
      background: var(--danger-soft);
      color: var(--danger);
    }
    .trash:focus-visible,
    .pin:focus-visible {
      outline: none;
      box-shadow: 0 0 0 3px var(--accent-ring);
    }
    @keyframes pop {
      40% {
        transform: scale(1.35) rotate(-12deg);
      }
    }
    .word-count {
      align-self: center;
      margin-left: auto;
      font-size: 0.85rem;
      color: var(--muted);
      white-space: nowrap;
    }
    .meta {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      align-self: flex-start;
      margin: 0;
      padding: 0.2rem 0.7rem;
      border-radius: 999px;
      background: var(--accent-soft);
      color: #1e40af;
      font-size: 0.8rem;
      font-weight: 500;
    }
    .meta::before {
      content: '';
      width: 0.45rem;
      height: 0.45rem;
      border-radius: 50%;
      background: #22c55e;
    }
    label {
      display: flex;
      flex-direction: column;
      gap: 0.45rem;
      font-size: 0.78rem;
      font-weight: 600;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: var(--muted);
    }
    input,
    textarea {
      padding: 0.7rem 0.9rem;
      border: 1px solid var(--border);
      border-radius: 10px;
      background: #fbfcfe;
      color: var(--text);
      font-size: 1rem;
      font-weight: 400;
      letter-spacing: normal;
      text-transform: none;
      line-height: 1.6;
      transition:
        border-color 0.15s ease,
        box-shadow 0.15s ease,
        background-color 0.15s ease;
    }
    input[name='title'] {
      font-size: 1.4rem;
      font-weight: 650;
      letter-spacing: -0.01em;
    }
    label:has(textarea) {
      flex: 1;
      min-height: 9rem;
    }
    textarea {
      flex: 1;
      resize: none;
    }
    input:hover,
    textarea:hover {
      border-color: #c9d5ea;
    }
    input:focus,
    textarea:focus {
      outline: none;
      background: var(--surface);
      border-color: var(--accent);
      box-shadow: 0 0 0 4px var(--accent-ring);
    }
    input::placeholder,
    textarea::placeholder {
      color: #a0a8b8;
    }
    input[aria-invalid='true'],
    textarea[aria-invalid='true'] {
      border-color: #f0b4ad;
      background: #fffafa;
    }
    .error {
      display: flex;
      align-items: center;
      gap: 0.4rem;
      margin: -0.8rem 0 0;
      font-size: 0.85rem;
      font-weight: 500;
      color: var(--danger);
    }
    .error::before {
      content: '!';
      display: grid;
      place-items: center;
      width: 1rem;
      height: 1rem;
      border-radius: 50%;
      background: var(--danger);
      color: #fff;
      font-size: 0.7rem;
      font-weight: 700;
    }
    .actions {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding-top: 0.25rem;
    }
    .actions button {
      padding: 0.6rem 1.4rem;
      border-radius: 10px;
      font-size: 0.95rem;
      font-weight: 600;
      cursor: pointer;
      transition:
        box-shadow 0.15s ease,
        filter 0.15s ease,
        background-color 0.15s ease;
    }
    .actions button:focus-visible {
      outline: none;
      box-shadow: 0 0 0 3px var(--accent-ring);
    }
    .actions button[type='submit'] {
      border: 0;
      background: linear-gradient(180deg, #3b82f6, var(--accent));
      color: #fff;
      box-shadow:
        0 4px 12px rgb(37 99 235 / 28%),
        inset 0 1px 0 rgb(255 255 255 / 25%);
    }
    .actions button[type='submit']:hover:not(:disabled) {
      filter: brightness(1.06);
      box-shadow:
        0 6px 16px rgb(37 99 235 / 36%),
        inset 0 1px 0 rgb(255 255 255 / 25%);
    }
    .actions button[type='submit']:disabled {
      background: #cbd7ec;
      box-shadow: none;
      cursor: not-allowed;
    }
    .empty {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 100%;
      min-height: 260px;
      text-align: center;
      color: var(--muted);
      animation: fade-in 0.25s ease-out;
    }
    .empty p {
      margin: 0;
      font-size: 1.05rem;
    }
    .empty .empty-title {
      margin: 1rem 0 0.25rem;
      font-size: 1.25rem;
      font-weight: 650;
      color: var(--text);
    }
    .empty-icon {
      display: grid;
      place-items: center;
      width: 4.5rem;
      height: 4.5rem;
      border-radius: 22px;
      background: linear-gradient(135deg, #e8f0fe, #dbeafe);
      box-shadow: inset 0 0 0 1px #c7d8fb;
      color: var(--accent);
    }
    @keyframes fade-in {
      from {
        opacity: 0;
        transform: translateY(4px);
      }
      to {
        opacity: 1;
        transform: none;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      form,
      .empty,
      .pin.on svg {
        animation: none;
      }
    }
    @media (max-width: 640px) {
      :host {
        padding: 1.25rem 1rem;
      }
    }
  `,
})
export class NoteEditor {
  readonly note = input<Note | null>(null);
  readonly save = output<NoteDraft>();
  readonly remove = output<string>();
  readonly pin = output<string>();

  // Edits reset when a different note opens, but not when this note is pinned or saved.
  private readonly noteId = computed(() => this.note()?.id);
  protected readonly title = linkedSignal({
    source: this.noteId,
    computation: () => untracked(() => this.note()?.title ?? ''),
  });
  protected readonly body = linkedSignal({
    source: this.noteId,
    computation: () => untracked(() => this.note()?.body ?? ''),
  });
  protected readonly tags = linkedSignal(() => this.note()?.tags.join(', ') ?? '');
  protected readonly confirmingDelete = linkedSignal({
    source: this.noteId,
    computation: () => false,
  });
  protected readonly wordCount = computed(() => this.body().split(/\s+/).filter(Boolean).length);
  protected readonly editedAgo = computed(() => {
    const note = this.note();
    return note ? relativeTime(note.updatedAt) : '';
  });
  protected readonly titleMissing = computed(() => this.title().trim() === '');
  protected readonly bodyMissing = computed(() => this.body().trim() === '');
  // Required messages wait until a field has been typed in or left, so a new note opens clean.
  protected readonly titleTouched = linkedSignal({ source: this.noteId, computation: () => false });
  protected readonly bodyTouched = linkedSignal({ source: this.noteId, computation: () => false });
  protected readonly showTitleError = computed(() => this.titleTouched() && this.titleMissing());
  protected readonly showBodyError = computed(() => this.bodyTouched() && this.bodyMissing());

  private readonly titleInput = viewChild<ElementRef<HTMLInputElement>>('titleInput');
  private readonly injector = inject(Injector);

  constructor() {
    // A note with no title yet (a new note) opens with the cursor in the title box.
    effect(() => {
      if (this.noteId() && untracked(() => this.note()?.title === '')) {
        afterNextRender(() => this.titleInput()?.nativeElement.focus(), {
          injector: this.injector,
        });
      }
    });
  }
  protected readonly canSave = computed(() => !this.titleMissing() && !this.bodyMissing());

  protected onSave(event: Event): void {
    event.preventDefault();
    if (!this.canSave()) {
      return;
    }
    this.save.emit({ title: this.title(), body: this.body(), tags: this.tags().split(',') });
  }

  protected inputValue(event: Event): string {
    return (event.target as HTMLInputElement | HTMLTextAreaElement).value;
  }
}
