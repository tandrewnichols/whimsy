#!/usr/bin/env node

import { Command } from 'commander';
import isPlainObject from 'lodash/isPlainObject.js';
import indefinite from 'indefinite';
import * as cli from '../lib/cli.js';
import whimsy from '../lib/whimsy.js';
import { get as getLists } from '../lib/words.js';
import pkg from '../package.json' with { type: 'json' };

const lists = getLists();
const toNumber = (value) => Number(value);

// `whimsy "The {{ noun }}"` fills a template. Subcommands below handle everything else.
// Positional options keep this -c separate from each subcommand's own -c.
const program = new Command()
  .name('whimsy')
  .version(pkg.version)
  .enablePositionalOptions()
  .argument('[template]', 'A sentence with {{ part of speech }} slots to fill')
  .option('-c, --count <count>', 'Generate multiple instances', toNumber)
  .action((template, options) => {
    if (template === undefined) {
      program.help();
    }

    cli.print(whimsy(template, options.count));
  });

program
  .command('add <type> <words...>')
  .description('Add a new word to the list of words')
  .action((type, words) => cli.add(type, words));

program
  .command('remove <type> <words...>')
  .alias('rm')
  .description('Remove a word from the list of words')
  .action((type, words) => cli.remove(type, words));

// One command per part of speech: `whimsy noun`, `whimsy pronoun personal`, …
for (const [ key, val ] of Object.entries(lists)) {
  const command = isPlainObject(val) ? `${key} [type]` : key;

  program
    .command(command)
    .description(`Generate ${indefinite(key)}`)
    .option('-c, --count <count>', 'Generate multiple instances', toNumber)
    .option('-f, --filter <filter>', 'Apply a transformation to the word', cli.collectFilters, [])
    .action(cli.writeResult(whimsy[key]));
}

program.parse();

export default program;
