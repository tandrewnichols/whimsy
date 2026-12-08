import { describe, it, expect } from 'vitest';
import { get as getLists } from '../lib/words.js';
import { UNCOUNTABLE } from '../lib/filters.js';

// Every list, by name: "noun", "pronoun.personal", …
const walk = (obj, path = []) =>
  Object.entries(obj).flatMap(([ key, val ]) => (Array.isArray(val) ? [ [ [ ...path, key ].join('.'), val ] ] : walk(val, [ ...path, key ])));

it('only lists uncountable nouns that are in the noun list', () => {
  expect([ ...UNCOUNTABLE ].filter((word) => !getLists().noun.includes(word))).toEqual([]);
});

describe.each(walk(getLists()))('%s', (name, list) => {
  it('has no repeats', () => {
    expect(list.filter((word, i) => list.indexOf(word) !== i)).toEqual([]);
  });

  it('has no blanks or stray spaces', () => {
    expect(list.filter((word) => !word || word !== word.trim() || /\s{2,}/.test(word))).toEqual([]);
  });
});
