import { DatePipe } from '@angular/common';
import { Component, computed, input, linkedSignal, output } from '@angular/core';
import { Note, NoteDraft } from '../note.model';

@Component({
  selector: 'app-note-editor',
  imports: [DatePipe],
  template: `
    @if (note(); as current) {
      <form (submit)="onSave($event)" novalidate>
        <p class="meta">Last edited {{ current.updatedAt | date: 'MMM d, y, h:mm a' }}</p>
        <label>
          Title
          <input
            name="title"
            required
            [attr.aria-invalid]="titleMissing()"
            [attr.aria-describedby]="titleMissing() ? 'title-error' : null"
            [value]="title()"
            (input)="title.set(inputValue($event))"
          />
        </label>
        @if (titleMissing()) {
          <p class="error" id="title-error">Title is required.</p>
        }
        <label>
          Body
          <textarea
            name="body"
            rows="12"
            required
            [attr.aria-invalid]="bodyMissing()"
            [attr.aria-describedby]="bodyMissing() ? 'body-error' : null"
            [value]="body()"
            (input)="body.set(inputValue($event))"
          ></textarea>
        </label>
        @if (bodyMissing()) {
          <p class="error" id="body-error">Body is required.</p>
        }
        <div class="actions">
          <button type="submit" [disabled]="!canSave()">Save</button>
          <button type="button" class="delete" (click)="remove.emit(current.id)">Delete</button>
        </div>
      </form>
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
      animation: fade-in 0.25s ease-out;
    }
    .meta {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      align-self: flex-start;
      margin: 0 0 -0.25rem;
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
    textarea {
      resize: vertical;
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
    .delete {
      margin-left: auto;
      border: 1px solid #f1c9c4;
      background: var(--surface);
      color: var(--danger);
    }
    .delete:hover {
      background: var(--danger-soft);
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
      .empty {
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

  protected readonly title = linkedSignal(() => this.note()?.title ?? '');
  protected readonly body = linkedSignal(() => this.note()?.body ?? '');
  protected readonly titleMissing = computed(() => this.title().trim() === '');
  protected readonly bodyMissing = computed(() => this.body().trim() === '');
  protected readonly canSave = computed(() => !this.titleMissing() && !this.bodyMissing());

  protected onSave(event: Event): void {
    event.preventDefault();
    if (!this.canSave()) {
      return;
    }
    this.save.emit({ title: this.title(), body: this.body() });
  }

  protected inputValue(event: Event): string {
    return (event.target as HTMLInputElement | HTMLTextAreaElement).value;
  }
}
