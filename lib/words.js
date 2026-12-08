import _ from 'lodash';
import lists from './parts-of-speech.json' with { type: 'json' };

// The word lists are stored as comma-separated strings (see parts-of-speech.json).
// Split them into arrays, in place, the first time they're needed.
export const parse = (obj) => {
  _.each(obj, (val, key) => {
    if (typeof val === 'string') {
      obj[key] = val.split(/\s*,\s*/g);
    } else {
      parse(obj[key]);
    }
  });

  return obj;
};

export const get = () => {
  const hasArrays = _.any(lists, (val) => val instanceof Array);

  if (hasArrays) {
    return lists;
  }

  return parse(lists);
};

// The reverse of parse, for writing the lists back to parts-of-speech.json.
export const stringify = (obj) => {
  _.each(obj, (val, key) => {
    if (val instanceof Array) {
      obj[key] = val.join(', ');
    } else {
      stringify(obj[key]);
    }
  });

  return JSON.stringify(obj, null, 2);
};
