import { describe, it, expect, afterEach } from 'vitest';
import upperFirst from 'lodash/upperFirst.js';
import whimsy from '../lib/whimsy.js';
import { get as getLists } from '../lib/words.js';

const lists = getLists();
const flat = (list) => Object.values(list).flat();

afterEach(() => {
  whimsy.generated = [];
});

describe('a part of speech as a function', () => {
  describe.each([ 'noun', 'verb', 'adjective', 'adverb', 'preposition', 'interjection', 'article' ])('.%s', (part) => {
    it('picks a word from its list', () => {
      expect(lists[part]).toContain(whimsy[part]());
    });

    it('picks several with a count', () => {
      const words = whimsy[part]({ count: 2 });

      expect(words).toHaveLength(2);
      words.forEach((word) => expect(lists[part]).toContain(word));
    });

    it('applies filters to each word with a count', () => {
      const words = whimsy[part]({ count: 2, filters: [ { name: 'capitalize' } ] });

      expect(words).toHaveLength(2);
      words.forEach((word) => expect(lists[part]).toContain(word[0].toLowerCase() + word.slice(1)));
    });

    it('applies filters', () => {
      const letter = lists[part][0][0];
      const word = whimsy[part]({ filters: [ { name: 'capitalize' }, { name: 'startsWith', params: [ letter ] } ] });

      expect(word[0]).toBe(letter.toUpperCase());
      expect(lists[part]).toContain(word.toLowerCase());
    });
  });

  describe.each([ 'pronoun', 'conjunction' ])('.%s (has subtypes)', (part) => {
    it('picks from any subtype', () => {
      expect(flat(lists[part])).toContain(whimsy[part]());
    });

    it('picks from one subtype', () => {
      const subtype = Object.keys(lists[part])[0];

      expect(lists[part][subtype]).toContain(whimsy[part](subtype));
    });

    it('picks several with a count', () => {
      expect(whimsy[part]({ count: 2 })).toHaveLength(2);
    });
  });

  it('applies filters to a subtype', () => {
    const word = whimsy.pronoun('reflexive', { filters: [ { name: 'capitalize' }, { name: 'startsWith', params: [ 'm' ] } ] });

    expect(word).toBe('Myself');
  });
});

describe('whimsy(template)', () => {
  it('fills each slot from its list', () => {
    const [ adjective, noun ] = whimsy('{{ adjective }}-{{ noun }}').split('-');

    expect(lists.adjective).toContain(adjective);
    expect(lists.noun).toContain(noun);
  });

  it("doesn't repeat a word in one template", () => {
    const [ first, second ] = whimsy('{{ noun }}-{{ noun }}').split('-');

    expect(first).not.toBe(second);
  });

  it('starts a list over once every word has been used', () => {
    const articles = whimsy('{{ article }} {{ article }} {{ article }} {{ article }} {{ article }}').split(' ');

    expect(new Set(articles.slice(0, 3)).size).toBe(3);
    articles.forEach((word) => expect(lists.article).toContain(word));
  });

  it('never runs out, however many times it is called', () => {
    const nouns = Array.from({ length: lists.noun.length * 3 }, () => whimsy('{{ noun }}'));

    nouns.forEach((noun) => expect(lists.noun).toContain(noun));
  });

  it('fills a nested list', () => {
    expect(lists.conjunction.correlative).toContain(whimsy('{{ conjunction.correlative }}'));
  });

  it('returns several with a count', () => {
    expect(whimsy('{{ noun }}', 5)).toHaveLength(5);
  });

  describe('pre filters narrow the list', () => {
    it.each([
      [ 'startsWith("a")', (w) => w.startsWith('a') ],
      [ 'endsWith("t")', (w) => w.endsWith('t') ],
      [ 'contains("u")', (w) => w.includes('u') ],
      [ 'matching("[aeiou]{2,}")', (w) => /[aeiou]{2,}/.test(w) ],
      [ 'greaterThan(5)', (w) => w.length > 5 ],
      [ 'lessThan(4)', (w) => w.length < 4 ],
    ])('%s', (filter, holds) => {
      const word = whimsy(`{{ noun | ${filter} }}`);

      expect(lists.noun).toContain(word);
      expect(holds(word)).toBe(true);
    });

    it.each([ '"foo"', '["foo"]' ])('include(%s) adds words', (extras) => {
      expect(whimsy(`{{ article | exclude(["a", "an", "the"]) | include(${extras}) }}`)).toBe('foo');
    });

    it('exclude leaves words out', () => {
      expect(whimsy('{{ article | exclude(["a", "an"]) }}')).toBe('the');
    });
  });

  describe('post filters change the word', () => {
    it('pluralize', () => {
      expect(whimsy('{{ noun | include("fire") | matching("^fire$") | pluralize }}')).toBe('fires');
    });

    it.each([ 'pandemonium', 'gravy', 'shenanigans' ])('pluralize leaves %s alone (no plural)', (word) => {
      expect(whimsy(`{{ noun | matching("^${word}$") | pluralize }}`)).toBe(word);
    });

    it('capitalize', () => {
      expect(whimsy('{{ noun | include("fire") | matching("^fire$") | capitalize }}')).toBe('Fire');
    });

    it.each([
      [ 'past', 'finagled' ],
      [ 'pastParticiple', 'finagled' ],
      [ 'conjugate("he")', 'finagles' ],
    ])('%s', (filter, expected) => {
      expect(whimsy(`{{ verb | matching("^finagle$") | ${filter} }}`)).toBe(expected);
    });

    it('saveAs reuses a word, with or without more filters', () => {
      const [ word, again, capitalized ] = whimsy('{{ noun | saveAs("blah") }}|{{ blah }}|{{ blah | capitalize }}').split('|');

      expect(again).toBe(word);
      expect(capitalized).toBe(upperFirst(word));
    });

    it.each([
      [ 'owl', 'an owl' ],
      [ 'unicorn', 'a unicorn' ],
      [ 'hour', 'an hour' ],
    ])('article: %s → %s', (word, expected) => {
      expect(whimsy(`{{ noun | include("${word}") | matching("^${word}$") | article }}`)).toBe(expected);
    });

    it('article works after other filters', () => {
      expect(whimsy('{{ noun | include("owl") | matching("^owl$") | capitalize | article }}')).toBe('an Owl');
    });

    it('capitalize only changes the first letter', () => {
      expect(whimsy('{{ noun | exclude(["fire"]) | include("iPod") | matching("^iPod$") | capitalize }}')).toBe('IPod');
    });
  });

  it('runs pre filters before post filters, whatever the order', () => {
    expect(whimsy('{{ noun | capitalize | startsWith("s") }}')).toMatch(/^S/);
  });

  describe('register', () => {
    it('adds a post filter', () => {
      whimsy.register('reverse', (word) => word.split('').reverse().join(''));

      expect(whimsy('{{ article | exclude(["a", "an"]) | reverse }}')).toBe('eht');
    });

    it('adds a pre filter, with or without arguments', () => {
      whimsy.register('onlyThe', (list) => list.filter((word) => word === 'the'), true);
      whimsy.register('only', (keep, list) => list.filter((word) => word === keep), true);

      expect(whimsy('{{ article | onlyThe }}')).toBe('the');
      expect(whimsy('{{ article | only("an") }}')).toBe('an');
    });
  });
});
