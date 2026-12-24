import assert from "node:assert/strict";
import test from "node:test";
import {
  convertCollections,
  matchesSubject,
  readCollections,
} from "../scripts/sync-bangumi.mjs";
import {
  formatProgressBar,
  formatProgressText,
  getShelfItemUrl,
  resolveShelfLink,
  SHELF_ITEMS,
  SHELF_STATUS_META,
} from "../src/data/shelf.ts";
import { filterShelf } from "../src/utils/shelfFilters.ts";
import { PROJECTS } from "../src/data/projects.ts";
import { NOW_ITEMS } from "../src/data/about.ts";

const activeGame = {
  id: "sample-game",
  category: "game",
  unit: "开拓等级",
  progress: 70,
  status: "doing",
};

test("分类和状态数量按另一行的筛选条件计算，空组合仍可恢复", () => {
  const items = [
    { category: "game", status: "doing" },
    { category: "book", status: "doing" },
    { category: "book", status: "done" },
    { category: "anime", status: "done" },
  ];
  const empty = filterShelf(items, "game", "done");
  assert.equal(empty.visible.size, 0);
  assert.deepEqual(Object.fromEntries(empty.categories), {
    all: 2,
    book: 1,
    anime: 1,
  });
  assert.deepEqual(Object.fromEntries(empty.statuses), { all: 1, doing: 1 });
  assert.deepEqual([...filterShelf(items, "game").visible], [items[0]]);
  assert.equal(filterShelf(items).visible.size, 4);
});

test("未知总量与开拓等级不绘制完成比例", () => {
  assert.equal(formatProgressBar(7), "");
  assert.equal(formatProgressBar(7, 0), "");
  assert.equal(
    formatProgressText({ category: "book", unit: "章", progress: 7 }),
    "已读到第 7 章"
  );
  assert.equal(formatProgressBar(activeGame.progress, activeGame.total), "");
  assert.equal(formatProgressText(activeGame), "开拓等级 70 · 仍在玩");
  assert.equal(
    formatProgressText({ ...activeGame, status: "paused" }),
    "开拓等级 70"
  );
});

test("近况和项目引用有效，书架链接保留站点前缀和稳定锚点", () => {
  for (const entry of [...NOW_ITEMS, ...PROJECTS]) {
    if (entry.projectId)
      assert.ok(PROJECTS.some(p => p.id === entry.projectId));
    if (entry.shelfId) assert.ok(SHELF_ITEMS.some(s => s.id === entry.shelfId));
  }
  assert.equal(
    new Set(SHELF_ITEMS.map(item => item.id)).size,
    SHELF_ITEMS.length
  );
  for (const prefix of ["", "/Personal-Blog"]) {
    assert.equal(
      getShelfItemUrl(`${prefix}/shelf/`, activeGame),
      `${prefix}/shelf/?cat=game&status=doing#shelf-sample-game`
    );
  }
});

test("文章和关于页只在书架开放且条目存在时生成链接", () => {
  const shelfUrl = "/Personal-Blog/shelf/";
  const item = SHELF_ITEMS.find(entry => entry.id === "ddia");
  assert.ok(item);
  assert.equal(
    resolveShelfLink(shelfUrl, item.id),
    getShelfItemUrl(shelfUrl, item)
  );
  assert.equal(resolveShelfLink(undefined, item.id), undefined);
  assert.equal(resolveShelfLink(shelfUrl, "missing"), undefined);
  assert.equal(resolveShelfLink(shelfUrl, undefined), undefined);
});

function collection(type, id = 1) {
  return {
    type,
    subject_id: id,
    subject_type: 1,
    subject: { id, type: 1, name: "Book", volumes: 5, eps: 10 },
    vol_status: 2,
    ep_status: 4,
  };
}

test("Bangumi 五种收藏状态一一保留，未知类型、私密和异常条目分别报告", () => {
  const { items, skipped } = convertCollections([
    ...[1, 2, 3, 4, 5, 999].map(type => collection(type, type)),
    { ...collection(1), private: true },
    { ...collection(1), subject_type: 6 },
    { ...collection(1), subject_id: 55 },
    { ...collection(1), subject_type: 2 },
  ]);
  assert.deepEqual(
    items.map(item => item.status),
    ["wish", "done", "doing", "paused", "dropped"]
  );
  assert.ok(items.every(item => SHELF_STATUS_META[item.status]));
  assert.deepEqual(skipped, { private: 1, status: 1, category: 1, invalid: 2 });
  assert.equal(formatProgressText(items[2]), "2/5 册");
});

test("Bangumi 条目需同时匹配编号、名称和类型", () => {
  const game = SHELF_ITEMS.find(item => item.id === "honkai-star-rail");
  assert.equal(game.url, "https://bgm.tv/subject/360097");
  const subject = { id: 360097, name_cn: game.title, type: 4 };
  assert.equal(matchesSubject(game, subject, subject.id), true);
  assert.equal(matchesSubject(game, subject, 352052), false);
  assert.equal(
    matchesSubject(game, { ...subject, type: 1 }, subject.id),
    false
  );
  assert.equal(
    matchesSubject(game, { ...subject, name_cn: "Dear CALL" }, subject.id),
    false
  );
});

test("同步读取超过单页上限的记录，偏移量按过滤前条数累加", async () => {
  const requests = [];
  const get = async path => {
    const params = new URL(path, "https://example.org").searchParams;
    const limit = Number(params.get("limit"));
    const offset = Number(params.get("offset"));
    requests.push([limit, offset]);
    return {
      total: 88,
      data: Array.from({ length: limit }, (_, i) =>
        collection(i ? 3 : 999, offset + i + 1)
      ),
    };
  };
  const { items, skipped } = await readCollections("demo", 52, get);
  assert.deepEqual(requests, [
    [50, 0],
    [2, 50],
  ]);
  assert.equal(items.length, 50);
  assert.equal(skipped.status, 2);
  assert.equal(items.at(-1).id, "bgm-52");
});
