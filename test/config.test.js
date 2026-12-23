import config from '@eng618/prettier-config';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { format, resolveConfig } from 'prettier';

test('the public export matches the config used by the CLI', async () => {
  const { overrides, ...defaults } = config;
  assert.deepEqual(await resolveConfig('example.js'), defaults);
});

const examples = [
  {
    filepath: 'example.tsx',
    input: 'import { unused, used } from "lib"; if (used) used(<div className="p-4 flex" />)',
    expected: `import { used } from 'lib';
if (used) {
  used(<div className="flex p-4" />);
}
`,
  },
  {
    filepath: 'package.json',
    input: '{"version":"1.0.0","name":"demo"}',
    expected: '{\n  "name": "demo",\n  "version": "1.0.0"\n}\n',
  },
  { filepath: 'data.json', input: '[\n1,2,3]', expected: '[\n  1,\n  2,\n  3\n]\n' },
  { filepath: 'example.sh', input: 'if true;then echo ok;fi', expected: 'if true; then echo ok; fi\n' },
  { filepath: 'query.sql', input: 'select id from users', expected: 'select\n  id\nfrom\n  users\n' },
  {
    filepath: 'schema.prisma',
    input: 'model User {\nid Int @id\nname String\n}',
    expected: 'model User {\n  id   Int    @id\n  name String\n}\n',
  },
  { filepath: 'example.yaml', input: "key: 'true'", expected: 'key: "true"\n' },
  { filepath: 'example.hbs', input: '<div class=foo>{{name}}</div>', expected: '<div class="foo">{{name}}</div>\n' },
  { filepath: 'CHANGELOG.md', input: '#   Hello', expected: '#   Hello' },
];

for (const { filepath, input, expected } of examples) {
  test(filepath, async () => {
    const options = { ...(await resolveConfig(filepath)), filepath };
    const output = await format(input, options);
    assert.equal(output, expected);
    assert.equal(await format(output, options), output, 'Formatting twice should leave the output unchanged');
  });
}
