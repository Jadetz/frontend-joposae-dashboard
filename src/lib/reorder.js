// Moves one row up (-1) or down (+1) past the next row the admin can see, and returns every id
// in the new order. Hidden rows (inactive services while "Tampilkan yang nonaktif" is off) keep
// their place, so the server still receives the complete list it asks for.
// Returns null when the row is already at that end.
export function moveAmongVisible(allIds, visibleIds, id, direction) {
  const visibleIndex = visibleIds.indexOf(id);
  const neighbourId = visibleIds[visibleIndex + direction];
  if (visibleIndex === -1 || neighbourId === undefined) {
    return null;
  }
  const order = [...allIds];
  const from = order.indexOf(id);
  const to = order.indexOf(neighbourId);
  order[from] = neighbourId;
  order[to] = id;
  return order;
}
