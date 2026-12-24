import assert from "node:assert/strict";
import test from "node:test";
import { createReadingNavigation } from "../src/utils/readingNavigation.ts";

function post(id, order, target) {
  return {
    id,
    data: {
      title: id,
      series: order && { name: "建站笔记", order },
      related: target && { id: target, reason: "推荐原因" },
    },
  };
}

test("系列按作者设定的顺序排列，合并相邻文章和手选推荐", () => {
  const nav = createReadingNavigation([post("b", 2, "a"), post("a", 1, "b")]);
  const latest = nav(0);
  assert.deepEqual(
    latest.series.items.map(item => item.id),
    ["a", "b"]
  );
  assert.equal(latest.series.items[0].direction, "previousPost");
  assert.equal(latest.series.items[0].reason, "推荐原因");
  assert.equal(latest.prevPost, null);
  assert.equal(latest.related, null);
  assert.equal(nav(1).series.items[1].direction, "nextPost");
  assert.equal(nav(1).nextPost, null);
});

test("不同系列仍保留时间顺序，独立推荐只出现一次", () => {
  const nav = createReadingNavigation([
    post("c", 2, "a"),
    post("b", undefined, "c"),
    post("a"),
  ]);
  assert.equal(nav(0).series, null);
  assert.equal(nav(0).prevPost.id, "b");
  assert.equal(nav(0).related.id, "a");
  assert.equal(nav(1).related, null);
  assert.equal(nav(1).nextPost.reason, "推荐原因");
  assert.equal(nav(1).prevPost.reason, undefined);
});

test("目标为自己或未公开条目时不生成链接", () => {
  for (const target of ["a", "hidden"]) {
    assert.deepEqual(createReadingNavigation([post("a", 1, target)])(0), {
      series: null,
      related: null,
      prevPost: null,
      nextPost: null,
    });
  }
});

test("手选的同系列非相邻篇目仅在目录内出现", () => {
  const nav = createReadingNavigation([
    post("c", 1, "a"),
    post("b"),
    post("a", 2),
  ]);
  const latest = nav(0);
  assert.equal(latest.related, null);
  assert.equal(latest.prevPost.id, "b");
  assert.equal(latest.series.items[1].reason, "推荐原因");
  assert.equal(latest.series.items[1].direction, undefined);
});
