interface ShelfFacet {
  category: string;
  status: string;
}

/** Counts for each row reflect the other row's selection. */
export function filterShelf<T extends ShelfFacet>(
  entries: readonly T[],
  category = "all",
  status = "all"
) {
  const categories = new Map([["all", 0]]);
  const statuses = new Map([["all", 0]]);
  const visible = new Set<T>();

  function count(counts: Map<string, number>, key: string) {
    counts.set(key, (counts.get(key) ?? 0) + 1);
    counts.set("all", (counts.get("all") ?? 0) + 1);
  }

  for (const entry of entries) {
    const inCategory = category === "all" || category === entry.category;
    const inStatus = status === "all" || status === entry.status;
    if (inCategory) count(statuses, entry.status);
    if (inStatus) count(categories, entry.category);
    if (inCategory && inStatus) visible.add(entry);
  }

  return { categories, statuses, visible };
}
