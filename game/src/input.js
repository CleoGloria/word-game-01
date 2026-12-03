// Input only: mouse clicks and keys, turned into game calls. The game is
// turn-based, so input is event-driven — there is no per-frame loop to poll.

export function createInput(hooks) {
  document.getElementById('rack').addEventListener('click', (event) => {
    const tile = event.target.closest('.tile');
    if (tile) hooks.onTile(tile.dataset.tile);
  });
  document.getElementById('forge-btn').addEventListener('click', () => hooks.onForge());
  document.getElementById('hint-btn').addEventListener('click', () => hooks.onHint());
  document.getElementById('overlay-card').addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (button) hooks.onOverlay(button.dataset.action);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      hooks.onConfirm();
    } else if (event.key === 'h' || event.key === 'H') {
      hooks.onHint();
    } else if (/^[1-8]$/.test(event.key)) {
      hooks.onTileIndex(Number.parseInt(event.key, 10) - 1);
    }
  });
}
