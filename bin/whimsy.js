#!/usr/bin/env node

import program from 'commander';
import isPlainObject from 'lodash/isPlainObject.js';
import indefinite from 'indefinite';
import * as cli from '../lib/cli.js';
import whimsy from '../lib/whimsy.js';
import { get as getLists } from '../lib/words.js';
import pkg from '../package.json' with { type: 'json' };

const lists = getLists();

program.version = pkg.version;
program.name = 'whimsy';
program.setMaxListeners(20);

program
  .command('add <type> <words...>')
  .description('Add a new word to the list of words')
  .action(cli.add);

program
  .command('remove <type> <words...>')
  .alias('rm')
  .description('Remove a word from the list of words')
  .action(cli.remove);

for (const [key, val] of Object.entries(lists)) {
  const command = isPlainObject(val) ? `${key} [type]` : key;
  program
    .command(command)
    .description(`Generate ${indefinite(key)}`)
    .option('-c, --count [count]', 'Generate multiple instances', Number)
    .option('-f, --filter [filter]', 'Apply a transformation to the word', cli.collectFilters)
    .action(cli.writeResult(whimsy[key]));
}

// Only add this command if the arguments to the script don't match any
// of the commands above so that this command doesn't overwrite the
// more specific "count" options above.
const ranAsWhimsy = process.argv[1].split('/').pop().indexOf('whimsy') > -1;

if (ranAsWhimsy && !program.commands.some((command) => command._name === process.argv[2])) {
  program
    .option('-c, --count [count]', 'Generate multiple instances', Number)
    .command('*')
    .description('Generate a sentence of interpolation')
    .action((pattern, options) => {
      cli.writeResult(whimsy)(pattern, options.parent.count);
    });
}

program.parse(process.argv);

export default program;
