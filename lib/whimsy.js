import get from 'lodash/get.js';
import set from 'lodash/set.js';
import groupBy from 'lodash/groupBy.js';
import isPlainObject from 'lodash/isPlainObject.js';
import { get as getLists } from './words.js';
import filters from './filters.js';

const lists = getLists();

// whimsy('The {{ noun }} will {{ verb }}') → "The parody will resolve". With num, an array of that many.
// The helpers below hang off whimsy itself and call each other through it, so they can be replaced.
const whimsy = (phrase, num = 1) => {
  const replacements = Array.from({ length: num }, () => phrase.replace(/\{\{\s*(.*?)\s*\}\}/g, whimsy.interpolate));

  if (replacements.length === 1) {
    return replacements[0];
  }

  return replacements;
};

whimsy.generated = [];

whimsy.interpolate = (original, match) => {
  const context = {
    match: match.trim(),
  };
  const appliedFilters = whimsy.getFilterSets(whimsy.makeFilters(context));
  const word = filters._refs[context.match] || whimsy.generate(context.match.trim(), appliedFilters.preFilters);

  return whimsy.applyFilters(word, appliedFilters.postFilters);
};

whimsy.makeFilters = (context) => {
  const parts = context.match.split('|');
  const rawFilters = parts.slice(1);
  context.match = parts[0].trim();

  return rawFilters.map((filter) => whimsy.parse(filter.trim()));
};

whimsy.getFilterSets = (list) =>
  groupBy(list, (filter) => (filters.preFilters.includes(filter.name) ? 'preFilters' : 'postFilters'));

whimsy.parse = (filter) => {
  const invocation = filter.split('(');
  const func = {
    name: invocation[0],
    params: [],
  };

  if (invocation[1]) {
    const rawArgs = invocation[1].split(')')[0];
    const regex = /(\[(.*?)\])|(\{(.*?)\})|(["'](.*?)["'])|(\d+)/g;
    let match;

    while ((match = regex.exec(rawArgs)) !== null) {
      if (match[1] || match[3]) {
        // match[1] is anything inside [], match[3] anything inside {}: parse them into arrays/objects
        func.params.push(JSON.parse(match[1] || match[3]));
      } else if (match[7]) {
        // match[7] is numbers: make them real numbers instead of strings
        func.params.push(Number(match[7]));
      } else {
        // match[6] is strings: push as is
        func.params.push(match[6]);
      }
    }
  }

  if (typeof filters[func.name] !== 'function') {
    func.name = 'noop';
  }

  return func;
};

whimsy.applyFilters = (word, postFilters = []) => postFilters.reduce(whimsy.invokeFilter, word);

whimsy.invokeFilter = (current, filter) => filters[filter.name].apply(filter, [ ...(filter.params || []), current ]);

whimsy.concat = (part, type) => part + (type ? `.${type}` : '');

whimsy.generate = (path, options, preFilters = []) => {
  if (Array.isArray(options)) {
    preFilters = options;
    options = {};
  }

  options = options || {};
  options.count = options.count || 1;

  let list = get(lists, path);

  if (isPlainObject(list)) {
    list = Object.values(list).flat();
  }

  list = preFilters.reduce(whimsy.invokeFilter, [ ...new Set(list) ]);

  // whimsy.generated remembers the words each list has given out, so they don't repeat.
  // Once a list has given out every word, it starts over.
  const items = Array.from({ length: options.count }, () => {
    let used = get(whimsy.generated, path) || [];
    let fresh = list.filter((word) => !used.includes(word));

    if (!fresh.length) {
      used = [];
      fresh = list;
    }

    const word = whimsy.get(fresh);
    set(whimsy.generated, path, used.concat(word));

    return word;
  });

  if (items.length > 1) {
    return items;
  }

  return items[0];
};

whimsy.get = (list) => list[Math.floor(Math.random() * list.length)];

whimsy.register = (name, filter, before) => {
  filters[name] = filter;
  (before ? filters.preFilters : filters.postFilters).push(name);
};

// whimsy.noun(), whimsy.verb('past'), whimsy.pronoun('personal', { count: 2 }), …
for (const key of Object.keys(lists)) {
  whimsy[key] = (subtype, opts) => {
    if (typeof subtype === 'object') {
      opts = subtype;
      subtype = null;
    }

    opts = opts || {};
    const appliedFilters = opts.filters ? whimsy.getFilterSets(opts.filters) : {};
    const type = whimsy.concat(key, subtype);
    const generated = whimsy.generate(type, opts, appliedFilters.preFilters);
    const transform = (word) => whimsy.applyFilters(word, appliedFilters.postFilters);

    // With a count, generate gives an array: transform each word.
    return Array.isArray(generated) ? generated.map(transform) : transform(generated);
  };
}

export default whimsy;

// require('whimsy') from CommonJS gets the function itself.
export { whimsy as 'module.exports' };
