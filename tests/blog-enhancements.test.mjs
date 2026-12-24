import assert from "node:assert/strict";
import test from "node:test";
import { getReadingStats } from "../src/utils/readingStats.ts";
import {
  formatProgressBar,
  formatProgressText,
} from "../src/data/shelf.ts";
import { renderedPostToRssHtml } from "../src/utils/rssContent.ts";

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

test("MDX 导入和组件不改变字数，SQL 小于号不会吞掉后文", () => {
  const text = "执行计划 `(created<?)` 保留后续分析。";
  const markdown = [text, "[分页笔记](../../shelf/#shelf-ddia)"].join("\n\n");
  const mdx = [text, '<ShelfLink id="ddia">分页笔记</ShelfLink>'].join("\n\n");
  const preamble = 'import ShelfLink from "@/components/ShelfLink.astro";';
  assert.deepEqual(getReadingStats(mdx), getReadingStats(markdown));
  assert.deepEqual(
    getReadingStats(preamble + "\n\n" + mdx),
    getReadingStats(mdx)
  );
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

test("RSS 保留对照表、截图、图注和代码，清理仅供网页显示的标记", () => {
  const html = renderedPostToRssHtml(
    [
      '<h2 id="result">对照</h2><p>保留<strong>重点</strong>。</p>',
      "<table><thead><tr><th>改版后</th></tr></thead><tbody>",
      '<tr><td><img src="/Personal-Blog/_astro/mobile.webp" alt="改版后" /></td></tr>',
      "<tr><td>561px</td></tr></tbody></table>",
      '<figure><img src="/_astro/before.webp"><figcaption>改版前</figcaption></figure>',
      '<pre><code><span style="color:red">&lt;script&gt;</span>\n</code><span class="code-filename">demo.html</span></pre>',
      '<a href="#result">本节</a><a href="../other/">另一篇</a>',
    ].join(""),
    "https://example.com/Personal-Blog/posts/demo/",
    "https://example.com/Personal-Blog/"
  );
  assert.ok(html.includes("<h2>对照</h2><p>保留<strong>重点</strong>。</p>"));
  assert.ok(html.includes("<table><thead><tr><th>改版后</th>"));
  assert.ok(
    html.includes(
      '<img src="https://example.com/Personal-Blog/_astro/mobile.webp" alt="改版后"'
    )
  );
  assert.ok(html.includes("<td>561px</td>"));
  assert.ok(
    html.includes('src="https://example.com/Personal-Blog/_astro/before.webp"')
  );
  assert.ok(html.includes("<figcaption>改版前</figcaption>"));
  assert.ok(html.includes("<pre><code>&lt;script&gt;\n</code></pre>"));
  assert.ok(
    html.includes('href="https://example.com/Personal-Blog/posts/demo/#result"')
  );
  assert.ok(
    html.includes('href="https://example.com/Personal-Blog/posts/other/"')
  );
});

test("RSS 兼容根路径和外链，移除脚本、事件和不安全 URL", () => {
  const html = renderedPostToRssHtml(
    [
      '<a href="/about/">关于</a><a href="https://other.example.org/a">外链</a>',
      '<img src="/image.png" onerror="alert(1)">',
      '<script>alert(2)</script><a href="javascript:alert(3)">文字</a>',
      '<img src="data:text/html,evil"><img src="http://[">',
    ].join(""),
    "https://example.com/posts/demo/",
    "https://example.com/"
  );
  assert.ok(html.includes('href="https://example.com/about/"'));
  assert.ok(html.includes('href="https://other.example.org/a"'));
  assert.ok(html.includes('src="https://example.com/image.png"'));
  assert.ok(html.includes("文字"));
  assert.doesNotMatch(html, /script|alert|onerror|data:text|http:\/\/\[/i);
  assert.equal(html.match(/<img/g)?.length, 1);
});
