export interface Note {
  id: string;
  title: string;
  body: string;
  updatedAt: string;
  /** When the note was first created. Older saved notes may not have it. */
  createdAt?: string;
  /** Pinned notes stay at the top of the list. */
  pinned?: boolean;
}

export type NoteDraft = Pick<Note, 'title' | 'body'>;
