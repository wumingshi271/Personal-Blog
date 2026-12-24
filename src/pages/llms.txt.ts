import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { getRelativeLocaleUrl } from "astro:i18n";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import { getSortedPosts } from "@/utils/getSortedPosts";
import { getPostUrl } from "@/utils/getPostPaths";
import { getReadingStats } from "@/utils/readingStats";
import { getAssetPath } from "@/utils/withBase";
import { resolveTimezone } from "@/utils/resolveTimezone";
import { SHELF_ITEMS } from "@/data/shelf";
import config from "@/config";

dayjs.extend(utc);
dayjs.extend(timezone);

export const GET: APIRoute = async () => {
  const locale = config.site.lang;
  const posts = getSortedPosts(await getCollection("posts"));
  const baseUrl = config.site.url;
  const toAbs = (path: string) => new URL(path, baseUrl).href;

  const lines: string[] = [
    `# ${config.site.title}`,
    "",
    `> ${config.site.description}`,
    "",
    `- Author: ${config.site.author}`,
    ...(config.site.profile ? [`- Profile: ${config.site.profile}`] : []),
    `- Language: ${locale}`,
    `- Home: ${toAbs(getRelativeLocaleUrl(locale, ""))}`,
    `- RSS: ${toAbs(getAssetPath("rss.xml"))}`,
    "",
    "## Sections",
    "",
    `- [全部文章](${toAbs(getRelativeLocaleUrl(locale, "posts"))}): 按首次发表时间倒序浏览所有公开文章`,
    `- [标签索引](${toAbs(getRelativeLocaleUrl(locale, "tags"))}): 按主题标签浏览文章`,
    ...(config.features.showArchives
      ? [
          `- [归档](${toAbs(getRelativeLocaleUrl(locale, "archives"))}): 按年月归档历史文章`,
        ]
      : []),
    ...(config.features.showShelf
      ? [
          `- [书影音游档案](${toAbs(getRelativeLocaleUrl(locale, "shelf"))}): 收录 ${SHELF_ITEMS.length} 份动画、游戏与技术书单进度`,
        ]
      : []),
    `- [关于](${toAbs(getRelativeLocaleUrl(locale, "about"))}): 个人介绍、项目列表、近况 now.md 与开发工作流`,
    "",
    "## Public Posts",
    "",
  ];

  for (const post of posts) {
    const url = toAbs(getPostUrl(post.id, post.filePath, locale));
    const date = dayjs(post.data.pubDatetime)
      .tz(resolveTimezone(post.data.timezone ?? config.site.timezone))
      .format("YYYY-MM-DD");
    const stats = getReadingStats(post.body);
    const tags = post.data.tags.map(tag => `#${tag}`).join(" ");
    lines.push(
      `- [${post.data.title}](${url}) (${date} · 约 ${stats.words} 字 · ${stats.minutes} 分钟 · ${tags}): ${post.data.description}`
    );
  }

  return new Response(lines.join("\n") + "\n", {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
};
