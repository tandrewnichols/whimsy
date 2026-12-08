import pluralize from 'pluralize';
import tensify from 'tensify';
import conjugate from 'conjugate';
import _ from 'lodash';

// Every filter, by name. One plain object (not separate exports), because whimsy.register adds
// new filters to it, and the lists below say which ones run before a word is picked (pre)
// and which change the word after (post).
const filters = {
  preFilters: ['startsWith', 'endsWith', 'contains', 'matching', 'greaterThan', 'lessThan', 'include', 'exclude'],
  postFilters: ['pluralize', 'capitalize', 'past', 'pastParticiple', 'conjugate', 'saveAs'],
  _refs: {},

  // Default filter - do nothing
  noop: (word) => word,

  /*
   * Pre filters
   */

  startsWith: (letter, list) => _.filter(list, (item) => _.startsWith(item, letter)),

  endsWith: (letter, list) => _.filter(list, (item) => _.endsWith(item, letter)),

  contains: (letter, list) => _.filter(list, (item) => _.contains(item, letter)),

  matching: (regex, list) => {
    const pattern = new RegExp(regex);

    return _.filter(list, (item) => pattern.test(item));
  },

  greaterThan: (count, list) => _.filter(list, (item) => item.length > count),

  lessThan: (count, list) => _.filter(list, (item) => item.length < count),

  include: (extras, list) => list.concat(extras),

  exclude: (exclusions, list) => {
    if (typeof exclusions === 'string') {
      return _.without(list, exclusions);
    }

    return _.difference(list, exclusions);
  },

  /*
   * Post filters
   */

  pluralize: (word) => pluralize(word),

  capitalize: _.capitalize,

  past: (verb) => tensify(verb).past,

  pastParticiple: (verb) => tensify(verb).past_participle,

  conjugate,

  saveAs: (key, val) => {
    filters._refs[key] = val;

    return val;
  },
};

export default filters;
