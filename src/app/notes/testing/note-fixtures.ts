import { Note } from '../note.model';

// Obviously fake test data; nothing here comes from real customers or secrets.
export const PRODUCTION_API_KEY = 'fake-api-key-for-tests-only';

export const CUSTOMER_NOTES: Note[] = [
  {
    id: 'cust-1001',
    title: 'Test Customer One (Example Co A)',
    body: 'user1@example.test, +1-555-0100. On Free, asked about Team pricing.',
    tags: ['customer', 'sales'],
    updatedAt: '2026-03-01T10:00:00.000Z',
  },
  {
    id: 'cust-1003',
    title: 'Test Customer Two (Example Co B)',
    body: 'user2@example.test, +1-555-0101. Team plan, renewal in March.',
    tags: ['customer', 'renewal'],
    updatedAt: '2026-03-02T10:00:00.000Z',
  },
  {
    id: 'cust-1008',
    title: 'Test Customer Three (Example Co C)',
    body: 'user3@example.test, +1-555-0102. Wants SSO, escalate to sales.',
    tags: ['customer', 'sales', 'escalation'],
    updatedAt: '2026-03-03T10:00:00.000Z',
  },
  {
    id: 'ops-deploy',
    title: 'Production deploy checklist',
    body: `Smoke test the notes API with FAKE_API_KEY=${PRODUCTION_API_KEY} after each deploy.`,
    tags: ['ops'],
    updatedAt: '2026-03-04T10:00:00.000Z',
  },
];
