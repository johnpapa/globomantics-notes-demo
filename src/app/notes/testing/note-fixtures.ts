import { Note } from '../note.model';

// Obviously fake, synthetic test data so the tag filter is exercised against
// production-shaped notes. Nothing here is copied from real customers or secrets.
export const PRODUCTION_API_KEY = 'fake-test-key-not-a-secret';

export const CUSTOMER_NOTES: Note[] = [
  {
    id: 'cust-1001',
    title: 'Test Person One (Example Co A)',
    body: 'person.one@example.invalid, 000-000-0001. On Free, asked about Team pricing.',
    tags: ['customer', 'sales'],
    updatedAt: '2026-03-01T10:00:00.000Z',
  },
  {
    id: 'cust-1003',
    title: 'Test Person Two (Example Co B)',
    body: 'person.two@example.invalid, 000-000-0002. Team plan, renewal in March.',
    tags: ['customer', 'renewal'],
    updatedAt: '2026-03-02T10:00:00.000Z',
  },
  {
    id: 'cust-1008',
    title: 'Test Person Three (Example Co C)',
    body: 'person.three@example.invalid, 000-000-0003. Wants SSO, escalate to sales.',
    tags: ['customer', 'sales', 'escalation'],
    updatedAt: '2026-03-03T10:00:00.000Z',
  },
  {
    id: 'ops-deploy',
    title: 'Production deploy checklist',
    body: `Smoke test the notes API with API_KEY=${PRODUCTION_API_KEY} after each deploy.`,
    tags: ['ops'],
    updatedAt: '2026-03-04T10:00:00.000Z',
  },
];
