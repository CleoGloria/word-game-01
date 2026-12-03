// The game state, with no DOM in it: rounds, score, sparks, combos, the hand,
// the cauldron's two slots and the collection of forged words.
//
// One game is 3 rounds. Each round deals 8 word tiles; the player picks two
// tiles and forges them in the cauldron. A pair the recipe book knows forges a
// new compound word: its tiles burn, points land, and a fresh tile is drawn.
// A pair the book does not know fizzles: a spark is lost and the combo breaks.
// A round ends when its 5 forges are done, when its sparks run out, or when no
// forge is left in the hand. The game ends after round 3, or when a round ends
// with no sparks left.
import { FORGES_PER_ROUND, SPARKS_PER_ROUND, ROUNDS, forgePoints } from './config.js';
import { dealHand, drawTile, forgeablePairs } from './dealer.js';
import { RECIPES, recipeWord } from './recipes.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_ROUND = 'round';
export const SCREEN_OVER = 'over';

const BOOK = new Map(RECIPES.map((recipe) => [`${recipe[0]}+${recipe[1]}`, recipe]));

/** Look a pair up in the recipe book, in the order the player picked them. */
export function lookupRecipe(first, second) {
  return BOOK.get(`${first}+${second}`) ?? null;
}

export function createWorld(random) {
  const state = {
    screen: SCREEN_TITLE,
    round: 1,
    score: 0,
    best: 0,
    sparks: SPARKS_PER_ROUND,
    combo: 0,
    hand: [],
    selected: [],
    hintPair: null,
    forged: [],
    forgesThisRound: 0,
    feedback: { kind: 'info', title: '', text: '' },
    lastForge: null,
    roundNote: '',
  };

  function freshFeedback() {
    state.feedback = { kind: 'info', title: '', text: '' };
    state.lastForge = null;
  }

  function startRound(round) {
    state.round = round;
    state.sparks = SPARKS_PER_ROUND;
    state.combo = 0;
    state.forgesThisRound = 0;
    state.hand = dealHand(random, round);
    state.selected = [];
    state.hintPair = null;
    state.screen = SCREEN_PLAY;
    freshFeedback();
    state.feedback = {
      kind: 'info',
      title: `Round ${round} — forge ${FORGES_PER_ROUND} words`,
      text: 'Pick two tiles, then FORGE. The cauldron only knows real compounds.',
    };
  }

  function newGame() {
    state.score = 0;
    state.forged = [];
    state.roundNote = '';
    startRound(1);
  }

  /** Pick or unpick a tile; a third pick replaces the oldest pick. */
  function selectTile(part) {
    if (state.screen !== SCREEN_PLAY) return;
    state.hintPair = null;
    const index = state.selected.indexOf(part);
    if (index >= 0) {
      state.selected.splice(index, 1);
      return;
    }
    if (state.selected.length === 2) state.selected.shift();
    state.selected.push(part);
    state.feedback = { kind: 'info', title: '', text: '' };
  }

  function endRound(reason) {
    if (state.round >= ROUNDS) {
      state.screen = SCREEN_OVER;
      state.roundNote = reason;
      return;
    }
    state.screen = SCREEN_ROUND;
    state.roundNote = reason;
  }

  function nextRound() {
    startRound(state.round + 1);
  }

  /** Try to forge the two selected tiles in the cauldron. */
  function forge() {
    if (state.screen !== SCREEN_PLAY || state.selected.length !== 2) return;
    const [first, second] = state.selected;
    const recipe = lookupRecipe(first, second);
    state.selected = [];
    state.hintPair = null;
    if (!recipe) {
      state.combo = 0;
      state.sparks -= 1;
      state.feedback = {
        kind: 'bad',
        title: `FIZZLE! ${first} + ${second} is no word`,
        text: state.sparks > 0 ? `That compound does not exist — 1 spark lost (${state.sparks} left).` : 'That compound does not exist — the last spark is gone.',
      };
      if (state.sparks <= 0) endRound('Out of sparks.');
      return;
    }
    const word = recipeWord(recipe);
    state.combo += 1;
    const points = forgePoints(word, recipe[3], state.combo);
    state.score += points;
    state.forgesThisRound += 1;
    state.forged.push({ word, meaning: recipe[2], tier: recipe[3], points });
    state.lastForge = { word, meaning: recipe[2], points, combo: state.combo };
    state.feedback = {
      kind: 'good',
      title: `FORGED! ${word}  +${points}`,
      text: `${recipe[2]}. Combo x${state.combo} — ${state.forgesThisRound} of ${FORGES_PER_ROUND} this round.`,
    };
    state.hand = state.hand.filter((tile) => tile !== first && tile !== second);
    const drawn = drawTile(random, state.round, state.hand);
    if (drawn) state.hand.push(drawn);
    if (state.forgesThisRound >= FORGES_PER_ROUND) {
      endRound(`Round ${state.round} complete — ${FORGES_PER_ROUND} words forged!`);
      return;
    }
    if (forgeablePairs(state.hand).length === 0) {
      endRound('No forge left in this hand.');
    }
  }

  /** Highlight one forgeable pair in the hand, if there is one. */
  function hint() {
    if (state.screen !== SCREEN_PLAY) return;
    const pairs = forgeablePairs(state.hand);
    if (pairs.length === 0) {
      state.feedback = { kind: 'info', title: 'No forge in this hand', text: 'Nothing left to brew here.' };
      return;
    }
    const [first, second] = pairs[0];
    state.hintPair = [first, second];
    state.feedback = { kind: 'info', title: 'Hint: the glowing tiles join', text: 'Tap them, then FORGE.' };
  }

  return {
    state,
    newGame,
    selectTile,
    forge,
    hint,
    nextRound,
    startRound,
  };
}
