import tensify from 'tensify';

// Verbs in our list that tensify gets wrong. A string is both the past tense and the past
// participle; a pair is [past, participle].
//
// tensify doubles the last consonant of any word ending in vowel + consonant ("openned"), but
// English only does that when the last syllable is stressed (stopped, but opened). It also
// misses irregular verbs inside compounds (oversee, undertake), and takes "found" as find.
export const CORRECTIONS = {
  // The last syllable isn't stressed, so no doubling
  abandon: 'abandoned',
  administer: 'administered',
  alter: 'altered',
  answer: 'answered',
  audit: 'audited',
  author: 'authored',
  bolster: 'bolstered',
  broaden: 'broadened',
  budget: 'budgeted',
  catalog: 'cataloged',
  cater: 'catered',
  consider: 'considered',
  deliver: 'delivered',
  develop: 'developed',
  discover: 'discovered',
  edit: 'edited',
  elicit: 'elicited',
  enlighten: 'enlightened',
  enter: 'entered',
  exhibit: 'exhibited',
  fester: 'festered',
  filter: 'filtered',
  foster: 'fostered',
  further: 'furthered',
  gather: 'gathered',
  heighten: 'heightened',
  interpret: 'interpreted',
  lighten: 'lightened',
  listen: 'listened',
  market: 'marketed',
  master: 'mastered',
  mentor: 'mentored',
  monitor: 'monitored',
  offer: 'offered',
  open: 'opened',
  order: 'ordered',
  posit: 'posited',
  reason: 'reasoned',
  register: 'registered',
  render: 'rendered',
  solicit: 'solicited',
  straighten: 'straightened',
  strengthen: 'strengthened',
  tutor: 'tutored',
  uncover: 'uncovered',
  widen: 'widened',

  // American spelling (British doubles the l)
  counsel: 'counseled',
  label: 'labeled',
  model: 'modeled',
  remodel: 'remodeled',
  signal: 'signaled',
  travel: 'traveled',

  // Irregular
  forecast: 'forecast',
  found: 'founded',
  offset: 'offset',
  oversee: [ 'oversaw', 'overseen' ],
  troubleshoot: 'troubleshot',
  undertake: [ 'undertook', 'undertaken' ],
  withdraw: [ 'withdrew', 'withdrawn' ],
};

const correction = (verb) => [ CORRECTIONS[verb] ].flat();

export const past = (verb) => correction(verb)[0] ?? tensify(verb).past;

export const pastParticiple = (verb) => {
  const [ simplePast, participle = simplePast ] = correction(verb);

  return participle ?? tensify(verb).past_participle;
};
