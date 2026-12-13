import assert from "node:assert/strict";
import test from "node:test";
import { getReadingStats } from "../src/utils/readingStats.ts";
import {
  formatProgressBar,
  formatProgressText,
} from "../src/data/shelf.ts";
import { markdownToRssHtml } from "../src/utils/rssContent.ts";

test("getReadingStats 正确统计中英混排字数并排除代码块围栏噪声", () => {
  const sample = [
    "## 测试标题",
    "",
    "这里有一段中文说明，包含 AstroPaper 和 SQLite 关键词。",
    "",
    "```sql",
    "SELECT id FROM t ORDER BY created DESC, id DESC;",
    "```",
  ].join("\n");

  const stats = getReadingStats(sample);
  assert.equal(stats.words, 21);
  assert.equal(stats.minutes, 1);
});

test("formatProgressBar 与 formatProgressText 正确渲染终端进度条", () => {
  assert.equal(formatProgressBar(6, 12, 10), "[█████░░░░░]");
  assert.equal(formatProgressBar(24, 24, 10), "[██████████]");
  assert.equal(formatProgressBar(0, 13, 10), "[░░░░░░░░░░]");
  assert.equal(
    formatProgressText({
      id: "demo",
      title: "Demo",
      category: "anime",
      status: "doing",
      progress: 8,
      total: 12,
      unit: "话",
      tags: [],
      note: "",
      updatedAt: "2026-12",
    }),
    "8/12 话"
  );
});

test("markdownToRssHtml 转换基础块元素并对代码块进行 HTML 转义", () => {
  const md = [
    "## 小节",
    "",
    "包含 **加粗** 与 [链接](https://example.com) 的段落。",
    "",
    "```html",
    "<script>alert(1)</script>",
    "```",
  ].join("\n");

  const html = markdownToRssHtml(md, "https://example.com/posts/demo/");
  assert.match(html, /<h2>小节<\/h2>/);
  assert.match(html, /<strong>加粗<\/strong>/);
  assert.match(html, /<a href="https:\/\/example\.com">链接<\/a>/);
  assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
});
