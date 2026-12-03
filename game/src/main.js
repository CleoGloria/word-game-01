// Boot and the one loop: the game is turn-based, so there is no per-frame
// loop — input events drive the world and the renderer repaints after each one.
// Screens: title, play, round break, game over.
//
// ?seed=N fixes the dealt hands. ?shot=start|play|forge|end (with &seed=N)
// stages that scene instead of running the game, paints it twice and sets
// window.__shotReady for a screenshot.
import { BEST_KEY } from './config.js';
import { createRandom } from './random.js';
import { createWorld, SCREEN_OVER, SCREEN_PLAY, SCREEN_ROUND, SCREEN_TITLE } from './world.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let best = readBest();

  // Screen readers (and anyone watching the page's text) hear the screen changes and each forge.
  function announce(message) {
    status.textContent = message;
  }

  function repaint() {
    renderer.draw(world.state, best);
  }

  function startGame() {
    world.newGame();
    if (world.state.score > best) {
      best = world.state.score;
      saveBest(best);
    }
    announce(`Playing. Round 1. Forge 5 words.`);
    repaint();
  }

  function finishGame() {
    if (world.state.score > best) {
      best = world.state.score;
      saveBest(best);
    }
    announce(`Game over. Score ${world.state.score}. Best ${best}.`);
    repaint();
  }

  function afterAction() {
    if (world.state.screen === SCREEN_OVER) finishGame();
    else repaint();
  }

  createInput({
    onTile(part) {
      world.selectTile(part);
      repaint();
    },
    onTileIndex(index) {
      const tile = world.state.hand[index];
      if (tile) {
        world.selectTile(tile);
        repaint();
      }
    },
    onForge() {
      const before = world.state.score;
      world.forge();
      const after = world.state.score;
      if (after > before) announce(`${world.state.feedback.title}. ${world.state.feedback.text}`);
      else if (world.state.feedback.kind === 'bad') announce(world.state.feedback.title);
      afterAction();
    },
    onHint() {
      world.hint();
      repaint();
    },
    onOverlay(action) {
      if (action === 'start') startGame();
      else if (action === 'next') {
        world.nextRound();
        announce(`Round ${world.state.round}. Forge 5 words.`);
        repaint();
      }
    },
    onConfirm() {
      const screen = world.state.screen;
      if (screen === SCREEN_TITLE || screen === SCREEN_OVER) startGame();
      else if (screen === SCREEN_ROUND) {
        world.nextRound();
        announce(`Round ${world.state.round}. Forge 5 words.`);
        repaint();
      } else if (screen === SCREEN_PLAY) {
        const before = world.state.score;
        world.forge();
        if (world.state.score > before) announce(world.state.feedback.title);
        afterAction();
      }
    },
  });

  // Leaving the tab keeps the game as it is: nothing runs on a timer.
  announce('Word Alchemy. Press Enter or click to light the cauldron.');
  repaint();
}

if (shot) runShot(shot);
else runGame();
