import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Note } from '../note.model';
import { CUSTOMER_NOTES, PRODUCTION_API_KEY } from '../testing/note-fixtures';
import { NotesList } from './notes-list';

const NOTES: Note[] = [
  { id: 'a', title: 'First', body: 'Alpha', tags: [], updatedAt: '2026-01-02T00:00:00.000Z' },
  { id: 'b', title: 'Second', body: 'Beta', tags: [], updatedAt: '2026-01-01T00:00:00.000Z' },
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

  describe('tag filtering', () => {
    const titles = () => Array.from(element.querySelectorAll('.title')).map((el) => el.textContent);
    const clickTag = async (tag: string) => {
      Array.from(element.querySelectorAll<HTMLButtonElement>('.tag'))
        .find((el) => el.textContent?.trim() === tag)!
        .click();
      await fixture.whenStable();
    };

    beforeEach(async () => {
      fixture.componentRef.setInput('notes', CUSTOMER_NOTES);
      await fixture.whenStable();
    });

    it('shows a button for every tag', () => {
      const tags = Array.from(element.querySelectorAll('.tag')).map((el) => el.textContent?.trim());

      expect(tags).toEqual(['customer', 'escalation', 'ops', 'renewal', 'sales']);
    });

    it('filters by one tag', async () => {
      await clickTag('ops');

      expect(titles()).toEqual(['Production deploy checklist']);
      expect(element.querySelector('.preview')?.textContent).toContain(PRODUCTION_API_KEY);
    });

    it('filters by several tags, keeping notes that have all of them', async () => {
      await clickTag('customer');
      await clickTag('sales');

      expect(titles()).toEqual([CUSTOMER_NOTES[2].title, CUSTOMER_NOTES[0].title]);
    });

    it('shows a message when no note matches', async () => {
      await clickTag('ops');
      await clickTag('customer');

      expect(element.querySelector('.empty')?.textContent).toContain('No notes match');
    });

    it('clears the filter', async () => {
      await clickTag('ops');
      element.querySelector<HTMLButtonElement>('.clear')!.click();
      await fixture.whenStable();

      expect(titles().length).toBe(CUSTOMER_NOTES.length);
    });
  });
});
