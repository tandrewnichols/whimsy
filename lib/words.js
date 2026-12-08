import lists from './parts-of-speech.json' with { type: 'json' };

// The word lists are stored as comma-separated strings (see parts-of-speech.json).
// Split them into arrays, in place, the first time they're needed.
export const parse = (obj) => {
  for (const [ key, val ] of Object.entries(obj)) {
    if (typeof val === 'string') {
      obj[key] = val.split(/\s*,\s*/g);
    } else {
      parse(val);
    }
  }

  return obj;
};

export const get = () => {
  const hasArrays = Object.values(lists).some((val) => Array.isArray(val));

  if (hasArrays) {
    return lists;
  }

  return parse(lists);
};

// The reverse of parse, for writing the lists back to parts-of-speech.json.
export const stringify = (obj) => {
  for (const [ key, val ] of Object.entries(obj)) {
    if (Array.isArray(val)) {
      obj[key] = val.join(', ');
    } else {
      stringify(val);
    }
  }

  return JSON.stringify(obj, null, 2);
};
