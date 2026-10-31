export interface Note {
  id: string;
  title: string;
  body: string;
  tags: string[];
  updatedAt: string;
}

export type NoteDraft = Pick<Note, 'title' | 'body' | 'tags'>;
