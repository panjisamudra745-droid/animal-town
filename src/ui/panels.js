// Panel registry: new panels register {render(game)->html, bind(game,root,rerender), every?:ms}.
export const PANELS = {};
export const esc = (t) => String(t).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
export const registerPanel = (name, def) => { PANELS[name] = def; };
export function renderPanel(game, name) {
  const def = PANELS[name], root = document.getElementById('modalRoot');
  clearInterval(game._panelTimer);
  const rerender = () => renderPanel(game, name);
  root.innerHTML = `<div class="panel-shade"><section class="game-panel" data-panel-name="${name}"><button class="close" data-close aria-label="Tutup">×</button>${def.render(game)}</section></div>`;
  root.querySelector('[data-close]').onclick = () => game.closePanel();
  game.panelOpen = name;
  def.bind?.(game, root, rerender);
  if (def.every) game._panelTimer = setInterval(() => { if (game.panelOpen === name && !root.querySelector('input:focus,select:focus')) rerender(); }, def.every);
}
addEventListener('keydown', (e) => { if (e.key === 'Escape') { const r = document.getElementById('modalRoot'); if (r?.innerHTML) { r.innerHTML = ''; } } });
