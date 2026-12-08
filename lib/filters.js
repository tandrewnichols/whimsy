import pluralize from 'pluralize';
import conjugate from 'conjugate';
import indefinite from 'indefinite';
import { past, pastParticiple } from './past-tenses.js';
import upperFirst from 'lodash/upperFirst.js';

// Nouns in our list with no plural, which pluralize would turn into "pandemoniums" or "gravies".
// The pluralize filter leaves these alone. (Kept here rather than registered with pluralize,
// which would change it for every other package in an app.)
export const UNCOUNTABLE = new Set([
  'alimony',
  'cholesterol',
  'chicanery',
  'dandruff',
  'debauchery',
  'eggnog',
  'embezzlement',
  'fisticuffs',
  'flatulence',
  'gravy',
  'haggis',
  'horseradish',
  'indigestion',
  'jello',
  'kale',
  'malarkey',
  'mayhem',
  'melancholy',
  'okra',
  'pandemonium',
  'pilates',
  'sabotage',
  'sauerkraut',
  'seaweed',
  'shenanigans',
  'spam',
  'subterfuge',
  'tofu',
  'treason',
  'underpants',
  'villainy',
  'whimsy',
]);

// Every filter, by name. One plain object (not separate exports), because whimsy.register adds
// new filters to it, and the lists below say which ones run before a word is picked (pre)
// and which change the word after (post).
const filters = {
  preFilters: [ 'startsWith', 'endsWith', 'contains', 'matching', 'greaterThan', 'lessThan', 'include', 'exclude' ],
  postFilters: [ 'pluralize', 'capitalize', 'past', 'pastParticiple', 'conjugate', 'article', 'saveAs' ],
  _refs: {},

  // Default filter - do nothing
  noop: (word) => word,

  /*
   * Pre filters
   */

  startsWith: (letter, list) => list.filter((item) => item.startsWith(letter)),

  endsWith: (letter, list) => list.filter((item) => item.endsWith(letter)),

  contains: (letter, list) => list.filter((item) => item.includes(letter)),

  matching: (regex, list) => {
    const pattern = new RegExp(regex);

    return list.filter((item) => pattern.test(item));
  },

  greaterThan: (count, list) => list.filter((item) => item.length > count),

  lessThan: (count, list) => list.filter((item) => item.length < count),

  include: (extras, list) => list.concat(extras),

  // A word, or a list of them.
  exclude: (exclusions, list) => {
    const leaveOut = [ exclusions ].flat();

    return list.filter((item) => !leaveOut.includes(item));
  },

  /*
   * Post filters
   */

  pluralize: (word) => (UNCOUNTABLE.has(word) ? word : pluralize(word)),

  // Uppercases the first letter and leaves the rest alone ("iPod" → "IPod", not "Ipod").
  capitalize: upperFirst,

  past,

  pastParticiple,

  conjugate,

  // Puts "a" or "an" in front: "an owl", "a unicorn", "an hour".
  article: (word) => indefinite(word),

  saveAs: (key, val) => {
    filters._refs[key] = val;

    return val;
  },
};

export default filters;
