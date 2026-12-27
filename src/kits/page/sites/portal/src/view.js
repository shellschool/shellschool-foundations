export function row(p) {
  const li = document.createElement('li');
  li.textContent = p.id + '  ' + p.to + '  ' + p.state;
  return li;
}

export function show(list, parcels) {
  list.replaceChildren(...parcels.map(row));
}
