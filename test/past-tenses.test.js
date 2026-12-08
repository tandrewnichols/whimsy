import { describe, it, expect } from 'vitest';
import { CORRECTIONS, past, pastParticiple } from '../lib/past-tenses.js';
import { get as getLists } from '../lib/words.js';

const verbs = getLists().verb;

// Verbs whose last syllable is stressed, so doubling the consonant is right.
const DOUBLES = [
  'confer',
  'control',
  'debug',
  'defer',
  'diagram',
  'lollygag',
  'log',
  'map',
  'nod',
  'program',
  'refer',
  'remit',
  'scan',
  'strip',
  'submit',
  'transfer',
  'transmit',
];

describe('past tenses', () => {
  it.each(verbs)('%s has a past tense and a past participle', (verb) => {
    expect(past(verb)).toMatch(/^[a-z-]+$/);
    expect(pastParticiple(verb)).toMatch(/^[a-z-]+$/);
  });

  // A new verb that fails here needs a decision: add it to DOUBLES, or to CORRECTIONS.
  it('only doubles the last consonant where English does', () => {
    const doubled = verbs.filter((verb) => past(verb) === `${verb}${verb.at(-1)}ed`);

    expect(doubled.sort()).toEqual([ ...DOUBLES ].sort());
  });

  it('only corrects verbs that are in the list', () => {
    expect(Object.keys(CORRECTIONS).filter((verb) => !verbs.includes(verb))).toEqual([]);
  });

  it.each([
    [ 'open', 'opened', 'opened' ],
    [ 'travel', 'traveled', 'traveled' ],
    [ 'oversee', 'oversaw', 'overseen' ],
    [ 'found', 'founded', 'founded' ],
    [ 'lollygag', 'lollygagged', 'lollygagged' ],
    [ 'write', 'wrote', 'written' ],
  ])('%s → %s / %s', (verb, simplePast, participle) => {
    expect(past(verb)).toBe(simplePast);
    expect(pastParticiple(verb)).toBe(participle);
  });
});
