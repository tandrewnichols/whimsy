import _ from 'lodash';
import { get as getLists } from './words.js';
import filters from './filters.js';

const lists = getLists();

// whimsy('The {{ noun }} will {{ verb }}') → "The parody will resolve". With num, an array of that many.
// The helpers below hang off whimsy itself and call each other through it, so they can be replaced.
const whimsy = (phrase, num = 1) => {
  const replacements = _.map(_.range(num), () => phrase.replace(/\{\{\s*(.*?)\s*\}\}/g, whimsy.interpolate));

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

  return _(rawFilters).map(_.trim).map(whimsy.parse).value();
};

whimsy.getFilterSets = (list) =>
  _.groupBy(list, (filter) => (filters.preFilters.indexOf(filter.name) > -1 ? 'preFilters' : 'postFilters'));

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

whimsy.applyFilters = (word, postFilters) => _.reduce(postFilters, whimsy.invokeFilter, word);

whimsy.invokeFilter = (current, filter) => {
  const params = _.clone(filter.params || []);
  params.push(current);

  return filters[filter.name].apply(filter, params);
};

whimsy.concat = (part, type) => part + (type ? `.${type}` : '');

whimsy.generate = (path, options, preFilters) => {
  if (_.isArray(options)) {
    preFilters = options;
    options = {};
  }

  options = options || {};
  options.count = options.count || 1;

  let list = _.clone(_.get(lists, path));

  if (_.isPlainObject(list)) {
    list = _(list).values().flatten().value();
  }

  list = _.reduce(preFilters, whimsy.invokeFilter, _.uniq(list));

  const items = _.reduce(
    _.range(options.count),
    (memo) => {
      const existing = _.get(whimsy.generated, path) || [];
      list = _.difference(list, existing);
      const word = whimsy.get(list);
      _.set(whimsy.generated, path, existing.concat(word));
      memo.push(word);

      return memo;
    },
    [],
  );

  if (items.length > 1) {
    return items;
  }

  return items[0];
};

whimsy.get = (list) => list[_.random(list.length - 1)];

whimsy.register = (name, filter, before) => {
  filters[name] = filter;
  (before ? filters.preFilters : filters.postFilters).push(name);
};

// whimsy.noun(), whimsy.verb('past'), whimsy.pronoun('personal', { count: 2 }), …
_.each(lists, (val, key) => {
  whimsy[key] = (subtype, opts) => {
    if (typeof subtype === 'object') {
      opts = subtype;
      subtype = null;
    }

    opts = opts || {};
    const appliedFilters = opts.filters ? whimsy.getFilterSets(opts.filters) : {};
    const type = whimsy.concat(key, subtype);
    const word = whimsy.generate(type, opts, appliedFilters.preFilters);

    return whimsy.applyFilters(word, appliedFilters.postFilters);
  };
});

export default whimsy;

// require('whimsy') from CommonJS gets the function itself.
export { whimsy as 'module.exports' };
