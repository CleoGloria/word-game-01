// The screenshot scenes behind ?shot=start|play|forge|end. Each one plays the
// real rules forward from a fresh world with a fixed seed, steered by a simple
// autopilot (always forge the first pair the recipe book knows), so the frame
// is what a short game really looks like and the same seed always gives the
// same frame.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_ROUND, SCREEN_TITLE } from './world.js';
import { forgeablePairs } from './dealer.js';

/** Forge the first pair the book knows, if there is one; false when none. */
function autopilotForge(world) {
  const state = world.state;
  const pairs = forgeablePairs(state.hand);
  if (pairs.length === 0) return false;
  const [first, second] = pairs[0];
  world.selectTile(first);
  world.selectTile(second);
  world.forge();
  return true;
}

/**
 * Set `world` to the named scene (start, play, forge or end; any other name is
 * start) and return the best score to show.
 */
export function stageShot(name, world) {
  const state = world.state;
  if (name !== 'play' && name !== 'forge' && name !== 'end') {
    return { screen: SCREEN_TITLE, best: 0 };
  }
  world.newGame();
  if (name === 'play') {
    const pairs = forgeablePairs(state.hand);
    if (pairs.length > 0) {
      world.selectTile(pairs[0][0]);
      world.selectTile(pairs[0][1]);
      state.feedback = {
        kind: 'info',
        title: 'Two tiles in the cauldron — press FORGE',
        text: 'If they join into a real word, you forge it. If not, a spark dies.',
      };
    }
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'forge') {
    autopilotForge(world);
    autopilotForge(world);
    return { screen: SCREEN_PLAY, best: state.score };
  }
  // end: let the autopilot play whole rounds until the game is over.
  for (let step = 0; step < 400 && state.screen !== SCREEN_OVER; step += 1) {
    if (state.screen === SCREEN_ROUND) {
      world.nextRound();
      continue;
    }
    if (state.screen !== SCREEN_PLAY) break;
    if (!autopilotForge(world)) break;
  }
  return { screen: state.screen, best: state.score };
}
