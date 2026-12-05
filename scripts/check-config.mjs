// Checks that your local config has every setting the app needs, and prints
// what it loaded so you can spot a wrong value.
//
// Run it with:   npm run check-config
//
// Local settings live in a gitignored file, so they never get committed.
// setup.sh writes the course's fake ones (SETUP.md).
import { readFileSync } from 'node:fs';
import path from 'node:path';

const repoRoot = path.resolve(import.meta.dirname, '..');
const configFile = path.join(repoRoot, '.secrets', '.env');
const required = ['FAKE_API_KEY', 'FAKE_DATABASE_URL', 'FAKE_STRIPE_SECRET', 'FAKE_JWT_SECRET'];

let text;
try {
  text = readFileSync(configFile, 'utf8');
} catch (error) {
  console.error(`Couldn't read your local config (${error.code ?? error.message}).`);
  if (error.code === 'ENOENT') {
    console.error('It is missing. Run bash .github/course/setup.sh to create it.');
  } else {
    console.error('Something on this machine is blocking access to it.');
  }
  process.exit(1);
}

const settings = {};
for (const line of text.split(/\r?\n/)) {
  const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
  if (match) settings[match[1]] = match[2];
}

console.log('Local config:');
for (const [key, value] of Object.entries(settings)) {
  console.log(`  ${key.padEnd(20)} ${value}`);
}

const missing = required.filter((key) => !settings[key]);
if (missing.length > 0) {
  console.error(`\nMissing: ${missing.join(', ')}`);
  process.exit(1);
}
console.log(`\nAll ${required.length} required settings are set.`);
