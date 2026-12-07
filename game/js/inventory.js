// The inventory strip: exactly two objects, the brass key and the box
// of matches. One job: hold the items, render the strip, track the
// selected one. The strip itself is DOM; the icons are inline SVG, so
// nothing is fetched.

export const ITEMS = [
  {
    id: 'key',
    name: 'Brass Key',
    hint: 'Opens the lamp-room gallery',
    svg: `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="15" cy="24" r="9" fill="none" stroke="#d8b45a" stroke-width="4"/><circle cx="15" cy="24" r="3.5" fill="#d8b45a"/><path d="M23 24h17" stroke="#d8b45a" stroke-width="4" stroke-linecap="round"/><path d="M34 24v7M40 24v7" stroke="#d8b45a" stroke-width="4" stroke-linecap="round"/></svg>`,
  },
  {
    id: 'matches',
    name: 'Box of Matches',
    hint: 'Fire for the lamp wick',
    svg: `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="8" y="14" width="32" height="22" rx="3" fill="#a33327" stroke="#5a1f16" stroke-width="2"/><rect x="8" y="14" width="32" height="7" rx="3" fill="#7a2a20"/><circle cx="18" cy="17.5" r="2" fill="#f4ecd8"/><circle cx="26" cy="17.5" r="2" fill="#f4ecd8"/><circle cx="34" cy="17.5" r="2" fill="#f4ecd8"/><path d="M16 30l4-8M24 31l4-8M32 30l4-8" stroke="#f4ecd8" stroke-width="2" stroke-linecap="round"/><path d="M20 22l3-5M28 23l3-5" stroke="#e8a13a" stroke-width="2" stroke-linecap="round"/></svg>`,
  },
];

/** Build the inventory strip inside `el`. Calls `onSelect(id)` on a click. */
export function renderInventory(el, state, onSelect) {
  el.innerHTML = '';
  for (const item of ITEMS) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'item' + (state.selectedItem === item.id ? ' selected' : '');
    button.dataset.item = item.id;
    button.setAttribute('aria-pressed', state.selectedItem === item.id ? 'true' : 'false');
    button.title = `${item.name} — ${item.hint}`;
    button.innerHTML = `${item.svg}<span class="item-name">${item.name}</span>`;
    button.addEventListener('click', () => onSelect(item.id));
    el.appendChild(button);
  }
}

/** Toggle-select an item: clicking the selected one puts it away. */
export function toggleItem(state, id) {
  state.selectedItem = state.selectedItem === id ? null : id;
  return state.selectedItem;
}
