/** Returns a copy with the item moved; out-of-range moves leave the order as is. */
export function moveItem<T extends { id: string }>(
  items: T[],
  itemId: string,
  toIndex: number,
): T[] {
  const from = items.findIndex((item) => item.id === itemId)
  if (from < 0 || toIndex < 0 || toIndex >= items.length || from === toIndex) {
    return items
  }

  const next = [...items]
  next.splice(toIndex, 0, ...next.splice(from, 1))
  return next
}
