// Screenshot staging, filled in once the story is playable.
export function stageShot(game, name, { enterScene, update, render }) {
  game.state.visited = ['postOffice', 'quay', 'market', 'clock'];
  enterScene(name, 'default');
  update(0.016);
  render();
  window.__shotReady = true;
}
