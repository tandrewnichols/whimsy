import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';

const BIN = new URL('../bin/whimsy.js', import.meta.url).pathname;
const LISTS_FILE = new URL('../lib/parts-of-speech.json', import.meta.url);

// Read straight from the file, since add/remove change it. Lists with subtypes are flattened.
const readLists = () => {
  const raw = JSON.parse(fs.readFileSync(LISTS_FILE, 'utf8'));
  const split = (val) => (typeof val === 'string' ? val.split(/\s*,\s*/) : Object.values(val).flatMap(split));

  return Object.fromEntries(Object.entries(raw).map(([ key, val ]) => [ key, split(val) ]));
};

const run = (...args) => execFileSync('node', [ BIN, ...args ], { encoding: 'utf8' }).trim();
const lists = readLists();

describe('generating', () => {
  describe.each([ 'noun', 'verb', 'adjective', 'adverb', 'preposition', 'interjection', 'article', 'pronoun', 'conjunction' ])(
    '%s',
    (part) => {
      it('prints a word from its list', () => {
        expect(lists[part]).toContain(run(part));
      });

      it('prints several with --count', () => {
        expect(run(part, '-c', '2').split(/\s*,\s*/)).toHaveLength(2);
      });

      it('applies --filter', () => {
        const letter = lists[part][0][0];

        expect(run(part, '-f', 'capitalize', '--filter', `startsWith("${letter}")`)).toMatch(new RegExp(`^${letter.toUpperCase()}`));
      });
    },
  );

  it('prints from a subtype', () => {
    const raw = JSON.parse(fs.readFileSync(LISTS_FILE, 'utf8'));

    expect(raw.pronoun.personal.split(/\s*,\s*/)).toContain(run('pronoun', 'personal'));
    expect(run('pronoun', 'reflexive', '-f', 'capitalize', '--filter', 'startsWith("m")')).toBe('Myself');
  });

  it('fills a template', () => {
    const output = run('The {{ noun }}');

    expect(output).toMatch(/^The /);
    expect(lists.noun).toContain(output.replace('The ', ''));
  });

  it('fills a template several times with --count', () => {
    expect(run('The {{ noun }}', '-c', '2').split(/\s*,\s*/)).toHaveLength(2);
  });

  it('prints text with no slots as is', () => {
    expect(run('blah')).toBe('blah');
  });
});

describe('add and remove', () => {
  let original;

  beforeEach(() => {
    original = fs.readFileSync(LISTS_FILE, 'utf8');
  });

  afterEach(() => {
    fs.writeFileSync(LISTS_FILE, original);
  });

  it('adds words', () => {
    run('add', 'noun', 'blerg', 'foo');

    expect(readLists().noun).toEqual(expect.arrayContaining([ 'blerg', 'foo' ]));
  });

  it("doesn't add a word twice", () => {
    const existing = lists.noun[0];
    run('add', 'noun', existing);

    expect(readLists().noun.filter((noun) => noun === existing)).toHaveLength(1);
  });

  it('removes words', () => {
    const [ first, second ] = lists.noun;
    run('remove', 'noun', first, second);

    expect(readLists().noun).not.toEqual(expect.arrayContaining([ first ]));
    expect(readLists().noun).not.toEqual(expect.arrayContaining([ second ]));
  });
});
