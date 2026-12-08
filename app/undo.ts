/** Cmd+Z (Ctrl+Z off a Mac) takes back icon moves, newest first. */
const moves: { owner: object; undo: () => void }[] = [];
let listening = false;

export function addUndo(owner: object, undo: () => void) {
  moves.push({ owner, undo });
  if (listening) return;
  listening = true;
  window.addEventListener("keydown", (e) => {
    // Shift+Cmd+Z means redo, which there isn't.
    if (!(e.metaKey || e.ctrlKey) || e.shiftKey || e.altKey || e.key.toLowerCase() !== "z") return;
    const move = moves.pop();
    if (!move) return;
    e.preventDefault();
    move.undo();
  });
}

/** Drops the moves of an icon that's gone, so Cmd+Z never seems to do nothing. */
export function forgetUndos(owner: object) {
  for (let i = moves.length - 1; i >= 0; i--) if (moves[i].owner === owner) moves.splice(i, 1);
}
