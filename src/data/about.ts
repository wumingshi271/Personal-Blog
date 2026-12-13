export interface NowEntry {
  label: string;
  value: string;
}

export interface UsesGroup {
  category: string;
  items: Array<{ name: string; detail: string }>;
}

export const NOW_UPDATED = "2026-12";

export const NOW_ITEMS: NowEntry[] = [
  {
    label: "building",
    value: "把个人博客打磨成兼具硬核工程与二次元质感的长期阵地",
  },
  { label: "writing", value: "整理后端分页稳定性与更多真实项目排查复盘" },
  { label: "playing", value: "崩坏：星穹铁道（模拟宇宙 / 剧情推进中）" },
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
