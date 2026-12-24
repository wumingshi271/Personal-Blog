import type { CollectionEntry } from "astro:content";
import { postFilter } from "./postFilter";
import { slugifyStr } from "./slugify";

type Tag = {
  tag: string;
  tagName: string;
};

export function getPostTags(names: string[]): Tag[] {
  const tags = new Map<string, Tag>();
  for (const tagName of names) {
    const tag = slugifyStr(tagName);
    if (tag && !tags.has(tag)) tags.set(tag, { tag, tagName });
  }
  return [...tags.values()];
}

export function getUniqueTags(posts: CollectionEntry<"posts">[]) {
  const totals = new Map<string, Tag & { count: number }>();
  for (const post of posts.filter(postFilter)) {
    for (const tag of getPostTags(post.data.tags)) {
      const entry = totals.get(tag.tag);
      if (entry) entry.count++;
      else totals.set(tag.tag, { ...tag, count: 1 });
    }
  }
  return [...totals.values()].sort((a, b) => a.tag.localeCompare(b.tag));
}
