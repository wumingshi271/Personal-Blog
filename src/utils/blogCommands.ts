export interface ShellRoute {
  name: string;
  href: string;
  description: string;
}

// The labels printed by ls are themselves valid paths. Keep the original
// shorthand (e.g. "about") working alongside the filename ("about.md").
export function resolveShellPath(routes: ShellRoute[], path: string) {
  const target = path
    .trim()
    .toLowerCase()
    .replace(/^[.~]?\//, "")
    .replace(/\/$/, "");
  return routes.find(({ name }) => {
    const full = name.replace(/\/$/, "");
    return full === target || full.replace(/\.[^.]+$/, "") === target;
  })?.href;
}

export function completeCommand(
  value: string,
  commands: string[],
  routes: ShellRoute[]
) {
  const prefix = value.trimStart().toLowerCase();
  if (!prefix || commands.includes(prefix)) return;
  const path = /^(?:open|cd)\s+(.+)/.exec(prefix);
  if (path && resolveShellPath(routes, path[1])) return;
  return commands.find(command => command.startsWith(prefix));
}

export interface PaletteItem {
  id: string;
  group: "post" | "page" | "action" | "project" | "shelf" | "fulltext";
  title: string;
  subtitle: string;
  keywords: string;
  href?: string;
  action?:
    | "toggle-theme"
    | "random-post"
    | "copy-url"
    | "copy-markdown"
    | "copy-section";
}

export function matchPalette(
  items: PaletteItem[],
  query: string,
  searchUrl: string | null
) {
  const term = query.trim();
  if (!term) {
    // Reserve space for every command even as the post archive grows.
    return [
      ...items.filter(item => item.group === "post").slice(0, 3),
      ...items.filter(item => item.group === "action"),
      ...items.filter(item => item.group === "page"),
    ];
  }

  const q = term.toLowerCase();
  const tokens = q.split(/\s+/);
  const matches: Array<{ item: PaletteItem; score: number }> = [];
  for (const item of items) {
    const title = item.title.toLowerCase();
    const keywords = item.keywords.toLowerCase();
    const text = [title, keywords, item.subtitle.toLowerCase()].join(" ");
    if (!tokens.every(token => text.includes(token))) continue;
    const score =
      title === q
        ? 0
        : title.includes(q)
          ? 1
          : keywords.split(" ").includes(q)
            ? 2
            : keywords.includes(q)
              ? 3
              : 4;
    matches.push({ item, score });
  }
  const entries = matches
    .sort((a, b) => a.score - b.score)
    .slice(0, 12)
    .map(match => match.item);
  if (searchUrl) {
    entries.push({
      id: "pagefind-jump",
      group: "fulltext",
      title: `在文章全文中搜索「${term}」`,
      subtitle: "在文章标题和正文中查找匹配段落",
      keywords: "",
      href: `${searchUrl}?q=${encodeURIComponent(term)}`,
    });
  }
  return entries;
}
