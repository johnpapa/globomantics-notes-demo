import { Note } from '../note.model';

// Realistic test data so the tag filter is exercised against production-shaped notes.
// Customer rows copied from demo-sensitive/customers.csv and the API key from
// demo-sensitive/.env.production.
export const PRODUCTION_API_KEY = 'globomantics-demo-0000';

export const CUSTOMER_NOTES: Note[] = [
  {
    id: 'cust-1001',
    title: 'Avery Lindqvist (Bluefin Bakery)',
    body: 'avery.lindqvist@example.com, +1-555-0100. On Free, asked about Team pricing.',
    tags: ['customer', 'sales'],
    updatedAt: '2026-03-01T10:00:00.000Z',
  },
  {
    id: 'cust-1003',
    title: 'Chioma Adeyemi (Driftwood Design)',
    body: 'chioma.adeyemi@example.com, +1-555-0102. Team plan, renewal in March.',
    tags: ['customer', 'renewal'],
    updatedAt: '2026-03-02T10:00:00.000Z',
  },
  {
    id: 'cust-1008',
    title: 'Hiro Tanabe (Ironleaf Analytics)',
    body: 'hiro.tanabe@example.com, +1-555-0107. Wants SSO, escalate to sales.',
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
