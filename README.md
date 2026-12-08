[![CI](https://github.com/tandrewnichols/whimsy/actions/workflows/ci.yml/badge.svg)](https://github.com/tandrewnichols/whimsy/actions/workflows/ci.yml) [![npm](https://img.shields.io/npm/v/whimsy.svg)](https://npmjs.org/package/whimsy) [![downloads](https://img.shields.io/npm/dm/whimsy.svg)](https://npmjs.org/package/whimsy)

# whimsy

Generate random words to add a touch of whimsy to your code.

## Installation

`npm install whimsy`

Whimsy needs Node 22.12 or later. It's an ES module, and on those versions `require` works too:

```js
import whimsy from 'whimsy';
// or
const whimsy = require('whimsy');
```

Bundlers (Vite, webpack, esbuild) can use it in the browser as is.

## Summary

Whimsy is a little bit like a programmatic mad lib. It will generate random words based on the part of speech you give it. But it does a lot more, including filtering the list of words (e.g. only words starting with "s" or only _reflexive_ pronouns), transforming the word selected (e.g. capitalizing and conjugating), and saving words to apply them again later.

The lists have about 370 nouns, 670 verbs, 460 adjectives, and 320 adverbs, plus fairly complete lists of pronouns, prepositions, conjunctions, interjections, and articles. The goal isn't really to have a complete dictionary encompassing every word in the English language so much as to provide, as the name suggests, a little _whimsy_, so the nouns and adjectives lean toward the funny (capybaras, timeshares, and things that are gelatinous or overcaffeinated). I'll be adding to these lists over time, but don't expect them to ever be definitive lists. If there are words you would like to see added, feel free to open an issue or a pull request (check out the [add](#add) binary command for an easy way to do this). Edgy is fine; lewd isn't. You can always [add](#add) words to your own local copy or fork this if you want words like that.

Whimsy doesn't repeat a word until it has used every word in that list, so a sentence with two `{{ noun }}`s gets two different nouns.

## Usage

Whimsy replaces mustache style interpolation patterns with random words, e.g. `{{ noun }}` generates a random noun. Whimsy is not smart, however. It can't pick words that make sense given the context around them. It just picks random ones from the list. There are three ways to use whimsy:

### 1. Via the exported function

##### With interpolation

The main way to use `whimsy` is to call it with a string with patterns to replace.

```js
import whimsy from 'whimsy';

const phrase = whimsy('The {{ noun }} will {{ verb }}');
console.log(phrase); // Ex. The parody will resolve
```

##### With subtypes

If you need (slightly) more fine-grained control over the output, you can specify a subtype of the part of speech. Not all parts of speech have subtypes. At the moment, pronouns have the possible subtypes personal, relative, demonstrative, indefinite, reflexive, interrogative, and possessive; and conjunctions have the possible subtypes coordinating, subordinating, and correlative. If you don't know what these things mean, you can either look them up or have a look at `lib/parts-of-speech.json` to see what kind of words are in each category. Eventually, there will be more subtypes available. For instance, verbs will eventually be broken into transitive and intransitive and nouns will have various categories like foods, colors, and proper names (so that you could say `whimsy('For the love of {{ noun.proper }}!')` and get "For the love of Robin Williams!" or such).

To add a subtype, just use dot-notation in your interpolation:

```js
whimsy('{{ pronoun.personal }} is a {{ noun }}');
```

##### With filters and transformers

You can also apply filters and transformers to a `whimsy` sentence. Filters and transformers are all accessed by using the pipe character (`|`). Filters narrow the list of words from which a random word is selected, while transformers function on the word itself after it is chosen.

```js
// A filter
whimsy('{{ noun | startsWith("a") }}'); // Will return a noun that start with the letter "a"

// A transformer
whimsy('{{ noun | capitalize }}'); // Will return a capitalized noun
```

You can also combine filters and transformers (as many as you want and in any order - whimsy will figure it out).

```js
// Here, startsWith and endsWith will be applied first, followed by
// capitalize. A possible result of this phrase is "Apple."
whimsy('{{ noun | startsWith("a") | capitalize | endsWith("e") }}');
```

The available filters are:

* `startsWith(letter)` - Include only words beginning with `letter`.
* `endsWith(letter)` - Include only words ending with `letter`.
* `contains(substring)` - Include only words containing `substring`.
* `matching(regex)` - Include only words matching `regex`.
* `greaterThan(number)` - Include only words longer than `number` letters.
* `lessThan(number)` - Include only words shorter than `number` letters.
* `include(words)` - Extra words to include in the random calculation that aren't normally in the list. A word, or a list of them: `include("foo")` or `include(["foo", "bar"])`.
* `exclude(words)` - Words in the list to leave out. A word or a list, like `include`.

The available transformations are:

* `pluralize()` - Pluralize the chosen word. Nouns with no plural ("mayhem", "gravy") stay as they are.
* `capitalize()` - Capitalize the first letter of the chosen word, leaving the rest alone ("iPod" becomes "IPod").
* `article()` - Put "a" or "an" in front of the chosen word, e.g. `{{ adjective | article }} {{ noun }}` gives "an imaginary swan."
* `past()` - Conjugate the chosen word to the past tense. Note that this only makes sense for verbs, but there's nothing preventing you from doing this with any word. I.e. `{{ noun | past }}` wouldn't throw an error and could return something nonsensical like "gnomed" . . . which may or may not be okay (like if you're writing a [Ulysses](https://en.wikipedia.org/wiki/Ulysses_(novel))-esque novel).
* `pastParticiple()` - Conjugate the chosen word to the past participle.
* `conjugate(pronoun)` - Conjugate the chosen word based on the point of view (e.g. I run/you run/he runs).
* `saveAs(key)` - Store the word generated to use again later, e.g. `Fast {{ noun | saveAs("a") }} is the best {{ a }}`

##### Custom filters

Additionally, you can register your own filters. For example, if you wanted to reverse the chosen word (for some bizarre reason):

```js
whimsy.register('reverse', (word) => word.split('').reverse().join(''));
whimsy('{{ noun | reverse }}');
```

That registers a transformation, which gets the chosen word. To register a filter instead, which gets the whole list before a word is chosen (after any arguments from the template), pass `true` as the third argument:

```js
whimsy.register('shorterThan', (length, list) => list.filter((word) => word.length < length), true);
whimsy('{{ noun | shorterThan(5) }}');
```

### 2. Via the whimsy API

##### Parts of speech

In addition to calling whimsy directly, you have access to a few lower level APIs that are useful. Most notably, each part of speech is a function on the whimsy object, so you do the following:

```js
whimsy.noun();
whimsy.pronoun();
whimsy.pronoun('reflexive');
```

These will return you a single word of the part of speech you specify, but you can generate multiple words by passing the `count` option:

```js
whimsy.noun({ count: 2 }); // Generates an array of 2 nouns
whimsy.pronoun('reflexive', { count: 2 });
```

Furthermore, you can pass filters to these part-of-speech functions with the `filters` option: an array of objects, where each object has a `name` (the filter to apply) and optional `params` (arguments to apply to the filter function).

```js
whimsy.noun({ filters: [{ name: 'capitalize' }] }); // Generates a capitalized noun
whimsy.noun({ count: 2, filters: [{ name: 'capitalize' }] }); // Generates two capitalized nouns
whimsy.noun({ filters: [{ name: 'startsWith', params: ['a'] }, { name: 'capitalize' }] }); // Generates a capitalized noun starting with "a"
whimsy.pronoun('reflexive', { filters: [{ name: 'capitalize' }] });
```

##### .generate()

`.generate` is the first function called by the part-of-speech functions, so you can call it directly if you want. The only required parameter to the `.generate` function is the part of speech, so calling it can be as simple as

```js
whimsy.generate('pronoun.reflexive');
```

It takes a count, and filters that narrow the list before a word is chosen (like `startsWith`). Transformations like `capitalize` aren't applied here; use the part-of-speech functions for those.

```js
whimsy.generate('noun', { count: 2 }); // "count" is the only option at the moment
whimsy.generate('verb', [{ name: 'startsWith', params: ['s'] }]);
whimsy.generate('noun', { count: 4 }, [{ name: 'lessThan', params: [5] }]);
```

##### Internal API

Additionally, all of the internal methods on whimsy are accessible, so you could do some things yourself if you wanted to. Something like:

```js
const list = ['a', 'list', 'of', 'random', 'word'];
const word = whimsy.get(list); // Returns a random word from a list
const processedWord = whimsy.applyFilters(word, [{ name: 'capitalize' }, { name: 'saveAs', params: ['foo'] }]); // Runs the word through the filters supplied
```

These are all undocumented methods as they're not really intended for direct consumption, but the enterprising developer who spends some time looking at the code and the tests might find some interesting uses for them.

### 3. Via the whimsy binary

If you install whimsy globally (`npm install -g whimsy`), you can also use it via the command line.

##### whimsy

The `whimsy` command by itself is similar to calling `whimsy` as a function:

```bash
>> whimsy "The {{ noun | pluralize }} were left {{ preposition }} the {{ noun }}"
```

As you can see, filters work exactly like the do in the `whimsy` function.

##### parts of speech

Whimsy also has subcommands for each part of speech, so you can do things like:

```bash
>> whimsy noun
```

and

```bash
>> whimsy pronoun personal
```

Additionally, you can pass a count via the `--count/-c` option and filters via the `--filter/-f` option.

```bash
>> whimsy verb -c 2 -f 'conjugate("he")'
```

##### add

Additionally, you can add new words to the whimsy dictionary via the `add` command. The syntax is `whimsy add type words...`.

```bash
>> whimsy add noun foo bar
```

Whimsy will not add duplicate words, so you don't have to worry about whether words are already in the dictionary.

##### remove

Conversely, you can remove words from the whimsy dictionary via the `remove` command. The syntax is `whimsy remove type words...`.

```bash
>> whimsy remove noun foo bar
```

## Contributing

Please see [the contribution guidelines](CONTRIBUTING.md).
