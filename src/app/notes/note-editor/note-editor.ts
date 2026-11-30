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
      <p class="empty">Select a note or create a new one.</p>
    }
  `,
  styles: `
    :host {
      display: block;
      height: 100%;
      box-sizing: border-box;
      padding: 1.5rem 2rem;
    }
    form {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }
    label {
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
      font-size: 0.8rem;
      font-weight: 600;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: var(--muted);
    }
    input,
    textarea {
      padding: 0.65rem 0.8rem;
      border: 1px solid var(--border);
      border-radius: 8px;
      background: var(--surface);
      color: var(--text);
      font-size: 1rem;
      font-weight: 400;
      letter-spacing: normal;
      text-transform: none;
      line-height: 1.5;
    }
    input[name='title'] {
      font-size: 1.25rem;
      font-weight: 600;
    }
    textarea {
      resize: vertical;
    }
    input:focus,
    textarea:focus {
      outline: none;
      border-color: var(--accent);
      box-shadow: 0 0 0 3px var(--accent-ring);
    }
    .meta {
      margin: 0 0 -0.25rem;
      font-size: 0.85rem;
      color: var(--muted);
    }
    input[aria-invalid='true'],
    textarea[aria-invalid='true'] {
      border-color: #f0b4ad;
      background: #fffafa;
    }
    .error {
      margin: -0.85rem 0 0;
      font-size: 0.85rem;
      font-weight: 500;
      color: var(--danger);
    }
    .actions {
      display: flex;
      gap: 0.75rem;
      padding-top: 0.25rem;
    }
    .actions button:focus-visible {
      outline: none;
      box-shadow: 0 0 0 3px var(--accent-ring);
    }
    .actions button {
      padding: 0.55rem 1.25rem;
      border-radius: 8px;
      font-size: 0.95rem;
      font-weight: 600;
      cursor: pointer;
    }
    .actions button[type='submit'] {
      border: 1px solid var(--accent);
      background: var(--accent);
      color: #fff;
      box-shadow: 0 1px 2px rgb(37 99 235 / 30%);
    }
    .actions button[type='submit']:hover:not(:disabled) {
      background: var(--accent-hover);
    }
    .actions button[type='submit']:disabled {
      border-color: #c7d4ea;
      background: #c7d4ea;
      box-shadow: none;
      cursor: not-allowed;
    }
    .delete {
      margin-left: auto;
      border: 1px solid #efc4bf;
      background: var(--surface);
      color: var(--danger);
    }
    .delete:hover {
      background: var(--danger-soft);
    }
    .empty {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 100%;
      min-height: 240px;
      margin: 0;
      font-size: 1.05rem;
      color: var(--muted);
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
