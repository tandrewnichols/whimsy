import fs from 'node:fs';
import get from 'lodash/get.js';
import set from 'lodash/set.js';
import chalk from 'chalk';
import pluralize from 'pluralize';
import block from 'log-block';
import whimsy from './whimsy.js';
import { get as getLists, stringify } from './words.js';

const lists = getLists();
const LISTS_FILE = new URL('./parts-of-speech.json', import.meta.url);

// Change one word list and save it back to parts-of-speech.json. listBuilder gets the current
// list and returns the new one; action ("added" / "removed") is for the summary.
export const _action = (type, action, listBuilder) => {
  const list = get(lists, type);
  const newList = listBuilder(list);

  if (newList.length === list.length) {
    block(chalk.red(0), pluralize(type, 0), action);

    return;
  }

  set(lists, type, newList);
  fs.writeFile(LISTS_FILE, stringify(lists), { encoding: 'utf8' }, () => {
    const count = action === 'added' ? newList.length - list.length : list.length - newList.length;
    const singular = type.split('.').shift();
    block(chalk.green(count), pluralize(singular, count), action);
  });
};

export const add = (type, additions) => {
  _action(type, 'added', (list) => [ ...new Set([ ...list, ...additions ]) ]);
};

export const remove = (type, removals) => {
  _action(type, 'removed', (list) => list.filter((word) => !removals.includes(word)));
};

// Prints one result, or several separated by commas.
export const print = (result) => {
  console.log(Array.isArray(result) ? result.join(', ') : result);
};

// Wraps a part of speech (whimsy.noun, whimsy.pronoun, …) as a command action. Commander calls
// actions with the command's arguments (e.g. a subtype), then its options, then the command.
export const writeResult =
  (fn) =>
  (...args) => {
    const [ options ] = args.splice(-2, 2);
    print(fn(...args, { count: options.count, filters: options.filter }));
  };

// Collects repeated --filter options into a list of parsed filters.
export const collectFilters = (val, memo = []) => {
  memo.push(whimsy.parse(val));

  return memo;
};
