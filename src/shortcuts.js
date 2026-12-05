// Keyboard shortcuts for the browser UI. Pure decision function so it can be
// unit-tested without a DOM. The caller performs the action.
//
//   landing:   O  open file picker      S  try the sample image
//   analysis:  Esc  back to the landing view
//
// Shortcuts never fire while the user is typing in a form control, and never
// with Ctrl/Meta/Alt held (those belong to the browser).

const EDITABLE_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT']);

export function shortcutAction({ key, ctrlKey = false, metaKey = false, altKey = false, target = null, view }) {
  if (ctrlKey || metaKey || altKey) return null;
  if (target) {
    if (EDITABLE_TAGS.has(target.tagName)) return null;
    if (target.isContentEditable) return null;
  }
  if (view === 'landing') {
    if (key === 'o' || key === 'O') return 'open';
    if (key === 's' || key === 'S') return 'sample';
    return null;
  }
  if (view === 'analysis' && key === 'Escape') return 'back';
  return null;
}
