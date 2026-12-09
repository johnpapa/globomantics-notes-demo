export interface Note {
  id: string;
  title: string;
  body: string;
  tags: string[];
  updatedAt: string;
  /** Pinned notes stay at the top of the list. */
  pinned?: boolean;
}

export type NoteDraft = Pick<Note, 'title' | 'body' | 'tags'>;
