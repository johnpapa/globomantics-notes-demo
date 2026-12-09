import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Note, NoteDraft } from '../note.model';
import { NoteEditor } from './note-editor';

const NOTE: Note = {
  id: 'a',
  title: 'First',
  body: 'Alpha',
  tags: ['work', 'ideas'],
  updatedAt: '2026-01-01T00:00:00.000Z',
};

describe('NoteEditor', () => {
  let fixture: ComponentFixture<NoteEditor>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [NoteEditor] }).compileComponents();
    fixture = TestBed.createComponent(NoteEditor);
    element = fixture.nativeElement as HTMLElement;
  });

  it('shows a prompt when no note is selected', async () => {
    await fixture.whenStable();

    expect(element.querySelector('.empty')?.textContent).toContain('Select a note');
  });

  it('fills the form from the selected note', async () => {
    fixture.componentRef.setInput('note', NOTE);
    await fixture.whenStable();

    expect(element.querySelector<HTMLInputElement>('input')!.value).toBe('First');
    expect(element.querySelector<HTMLTextAreaElement>('textarea')!.value).toBe('Alpha');
    expect(element.querySelector<HTMLInputElement>('input[name="tags"]')!.value).toBe(
      'work, ideas',
    );
  });

  it('emits the edited draft on save', async () => {
    fixture.componentRef.setInput('note', NOTE);
    await fixture.whenStable();
    const saved: NoteDraft[] = [];
    fixture.componentInstance.save.subscribe((draft) => saved.push(draft));

    const title = element.querySelector<HTMLInputElement>('input')!;
    title.value = 'Renamed';
    title.dispatchEvent(new Event('input'));
    element.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();

    expect(saved).toEqual([{ title: 'Renamed', body: 'Alpha', tags: ['work', ' ideas'] }]);
  });

  it('disables save and shows a message when the title is blank', async () => {
    fixture.componentRef.setInput('note', NOTE);
    await fixture.whenStable();
    const saved: NoteDraft[] = [];
    fixture.componentInstance.save.subscribe((draft) => saved.push(draft));

    const title = element.querySelector<HTMLInputElement>('input')!;
    title.value = '   ';
    title.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    const submit = element.querySelector<HTMLButtonElement>('button[type="submit"]')!;

    expect(submit.disabled).toBe(true);
    expect(element.querySelector('#title-error')?.textContent).toContain('Title is required.');
    element.querySelector('form')!.dispatchEvent(new Event('submit'));
    expect(saved).toEqual([]);
  });

  it('disables save for a blank body, and shows the message only after the field is left', async () => {
    fixture.componentRef.setInput('note', { ...NOTE, body: '' });
    await fixture.whenStable();

    expect(element.querySelector<HTMLButtonElement>('button[type="submit"]')!.disabled).toBe(true);
    expect(element.querySelector('#body-error')).toBeNull();

    element.querySelector('textarea')!.dispatchEvent(new Event('blur'));
    await fixture.whenStable();

    expect(element.querySelector('#body-error')?.textContent).toContain('Body is required.');
    expect(element.querySelector('#title-error')).toBeNull();
  });

  it('emits the note id on delete', async () => {
    fixture.componentRef.setInput('note', NOTE);
    await fixture.whenStable();
    const removed: string[] = [];
    fixture.componentInstance.remove.subscribe((id) => removed.push(id));

    element.querySelector<HTMLButtonElement>('.trash')!.click();
    await fixture.whenStable();
    expect(removed).toEqual([]);

    element.querySelector<HTMLButtonElement>('dialog .confirm')!.click();
    expect(removed).toEqual(['a']);
  });

  it('cancels a delete', async () => {
    fixture.componentRef.setInput('note', NOTE);
    await fixture.whenStable();
    const removed: string[] = [];
    fixture.componentInstance.remove.subscribe((id) => removed.push(id));

    element.querySelector<HTMLButtonElement>('.trash')!.click();
    await fixture.whenStable();
    element.querySelector<HTMLButtonElement>('dialog .cancel')!.click();
    await fixture.whenStable();

    expect(removed).toEqual([]);
    expect(element.querySelector('dialog')).toBeNull();
  });

  it('emits the note id when the pin button is clicked', async () => {
    fixture.componentRef.setInput('note', NOTE);
    await fixture.whenStable();
    const pinned: string[] = [];
    fixture.componentInstance.pin.subscribe((id) => pinned.push(id));

    element.querySelector<HTMLButtonElement>('.pin')!.click();

    expect(pinned).toEqual(['a']);
  });

  it('keeps unsaved edits when the same note is updated, such as by pinning', async () => {
    fixture.componentRef.setInput('note', NOTE);
    await fixture.whenStable();
    const title = element.querySelector<HTMLInputElement>('input')!;
    title.value = 'Draft title';
    title.dispatchEvent(new Event('input'));

    fixture.componentRef.setInput('note', { ...NOTE, pinned: true });
    await fixture.whenStable();

    expect(element.querySelector<HTMLInputElement>('input')!.value).toBe('Draft title');
  });

  it('shows the word count of the body', async () => {
    fixture.componentRef.setInput('note', { ...NOTE, body: 'one two  three' });
    await fixture.whenStable();

    expect(element.querySelector('.word-count')?.textContent?.trim()).toBe('3 words');
  });
});
