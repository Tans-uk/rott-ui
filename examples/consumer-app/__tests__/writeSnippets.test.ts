/**
 * Writes the code of every component page, in every state of its controls, to `.snippets/`, one
 * file each, for `yarn typecheck:examples` to compile against the library
 * (tsconfig.snippets.json). It writes only with WRITE_SNIPPETS=1: the full test run writes
 * nothing. Without it, it still builds every file, so a page whose code cannot be built fails here.
 *
 * @format
 */

import fs from 'fs';
import path from 'path';

import * as library from '@tansuk/rott-ui';

import { registry } from '../src/features/components/registry';
import { states, type ComponentPage } from '../src/features/components/types';

const FOLDER = path.join(__dirname, '..', '.snippets');

const exported = new Set(Object.keys(library));

/** The library's exports that the code and its setup name. */
const libraryNames = (text: string) =>
  [...new Set(text.match(/[A-Za-z_$][\w$]*/g) ?? [])]
    .filter(word => exported.has(word))
    .sort();

/** A file name from a page and a state: `Input.type-default-multiline.tsx`. */
const fileName = (page: string, title: string) =>
  `${page}.${title.replace(/[^A-Za-z0-9]+/g, '-').replace(/-$/, '')}.tsx`;

/**
 * One snippet: the imports, the setup at the top level, and the code as the body of a function,
 * where both an element and a statement such as `Modal.showModal(...)` compile.
 */
function snippet(page: ComponentPage<object>, title: string, code: string) {
  const names = libraryNames(`${page.setup ?? ''}\n${code}`);

  return [
    `// The ${page.name} page, ${title}. Written by __tests__/writeSnippets.test.ts; do not edit.`,
    "import React from 'react';",
    names.length > 0
      ? `import { ${names.join(', ')} } from '@tansuk/rott-ui';`
      : '',
    '',
    page.setup ?? '',
    '',
    'export function Snippet() {',
    code,
    '}',
    '',
  ].join('\n');
}

const files = (registry as ComponentPage<object>[]).flatMap(page =>
  states(page).map(({ title, state }) => ({
    name: fileName(page.name, title),
    text: snippet(page, title, page.code(state)),
  })),
);

it('builds one snippet per page and state, each importing what its code names', () => {
  expect(files.length).toBeGreaterThan(registry.length);
  expect(new Set(files.map(file => file.name)).size).toBe(files.length);
  for (const file of files) {
    expect(file.text).toMatch(/from '@tansuk\/rott-ui';/);
  }

  if (process.env.WRITE_SNIPPETS === '1') {
    // Stale files from a renamed page or state would be checked too.
    fs.rmSync(FOLDER, { recursive: true, force: true });
    fs.mkdirSync(FOLDER, { recursive: true });
    for (const file of files) {
      fs.writeFileSync(path.join(FOLDER, file.name), file.text);
    }
    // The type check passes on an empty folder (rott.config.ts keeps the program non-empty), so a
    // write that went wrong would go unseen there.
    expect(
      fs
        .readdirSync(FOLDER)
        .filter(name => name.endsWith('.tsx'))
        .sort(),
    ).toEqual(files.map(file => file.name).sort());
  }
});
