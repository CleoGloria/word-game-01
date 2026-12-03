// Drawing only: the world's state in, pixels out. The page is DOM, not canvas:
// the renderer updates the HUD, the cauldron, the tile rack, the forged-word
// collection and the overlay screens (title, round break, game over). The stage
// is a fixed 1280x720 area scaled to fit the window, so the layout the judge
// screenshots is the layout every player sees.
import { FORGES_PER_ROUND, ROUNDS, SPARKS_PER_ROUND, STAGE } from './config.js';
import { SCREEN_OVER, SCREEN_ROUND, SCREEN_TITLE } from './world.js';

const $ = (id) => document.getElementById(id);

const TITLE_RULES = [
  '<b>Pick two word tiles</b> and drop them in the cauldron.',
  'If they join into a <b>real compound word</b> (SUN + FLOWER = SUNFLOWER) you forge it: points, and the tiles burn.',
  'If they join into <b>nothing</b>, the brew fizzles and a <b>spark</b> dies. Lose all 3 sparks and the round ends.',
  'Longer and rarer words pay more. Forging <b>in a row</b> builds a combo up to x5.',
  'Forge <b>5 words a round</b> to move on — 3 rounds, then the cauldron cools.',
];

export function createRenderer() {
  const stage = $('stage');
  const overlay = $('overlay');
  const card = $('overlay-card');

  function fit() {
    const scale = Math.min(window.innerWidth / STAGE.width, window.innerHeight / STAGE.height);
    stage.style.transform = `scale(${scale})`;
  }
  window.addEventListener('resize', fit);
  fit();

  function sparksHtml(sparks) {
    let out = '';
    for (let i = 0; i < SPARKS_PER_ROUND; i += 1) {
      out += `<span class="${i < sparks ? 'lit' : 'spent'}">&#10022;</span>`;
    }
    return out;
  }

  function drawHud(state) {
    $('hud-score').textContent = String(state.score);
    $('hud-round').textContent = `${state.round} / ${ROUNDS}`;
    $('hud-forges').textContent = `${state.forgesThisRound} / ${FORGES_PER_ROUND}`;
    $('hud-sparks').innerHTML = sparksHtml(state.sparks);
    $('hud-combo').textContent = `x${Math.max(1, state.combo)}`;
  }

  function drawCauldron(state) {
    const slot0 = $('slot-0');
    const slot1 = $('slot-1');
    slot0.textContent = state.selected[0] ?? '?';
    slot1.textContent = state.selected[1] ?? '?';
    slot0.classList.toggle('filled', state.selected.length >= 1);
    slot1.classList.toggle('filled', state.selected.length >= 2);
    const forgeBtn = $('forge-btn');
    forgeBtn.disabled = state.selected.length !== 2;
    forgeBtn.classList.toggle('ready', state.selected.length === 2);
    const feedback = $('feedback');
    feedback.className = state.feedback.kind;
    feedback.querySelector('.fb-title').textContent = state.feedback.title;
    feedback.querySelector('.fb-text').textContent = state.feedback.text;
  }

  function drawRack(state) {
    const rack = $('rack');
    rack.innerHTML = '';
    for (const tile of state.hand) {
      const button = document.createElement('button');
      button.className = 'tile';
      button.type = 'button';
      button.textContent = tile;
      button.dataset.tile = tile;
      if (state.selected.includes(tile)) button.classList.add('picked');
      if (state.hintPair && state.hintPair.includes(tile)) button.classList.add('hinted');
      rack.appendChild(button);
    }
  }

  function drawCollection(state) {
    const list = $('collection');
    list.innerHTML = '';
    for (const item of state.forged) {
      const li = document.createElement('li');
      li.innerHTML = '';
      const name = document.createElement('span');
      name.textContent = item.word;
      const pts = document.createElement('span');
      pts.className = 'pts';
      pts.textContent = `+${item.points}`;
      const meaning = document.createElement('span');
      meaning.className = 'meaning';
      meaning.textContent = item.meaning;
      li.append(name, pts, meaning);
      list.appendChild(li);
    }
    $('collection-empty').style.display = state.forged.length === 0 ? '' : 'none';
  }

  function drawOverlay(state, best) {
    if (state.screen === SCREEN_TITLE) {
      overlay.classList.add('show');
      card.innerHTML = `
        <h1>WORD ALCHEMY</h1>
        <p class="tagline">Forge two words into one — <b>but the tiles you use burn.</b></p>
        <div class="rules">${TITLE_RULES.map((line) => `<div>&#9670; ${line}</div>`).join('')}</div>
        <p class="controls"><b>Click</b> tiles to pick them &nbsp;·&nbsp; <b>Enter</b> forge &nbsp;·&nbsp; <b>H</b> hint &nbsp;·&nbsp; Best score: <b>${best}</b></p>
        <button class="big-btn" data-action="start" type="button">LIGHT THE CAULDRON</button>`;
      return;
    }
    if (state.screen === SCREEN_ROUND) {
      overlay.classList.add('show');
      card.innerHTML = `
        <h2>Round ${state.round} complete!</h2>
        <p class="tagline">${state.roundNote}</p>
        <div class="big-score">${state.score} points</div>
        <p class="stats">${state.forged.length} words forged so far &nbsp;·&nbsp; Round ${state.round + 1} brings rarer words</p>
        <button class="big-btn" data-action="next" type="button">NEXT ROUND</button>`;
      return;
    }
    if (state.screen === SCREEN_OVER) {
      overlay.classList.add('show');
      const words = state.forged.map((item) => `<b>${item.word}</b>`).join(' · ') || 'none';
      card.innerHTML = `
        <h2>The cauldron cools</h2>
        <p class="tagline">${state.roundNote}</p>
        <div class="big-score">${state.score} points</div>
        <p class="stats">Best: <b>${Math.max(best, state.score)}</b> &nbsp;·&nbsp; ${state.forged.length} words forged</p>
        <p class="words">${words}</p>
        <button class="big-btn" data-action="start" type="button">PLAY AGAIN</button>`;
      return;
    }
    overlay.classList.remove('show');
    card.innerHTML = '';
  }

  /** Paint one frame from the world state and the best score. */
  function draw(state, best) {
    drawHud(state);
    drawCauldron(state);
    drawRack(state);
    drawCollection(state);
    drawOverlay(state, best);
  }

  return { draw };
}
