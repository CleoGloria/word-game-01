// The dealer: hands out word tiles so that every round is winnable and the
// cauldron can never wrongly refuse a real word.
//
// A hand is safe when (1) it holds at least one recipe pair and (2) no two of
// its tiles join into a real English word outside the recipe book. Rule (2) is
// checked against GAPS, the generated list of exactly those pairs, so a forge
// the cauldron refuses is always a non-word, never a real compound the book
// forgot.
import { HAND_SIZE } from './config.js';
import { GAPS } from './gaps.js';
import { RECIPES } from './recipes.js';

const MAX_DEAL_TRIES = 400;

/** Recipes the round may use: round 1 only tier 1, round 2 tiers 1-2, round 3 all. */
export function recipesForRound(round) {
  return RECIPES.filter((recipe) => recipe[3] <= round);
}

/** All recipe pairs whose two parts are both in `hand`, as [a, b, recipe]. */
export function forgeablePairs(hand) {
  const held = new Set(hand);
  const found = [];
  for (const recipe of RECIPES) {
    if (held.has(recipe[0]) && held.has(recipe[1])) found.push([recipe[0], recipe[1], recipe]);
  }
  return found;
}

/** True when no two tiles in `hand` form a gap pair, in either order. */
export function handIsSafe(hand) {
  for (let i = 0; i < hand.length; i += 1) {
    for (let j = 0; j < hand.length; j += 1) {
      if (i !== j && GAPS.has(`${hand[i]}+${hand[j]}`)) return false;
    }
  }
  return true;
}

function dealOnce(random, pool) {
  const shuffled = random.shuffle(pool.slice());
  const hand = [];
  for (const recipe of shuffled) {
    for (const part of [recipe[0], recipe[1]]) {
      if (hand.length < HAND_SIZE && !hand.includes(part)) hand.push(part);
    }
    if (hand.length >= HAND_SIZE) break;
  }
  return hand;
}

/**
 * Deal a fresh hand for `round`: safe, holding at least two forgeable pairs.
 * Falls back to a fixed hand (verified safe at build time) if no random deal
 * passes, so a round never starts unplayable.
 */
export function dealHand(random, round) {
  const pool = recipesForRound(round);
  for (let attempt = 0; attempt < MAX_DEAL_TRIES; attempt += 1) {
    const hand = dealOnce(random, pool);
    if (hand.length === HAND_SIZE && handIsSafe(hand) && forgeablePairs(hand).length >= 2) return hand;
  }
  return fallbackHand(round);
}

/** A fixed safe hand per round, used only when random dealing fails. */
export function fallbackHand(round) {
  const hands = {
    1: ['JELLY', 'BEAN', 'RAIN', 'DROP', 'FIRE', 'FLY', 'HAND', 'BAG'],
    2: ['FRUIT', 'CAKE', 'TEA', 'SPOON', 'SUN', 'DIAL', 'PAN', 'SHIP'],
    3: ['SIDE', 'LIGHT', 'CORN', 'FLOWER', 'APPLE', 'SAUCE', 'HOLE', 'WORD'],
  };
  return [...(hands[round] ?? hands[1])];
}

/**
 * Draw one replacement tile for `hand`: a part that introduces no gap pair
 * with the tiles already held. Prefers a part that completes a recipe with a
 * tile in hand, so the game keeps moving. Returns null when no safe tile is
 * left, and the round then ends for want of a forge.
 */
export function drawTile(random, round, hand) {
  const pool = recipesForRound(round);
  const parts = [...new Set(pool.flatMap((recipe) => [recipe[0], recipe[1]]))];
  const held = new Set(hand);
  const safe = parts.filter(
    (part) => !held.has(part) && !hand.some((tile) => GAPS.has(`${part}+${tile}`) || GAPS.has(`${tile}+${part}`)),
  );
  if (safe.length === 0) return null;
  const completing = safe.filter((part) => hand.some((tile) => forgeablePairs([part, tile]).length > 0));
  return random.pick(completing.length > 0 ? completing : safe);
}
