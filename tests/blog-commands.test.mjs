import assert from "node:assert/strict";
import test from "node:test";
import {
  completeCommand,
  matchPalette,
  resolveShellPath,
} from "../src/utils/blogCommands.ts";
import { formatReference } from "../src/utils/shareReference.ts";

const routes = [
  { name: "posts/", href: "/Personal-Blog/posts/" },
  { name: "about.md", href: "/Personal-Blog/about/" },
  { name: "rss.xml", href: "/Personal-Blog/rss.xml" },
  { name: "llms.txt", href: "/Personal-Blog/llms.txt" },
  { name: "featured/", href: "#featured" },
];

test("ls 列出的文件、目录和旧简写都能打开，未知路径不能跳转", () => {
  for (const { name, href } of routes) {
    for (const path of [
      name,
      "./" + name,
      "~/" + name,
      name.split(/[./]/)[0],
    ]) {
      assert.equal(resolveShellPath(routes, path), href);
    }
  }
  for (const path of [
    "missing/",
    "constructor",
    "/../rss.xml",
    "https://example.org",
  ]) {
    assert.equal(resolveShellPath(routes, path), undefined);
  }
});

test("Tab 只在补出新字符时拦截，完整指令与短路径可离开输入框", () => {
  const commands = ["help", "ls", "ls -la", "open about.md", "cd posts/"];
  const complete = value => completeCommand(value, commands, routes);
  assert.equal(complete("h"), "help");
  assert.equal(complete("open a"), "open about.md");
  for (const value of [
    "",
    "help",
    "ls",
    "open about",
    "cd posts",
    "cd posts/",
    "missing",
  ]) {
    assert.equal(complete(value), undefined);
  }
});

test("文章增多后，空面板仍显示页面与全部操作", () => {
  const actions = [
    "toggle-theme",
    "random-post",
    "copy-url",
    "copy-markdown",
  ].map(action => ({ group: "action", action }));
  const page = { group: "page", title: "./about" };
  const items = Array.from({ length: 20 }, (_, i) => ({
    group: "post",
    title: String(i),
  }));
  const result = matchPalette([...items, page, ...actions], "", null);
  assert.deepEqual(result, [...items.slice(0, 3), ...actions, page]);
});

test("项目和档案名称优先命中，混合关键词与原始全文查询均有效", () => {
  const items = [
    {
      group: "post",
      title: "手机首屏",
      keywords: "首屏",
      subtitle: "Scaffold 与星穹铁道",
    },
    {
      group: "project",
      title: "Scaffold",
      keywords: "Java SQL",
      subtitle: "分页",
    },
    {
      group: "shelf",
      title: "崩坏：星穹铁道",
      keywords: "honkai-star-rail 回合制",
      subtitle: "Honkai: Star Rail",
    },
  ];
  const search = query => matchPalette(items, query, "/Personal-Blog/search/");
  assert.equal(search("手机")[0].group, "post");
  assert.equal(search("scaffold")[0].group, "project");
  assert.equal(search("星穹铁道")[0].group, "shelf");
  assert.equal(search("Rail 回合制")[0].group, "shelf");
  assert.equal(
    search("C++ & SQL").at(-1).href,
    "/Personal-Blog/search/?q=C%2B%2B%20%26%20SQL"
  );
  assert.deepEqual(matchPalette(items, "未找到", null), []);
});

test("分享整篇使用规范地址，分享小节另保留锚点", () => {
  const current = new URL(
    "https://local.test/posts/article/?utm_source=test#第二节"
  );
  const canonical = "https://example.org/Personal-Blog/posts/article/";
  const share = mode =>
    formatReference(mode, current, canonical, "排查 [1]", true);
  assert.equal(share("url"), canonical);
  assert.equal(share("markdown"), "[排查 \\[1\\]](" + canonical + ")");
  assert.equal(share("section"), canonical + current.hash);
});

test("页面引用保留搜索、筛选和卡片位置，移除无关参数", () => {
  for (const path of [
    "search/?q=手机",
    "shelf/?cat=game&status=doing#shelf-item",
  ]) {
    const url = new URL(path, "https://example.org/Personal-Blog/");
    const expected = url.href;
    url.searchParams.set("utm_source", "test");
    assert.equal(
      formatReference("url", url, url.pathname, "搜索", false),
      expected
    );
  }
});
