export interface ProjectEntry {
  id: string;
  name: string;
  summary: string;
  tags: string[];
  repoUrl?: string;
  demoPath?: string;
  postId?: string;
  postLabel?: string;
  commitUrl?: string;
  commitLabel?: string;
}

export const PROJECTS: ProjectEntry[] = [
  {
    id: "personal-blog",
    name: "个人博客",
    summary:
      "基于 AstroPaper 深度定制的终端 × 二次元风格静态博客。用同尺寸手机与桌面截图反复验证首屏阅读体验，并内置命令面板、动态中文分享图与书影音游档案。",
    tags: ["Astro", "Tailwind v4", "Pagefind", "Catppuccin"],
    repoUrl: "https://github.com/wumingshi271/Personal-Blog",
    demoPath: "",
    postId: "mobile-first-screen",
    postLabel: "读首屏改版复盘",
    commitUrl:
      "https://github.com/wumingshi271/Personal-Blog/commit/a7880a37527ec94969451e8857ab844761374435",
    commitLabel: "看首屏代码差异",
  },
  {
    id: "scaffold",
    name: "Scaffold",
    summary:
      "个人后端工程脚手架，聚焦接口参数校验、稳定分页排序与可复现的自动化测试约束。",
    tags: ["Java", "Spring", "SQL"],
    repoUrl: "https://github.com/wumingshi271/Scaffold",
    postId: "scaffold-pagination",
    postLabel: "读分页排查复盘",
    commitUrl:
      "https://github.com/wumingshi271/Scaffold/commit/d59454d402ce422ec1e1ac4e1e80ff7d41534bf6",
    commitLabel: "看排序修复提交",
  },
];
