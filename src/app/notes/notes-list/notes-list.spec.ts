import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Note } from '../note.model';
import { NotesList } from './notes-list';

const NOTES: Note[] = [
  { id: 'a', title: 'First', body: 'Alpha', updatedAt: '2026-01-02T00:00:00.000Z' },
  { id: 'b', title: 'Second', body: 'Beta', updatedAt: '2026-01-01T00:00:00.000Z' },
];

describe('NotesList', () => {
  let fixture: ComponentFixture<NotesList>;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [NotesList] }).compileComponents();
    fixture = TestBed.createComponent(NotesList);
    fixture.componentRef.setInput('notes', NOTES);
    element = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  it('renders one item per note', () => {
    const titles = Array.from(element.querySelectorAll('.title')).map((el) => el.textContent);

    expect(titles).toEqual(['First', 'Second']);
  });

  it('shows an empty message when there are no notes', async () => {
    fixture.componentRef.setInput('notes', []);
    await fixture.whenStable();

    expect(element.querySelector('.empty')?.textContent).toContain('No notes yet');
  });

  it('marks the selected note', async () => {
    fixture.componentRef.setInput('selectedId', 'b');
    await fixture.whenStable();

    expect(element.querySelector('.note.selected .title')?.textContent).toBe('Second');
  });

  it('lists pinned notes first', async () => {
    fixture.componentRef.setInput('notes', [NOTES[0], { ...NOTES[1], pinned: true }]);
    await fixture.whenStable();
    const titles = Array.from(element.querySelectorAll('.title')).map((el) => el.textContent);

    expect(titles).toEqual(['Second', 'First']);
    expect(element.querySelector('.pinned')?.textContent).toContain('Pinned');
  });

  it('sorts by title or by date created', async () => {
    fixture.componentRef.setInput('notes', [
      {
        id: 'z',
        title: 'Zebra',
        body: '',
        updatedAt: '2026-01-03T00:00:00.000Z',
        createdAt: '2026-01-01T00:00:00.000Z',
      },
      {
        id: 'a',
        title: 'apple',
        body: '',
        updatedAt: '2026-01-01T00:00:00.000Z',
        createdAt: '2026-01-02T00:00:00.000Z',
      },
    ]);
    const select = element.querySelector('select')!;
    const titles = () => Array.from(element.querySelectorAll('.title')).map((el) => el.textContent);

    select.value = 'title';
    select.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(titles()).toEqual(['apple', 'Zebra']);

    select.value = 'created';
    select.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(titles()).toEqual(['apple', 'Zebra']);

    select.value = 'edited';
    select.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(titles()).toEqual(['Zebra', 'apple']);
  });

  it('shows when each note was last edited', () => {
    expect(element.querySelector('.when')?.textContent).toContain('Edited');
  });

  it('emits the id when a note is clicked', () => {
    const selected: string[] = [];
    fixture.componentInstance.select.subscribe((id) => selected.push(id));

    element.querySelectorAll<HTMLButtonElement>('.note')[1].click();

    expect(selected).toEqual(['b']);
  });

  it('emits create when New note is clicked', () => {
    let created = false;
    fixture.componentInstance.create.subscribe(() => (created = true));

    element.querySelector<HTMLButtonElement>('.list-header button')!.click();

    expect(created).toBe(true);
  });
});
