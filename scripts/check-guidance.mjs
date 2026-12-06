import { readFileSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const [manifest, ...documents] = process.argv.slice(2);
const { scripts } = JSON.parse(readFileSync(manifest, 'utf8'));
const errors = [];

for (const document of documents) {
  const markdown = readFileSync(document, 'utf8');

  for (const [, target] of markdown.matchAll(/\]\(([^\s)]+)\)/g)) {
    if (/^[a-z][a-z\d+.-]*:|^\/\//i.test(target)) continue;
    const [path, fragment] = target.split('#', 2);
    const destination = path ? resolve(dirname(document), decodeURIComponent(path)) : document;
    if (!statSync(destination, { throwIfNoEntry: false })) {
      errors.push(`${document}: missing link target ${target}`);
      continue;
    }
    if (!fragment || !/\.md$/i.test(destination)) continue;

    const headings = [...readFileSync(destination, 'utf8').matchAll(/^#{1,6}\s+(.+)$/gm)];
    const anchors = headings.map(([, title]) =>
      title.toLowerCase().trim().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-')
    );
    if (!anchors.includes(decodeURIComponent(fragment))) {
      errors.push(`${document}: missing heading ${target}`);
    }
  }

  for (const [, script] of markdown.matchAll(/\x60npm\s+(?:run\s+([\w:-]+)|test\b)[^\x60]*\x60/g)) {
    const name = script ?? 'test';
    if (!Object.hasOwn(scripts, name)) errors.push(`${document}: unknown npm script ${name}`);
  }
}

if (errors.length > 0) {
  process.exitCode = 1;
  process.stderr.write(`${errors.join('\n')}\n`);
} else {
  process.stdout.write('Guidance links and npm scripts are valid.\n');
}
