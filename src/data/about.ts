export interface NowEntry {
  label: string;
  value: string;
  projectId?: string;
  shelfId?: string;
}

export interface UsesGroup {
  category: string;
  items: Array<{ name: string; detail: string }>;
}

export const NOW_UPDATED = "2026-12";

export const NOW_ITEMS: NowEntry[] = [
  {
    label: "building",
    value: "打磨这个博客的手机阅读体验和终端交互",
    projectId: "personal-blog",
  },
  {
    label: "writing",
    value: "刚发布《两条记录在同一秒创建，分页时谁排在前面？》",
    projectId: "scaffold",
  },
  {
    label: "playing",
    value: "崩坏：星穹铁道（模拟宇宙 / 剧情推进中）",
    shelfId: "honkai-star-rail",
  },
];

export const USES_GROUPS: UsesGroup[] = [
  {
    category: "blog_stack",
    items: [
      { name: "Framework", detail: "Astro 7 + Tailwind CSS v4 + Pagefind" },
      {
        name: "Palette",
        detail: "Catppuccin Mocha / Latte（暗紫 × 柔和语法色）",
      },
      {
        name: "Typography",
        detail: "JetBrains Mono Variable + 系统中文无衬线",
      },
    ],
  },
  {
    category: "dev_workflow",
    items: [
      { name: "Languages", detail: "Java · TypeScript · SQL · Python" },
      { name: "Hosting", detail: "GitHub Pages + GitHub Actions 自动构建" },
      { name: "Writing", detail: "本地 Markdown / MDX + Git 版本追踪" },
    ],
  },
];
