// Runs the Angular CLI (ng) with its user settings taken from this repo
// instead of your home folder.
//
// Why: ng reads ~/.angular-config.json (or ~/.config/angular/config.json)
// before it does anything. In a sandboxed Copilot session the home folder
// is off limits, so `npm test` stopped with "Workspace config file cannot
// be loaded". Pointing XDG_CONFIG_HOME at scripts/angular-cli-home fixes
// that on macOS, Linux, and Windows, and it changes nothing else.
import { spawnSync } from 'node:child_process';
import path from 'node:path';

const repoRoot = path.resolve(import.meta.dirname, '..');
const ngBin = path.join(repoRoot, 'node_modules', '@angular', 'cli', 'bin', 'ng.js');

const result = spawnSync(process.execPath, [ngBin, ...process.argv.slice(2)], {
  stdio: 'inherit',
  env: { ...process.env, XDG_CONFIG_HOME: path.join(import.meta.dirname, 'angular-cli-home') },
});
process.exit(result.status ?? 1);
