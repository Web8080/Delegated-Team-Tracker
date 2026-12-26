// Author: Victor Ibhafidon
// Date: 26 Dec 2026
// Purpose: Fail CI if docs, diagrams, licence or writing rules regress.
// Connections: README.md, docs/, .github/workflows/ci.yml.
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const DOCS = [
  '01-product-definition', '02-users-and-workflows', '03-functional-requirements', '04-ux-and-ui', '05-data-model', '06-system-design', '07-security-privacy-compliance', '08-testing-and-acceptance', '09-launch-and-operations',
];

const failures = [];
const readme = existsSync('README.md') ? readFileSync('README.md', 'utf8') : '';
if (!readme) failures.push('README.md missing');

for (const doc of DOCS) {
  const path = `docs/${doc}.md`;
  if (!existsSync(path)) failures.push(`${path} missing`);
  if (!readme.includes(`docs/${doc}.md`)) failures.push(`README table of contents does not link ${path}`);
}
for (const marker of ['## System design', 'flowchart', 'classDiagram', 'erDiagram', 'docs/data-model.dbml', 'docs/screenshot.png']) {
  if (!readme.includes(marker)) failures.push(`README missing marker: ${marker}`);
}
if (!existsSync('LICENSE')) failures.push('LICENSE missing');
if (!existsSync('public/logo.svg')) failures.push('public/logo.svg missing');
if (!existsSync('docs/screenshot.png')) failures.push('docs/screenshot.png missing');
if (!existsSync('docs/er-diagram.mmd')) failures.push('docs/er-diagram.mmd missing (run npm run diagrams)');
if (!existsSync('docs/data-model.dbml')) failures.push('docs/data-model.dbml missing (run npm run diagrams)');

// Writing rules: no em dashes, no banned references, no internal standard doc.
const banned = ['\u2014', 'Bastion Shield', 'Bulwark', 'Portivo', 'prd-standard', 'PRD-STANDARD'];
const scanDirs = ['README.md', 'docs', 'src', 'tests', 'scripts'];
function* files(path) {
  if (!existsSync(path)) return;
  const stat = readdirSync(path, { withFileTypes: true });
  for (const entry of stat) {
    const child = `${path}/${entry.name}`;
    if (entry.isDirectory()) yield* files(child);
    else yield child;
  }
}
const toScan = ['README.md'];
for (const dir of scanDirs.slice(1)) for (const f of files(dir)) toScan.push(f);
for (const file of toScan) {
  if (!/\.(md|ts|tsx|mjs|css|svg|dbml|mmd)$/.test(file)) continue;
  const text = readFileSync(file, 'utf8');
  for (const term of banned) {
    if (file === 'scripts/check-repo.mjs') continue;
    if (text.includes(term)) failures.push(`${file} contains banned term: ${term === '\u2014' ? 'em dash' : term}`);
  }
}

if (failures.length) {
  console.error('Repo check failed:');
  for (const f of failures) console.error(`- ${f}`);
  process.exit(1);
}
console.log(`Repo check passed: ${DOCS.length} documents linked, diagrams present, writing rules clean.`);
