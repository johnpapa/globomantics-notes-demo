import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConfirmDialog } from './confirm-dialog';

describe('ConfirmDialog', () => {
  let fixture: ComponentFixture<ConfirmDialog>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ConfirmDialog] }).compileComponents();
    fixture = TestBed.createComponent(ConfirmDialog);
    fixture.componentRef.setInput('heading', 'Delete this note?');
    fixture.componentRef.setInput('confirmLabel', 'Delete');
    element = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  it('shows the heading and the confirm label', () => {
    expect(element.querySelector('h2')?.textContent).toBe('Delete this note?');
    expect(element.querySelector('.confirm')?.textContent?.trim()).toBe('Delete');
  });

  it('emits confirmed or cancelled from its buttons', () => {
    const events: string[] = [];
    fixture.componentInstance.confirmed.subscribe(() => events.push('confirmed'));
    fixture.componentInstance.cancelled.subscribe(() => events.push('cancelled'));

    element.querySelector<HTMLButtonElement>('.cancel')!.click();
    element.querySelector<HTMLButtonElement>('.confirm')!.click();

    expect(events).toEqual(['cancelled', 'confirmed']);
  });
});
