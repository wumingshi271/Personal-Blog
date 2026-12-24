import type { CollectionEntry } from "astro:content";

type Post = CollectionEntry<"posts">;

// This list is already filtered for publication and ordered newest first.
// Resolve every link against it so a draft or future post can't leak here.
export function createReadingNavigation(posts: Post[]) {
  const byId = new Map(posts.map(post => [post.id, post]));
  const groups = new Map<string, Post[]>();
  for (const post of posts) {
    const series = post.data.series;
    if (!series) continue;
    const group = groups.get(series.name) ?? [];
    group.push(post);
    groups.set(series.name, group);
  }
  for (const group of groups.values()) {
    group.sort(
      (a, b) =>
        a.data.series!.order - b.data.series!.order || a.id.localeCompare(b.id)
    );
  }

  return (index: number) => {
    const current = posts[index];
    const { related, series } = current.data;
    const older = posts[index + 1];
    const newer = posts[index - 1];
    const recommended =
      related && related.id !== current.id ? byId.get(related.id) : undefined;
    const group = series && groups.get(series.name);
    const inSeries = (post: Post) =>
      !!group && group.length > 1 && post.data.series?.name === series?.name;

    const item = (post: Post) => ({
      id: post.id,
      filePath: post.filePath,
      title: post.data.title,
      reason: post === recommended ? related?.reason : undefined,
      direction:
        post === older
          ? ("previousPost" as const)
          : post === newer
            ? ("nextPost" as const)
            : undefined,
    });

    // Put each destination in one place, even when reading order and
    // publication order coincide or an author also recommended a chapter.
    return {
      series:
        group && group.length > 1 && series
          ? { name: series.name, items: group.map(item) }
          : null,
      related:
        recommended &&
        recommended !== older &&
        recommended !== newer &&
        !inSeries(recommended)
          ? item(recommended)
          : null,
      prevPost: older && !inSeries(older) ? item(older) : null,
      nextPost: newer && !inSeries(newer) ? item(newer) : null,
    };
  };
}

export type ReadingNavigation = ReturnType<
  ReturnType<typeof createReadingNavigation>
>;
