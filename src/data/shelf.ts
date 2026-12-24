export type ShelfCategory = "anime" | "game" | "book";
export type ShelfStatus = "doing" | "done" | "wish" | "paused" | "dropped";

export interface ShelfItem {
  id: string;
  title: string;
  originalTitle?: string;
  category: ShelfCategory;
  status: ShelfStatus;
  /** Current completed units (episodes / hours / chapters / percentage) */
  progress: number;
  /** Total units; omit or set 0 for ongoing/open-ended titles */
  total?: number;
  unit: string;
  /** 1-10 personal score */
  rating?: number;
  tags: string[];
  note: string;
  updatedAt: string;
  url?: string;
}

export const SHELF_CATEGORY_META: Record<
  ShelfCategory,
  { label: string; cmd: string; color: string }
> = {
  anime: { label: "动画", cmd: "anime", color: "var(--syntax-pink)" },
  game: { label: "游戏", cmd: "game", color: "var(--syntax-cyan)" },
  book: { label: "书单", cmd: "book", color: "var(--syntax-yellow)" },
};

export const SHELF_STATUS_META: Record<
  ShelfStatus,
  { label: string; badge: string }
> = {
  doing: { label: "进行中", badge: "ACTIVE" },
  done: { label: "已完成", badge: "DONE" },
  wish: { label: "待补完", badge: "QUEUE" },
  paused: { label: "搁置", badge: "PAUSED" },
  dropped: { label: "抛弃", badge: "DROPPED" },
};

export function getShelfItemUrl(shelfUrl: string, item: ShelfItem): string {
  const query = new URLSearchParams({
    cat: item.category,
    status: item.status,
  });
  return `${shelfUrl.replace(/\/?$/, "/")}?${query}#shelf-${encodeURIComponent(item.id)}`;
}

/** A disabled shelf or a removed item leaves the reference as plain text. */
export function resolveShelfLink(shelfUrl: string | undefined, id?: string) {
  if (!shelfUrl || !id) return;
  const item = SHELF_ITEMS.find(entry => entry.id === id);
  return item && getShelfItemUrl(shelfUrl, item);
}

/**
 * Formats an ASCII terminal progress bar, e.g. "[████████░░] 10/12 话".
 */
export function formatProgressBar(
  progress: number,
  total?: number,
  width = 10
): string {
  const safeProgress = Math.max(0, progress);
  if (!total || total <= 0) return "";
  const ratio = Math.min(1, safeProgress / total);
  const filled = Math.round(ratio * width);
  return `[${"█".repeat(filled)}${"░".repeat(width - filled)}]`;
}

export function formatProgressText(item: ShelfItem): string {
  if (item.category === "game" && item.unit.endsWith("等级")) {
    return `${item.unit} ${item.progress}${item.status === "doing" ? " · 仍在玩" : ""}`;
  }
  if (item.total && item.total > 0) {
    return `${item.progress}/${item.total} ${item.unit}`;
  }
  if (item.progress <= 0) {
    return item.status === "wish" ? "待开启" : "暂无进度记录";
  }
  if (item.category === "book") return `已读到第 ${item.progress} ${item.unit}`;
  if (item.category === "anime")
    return `已看到第 ${item.progress} ${item.unit}`;
  return `${item.progress} ${item.unit}`;
}

/**
 * 本地维护的书影音游档案数据（可直接编辑，也可通过 scripts/sync-bangumi.mjs
 * 从 Bangumi API 同步后覆盖/合并到本列表）。
 */
export const SHELF_ITEMS: ShelfItem[] = [
  {
    id: "honkai-star-rail",
    title: "崩坏：星穹铁道",
    originalTitle: "Honkai: Star Rail",
    category: "game",
    status: "doing",
    progress: 70,
    unit: "开拓等级",
    rating: 9,
    tags: ["回合制", "太空喜剧", "黑塔"],
    note: "本站头像灵感来源。喜欢空间站与模拟宇宙的科幻轻喜剧气质，长草期很适合当电子盆栽。",
    updatedAt: "2026-12",
    url: "https://bgm.tv/subject/360097",
  },
  {
    id: "steins-gate",
    title: "命运石之门",
    originalTitle: "Steins;Gate",
    category: "anime",
    status: "done",
    progress: 24,
    total: 24,
    unit: "话",
    rating: 10,
    tags: ["科幻", "时间机器", "极客浪漫"],
    note: "计算机与二次元交汇的终极神作之一。IBM 5100、SERN 与世界线收束把宅文化与硬核梗融到了极致。",
    updatedAt: "2026-11",
    url: "https://bgm.tv/subject/10380",
  },
  {
    id: "bocchi-the-rock",
    title: "孤独摇滚！",
    originalTitle: "ぼっち・ざ・ろっく！",
    category: "anime",
    status: "done",
    progress: 12,
    total: 12,
    unit: "话",
    rating: 9,
    tags: ["音乐", "日常", "演出天花板"],
    note: "极其克制又天马行空的演出与多媒体拼贴手法，和做前端交互一样——细节里全是爱。",
    updatedAt: "2026-11",
    url: "https://bgm.tv/subject/328609",
  },
  {
    id: "frieren",
    title: "葬送的芙莉莲",
    originalTitle: "葬送のフリーレン",
    category: "anime",
    status: "done",
    progress: 28,
    total: 28,
    unit: "话",
    rating: 10,
    tags: ["奇幻", "旅途", "时间"],
    note: "节奏舒缓、留白极佳的作品。好的动画和好的博客一样，懂得给观众留出呼吸的空间。",
    updatedAt: "2026-10",
    url: "https://bgm.tv/subject/400602",
  },
  {
    id: "ddia",
    title: "数据密集型应用系统设计",
    originalTitle: "Designing Data-Intensive Applications",
    category: "book",
    status: "doing",
    progress: 7,
    total: 12,
    unit: "章",
    rating: 10,
    tags: ["DDIA", "分布式", "数据库", "系统架构"],
    note: "排查分页时，推荐把索引和事务两章对着读。两行的创建时间相同，只按时间排序时，索引可能影响先读到哪一行。补上唯一的排序键后，如果两次查询之间插入了新记录，原来的行仍可能移到下一页。",
    updatedAt: "2026-12",
  },
  {
    id: "csapp",
    title: "深入理解计算机系统",
    originalTitle: "Computer Systems: A Programmer's Perspective",
    category: "book",
    status: "done",
    progress: 12,
    total: 12,
    unit: "章",
    rating: 10,
    tags: ["CS基础", "底层原理", "编译与链接"],
    note: "建立自底向上心智模型的必读之作，从缓存局部性到虚拟内存，很多“玄学性能问题”读完豁然开朗。",
    updatedAt: "2026-09",
  },
  {
    id: "serial-experiments-lain",
    title: "玲音",
    originalTitle: "serial experiments lain",
    category: "anime",
    status: "wish",
    progress: 0,
    total: 13,
    unit: "话",
    tags: ["赛博朋克", "互联网", "经典"],
    note: "1998 年关于 Wired 网络与数字身份的先知式动画，独立博客与赛博美学爱好者必补清单。",
    updatedAt: "2026-12",
    url: "https://bgm.tv/subject/2582",
  },
];
