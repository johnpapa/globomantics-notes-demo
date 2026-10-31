import { Component, input, linkedSignal, output } from '@angular/core';
import { Note, NoteDraft } from '../note.model';

@Component({
  selector: 'app-note-editor',
  template: `
    @if (note(); as current) {
      <form (submit)="onSave($event)">
        <label>
          Title
          <input name="title" [value]="title()" (input)="title.set(inputValue($event))" />
        </label>
        <label>
          Body
          <textarea
            name="body"
            rows="12"
            [value]="body()"
            (input)="body.set(inputValue($event))"
          ></textarea>
        </label>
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
          <button type="submit">Save</button>
          <button type="button" class="delete" (click)="remove.emit(current.id)">Delete</button>
        </div>
      </form>
    } @else {
      <p class="empty">Select a note or create a new one.</p>
    }
  `,
  styles: `
    form {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }
    label {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      font-weight: 600;
    }
    input,
    textarea {
      font: inherit;
      padding: 0.4rem;
    }
    .actions {
      display: flex;
      gap: 0.5rem;
    }
    .empty {
      color: #555;
    }
  `,
})
export class NoteEditor {
  readonly note = input<Note | null>(null);
  readonly save = output<NoteDraft>();
  readonly remove = output<string>();

  protected readonly title = linkedSignal(() => this.note()?.title ?? '');
  protected readonly body = linkedSignal(() => this.note()?.body ?? '');
  protected readonly tags = linkedSignal(() => this.note()?.tags.join(', ') ?? '');

  protected onSave(event: Event): void {
    event.preventDefault();
    this.save.emit({ title: this.title(), body: this.body(), tags: this.tags().split(',') });
  }

  protected inputValue(event: Event): string {
    return (event.target as HTMLInputElement | HTMLTextAreaElement).value;
  }
}
