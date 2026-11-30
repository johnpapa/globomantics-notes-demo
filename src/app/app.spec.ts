import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({ imports: [App] }).compileComponents();
  });

  it('renders the app title', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('h1')?.textContent).toBe('Globomantics Notes');
  });

  it('shows the fictional names disclaimer', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('footer.disclaimer')?.textContent?.trim()).toBe(
      'Fictional names only. No affiliation with or endorsement by any real company.',
    );
  });

  it('opens a new note in the editor when New note is clicked', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;

    element.querySelector<HTMLButtonElement>('.list-header button')!.click();
    await fixture.whenStable();

    expect(element.querySelector<HTMLInputElement>('app-note-editor input')!.value).toBe(
      'Untitled',
    );
  });

  it('confirms a save with a status message', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;

    element.querySelector<HTMLButtonElement>('app-notes-list .note')!.click();
    await fixture.whenStable();
    element.querySelector<HTMLButtonElement>('app-note-editor button[type="submit"]')!.click();
    await fixture.whenStable();

    expect(element.querySelector('[role="status"]')?.textContent).toContain('Note saved');
  });
});
