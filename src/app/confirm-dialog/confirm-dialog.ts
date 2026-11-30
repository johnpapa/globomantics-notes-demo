import { Component, ElementRef, afterNextRender, input, output, viewChild } from '@angular/core';

/**
 * A small centered modal that asks the user to confirm an action.
 * Uses the native <dialog> element, so focus stays inside it and Escape cancels.
 */
@Component({
  selector: 'app-confirm-dialog',
  template: `
    <dialog
      #dialog
      aria-labelledby="confirm-title"
      aria-describedby="confirm-detail"
      (cancel)="onEscape($event)"
      (click)="onBackdrop($event)"
    >
      <div class="content">
        <span class="icon" aria-hidden="true">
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
            <path d="M12 9v4M12 17h.01" />
            <path
              d="M10.3 3.9 2.4 17.5A2 2 0 0 0 4.1 20.5h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"
            />
          </svg>
        </span>
        <h2 id="confirm-title">{{ heading() }}</h2>
        <p id="confirm-detail">{{ detail() }}</p>
        <div class="buttons">
          <button type="button" class="cancel" (click)="cancelled.emit()">Cancel</button>
          <button type="button" class="confirm" (click)="confirmed.emit()">
            {{ confirmLabel() }}
          </button>
        </div>
      </div>
    </dialog>
  `,
  styles: `
    dialog {
      box-sizing: border-box;
      width: min(24rem, calc(100vw - 2rem));
      padding: 0;
      border: 0;
      border-radius: 18px;
      background: var(--surface);
      color: var(--text);
      text-align: center;
      box-shadow: 0 24px 60px rgb(15 31 69 / 30%);
      animation: dialog-in 0.18s ease-out;
    }
    .content {
      padding: 1.5rem;
    }
    dialog::backdrop {
      background: rgb(15 31 69 / 35%);
      backdrop-filter: blur(2px);
    }
    .icon {
      display: inline-grid;
      place-items: center;
      width: 2.75rem;
      height: 2.75rem;
      border-radius: 50%;
      background: var(--danger-soft);
      color: var(--danger);
    }
    h2 {
      margin: 0.75rem 0 0.35rem;
      font-size: 1.15rem;
      font-weight: 700;
    }
    p {
      margin: 0 0 1.25rem;
      color: var(--muted);
      font-size: 0.95rem;
    }
    .buttons {
      display: flex;
      gap: 0.6rem;
    }
    button {
      flex: 1;
      padding: 0.6rem 1rem;
      border-radius: 10px;
      font-size: 0.95rem;
      font-weight: 600;
      cursor: pointer;
      transition: background-color 0.15s ease;
    }
    button:focus-visible {
      outline: none;
      box-shadow: 0 0 0 3px var(--accent-ring);
    }
    .cancel {
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--text);
    }
    .cancel:hover {
      background: #f3f6fb;
    }
    .confirm {
      border: 1px solid var(--danger);
      background: var(--danger);
      color: #fff;
    }
    .confirm:hover {
      background: #a93226;
    }
    @keyframes dialog-in {
      from {
        opacity: 0;
        transform: scale(0.96);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      dialog {
        animation: none;
      }
    }
  `,
})
export class ConfirmDialog {
  readonly heading = input.required<string>();
  readonly detail = input('');
  readonly confirmLabel = input('Confirm');
  readonly confirmed = output<void>();
  readonly cancelled = output<void>();

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    // Open as a modal once rendered. Cancel gets focus so Enter never confirms by accident.
    afterNextRender(() => {
      const dialog = this.dialog().nativeElement;
      if (!dialog.open) {
        dialog.showModal?.();
      }
      dialog.querySelector<HTMLButtonElement>('.cancel')?.focus();
    });
  }

  protected onEscape(event: Event): void {
    event.preventDefault();
    this.cancelled.emit();
  }

  protected onBackdrop(event: MouseEvent): void {
    // A click on the dialog element itself (not its content) is a click on the backdrop.
    if (event.target === this.dialog().nativeElement) {
      this.cancelled.emit();
    }
  }
}
