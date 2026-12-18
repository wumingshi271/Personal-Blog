#!/usr/bin/env node
/**
 * Read-only tools for the static shelf. The importer emits JSON on stdout
 * for review. Diagnostics and the link checker use stderr.
 *   node scripts/sync-bangumi.mjs <bangumi_username> [limit]
 *   node scripts/sync-bangumi.mjs --check
 */

const SUBJECT_TYPE = {
  1: { category: "book", unit: "册" },
  2: { category: "anime", unit: "话" },
  4: { category: "game", unit: "进度" },
};

// https://github.com/bangumi/api/blob/master/open-api/v0.yaml#L2309-L2324
const COLLECTION_STATUS = {
  1: "wish",
  2: "done",
  3: "doing",
  4: "paused",
  5: "dropped",
};

async function request(path) {
  const response = await fetch(new URL(path, "https://api.bgm.tv/v0/"), {
    headers: {
      "User-Agent":
        "wumingshi271-personal-blog/1.0 (https://github.com/wumingshi271/Personal-Blog)",
      Accept: "application/json",
    },
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) {
    throw new Error(`Bangumi HTTP ${response.status} ${response.statusText}`);
  }
  return response.json();
}

export function convertCollections(entries) {
  const skipped = { private: 0, category: 0, status: 0, invalid: 0 };
  const items = [];
  for (const entry of entries) {
    if (entry.private) {
      skipped.private++;
      continue;
    }
    if (!Object.hasOwn(SUBJECT_TYPE, entry.subject_type)) {
      skipped.category++;
      continue;
    }
    if (!Object.hasOwn(COLLECTION_STATUS, entry.type)) {
      skipped.status++;
      continue;
    }
    const meta = SUBJECT_TYPE[entry.subject_type];
    const subject = entry.subject;
    if (
      !Number.isSafeInteger(entry.subject_id) ||
      entry.subject_id <= 0 ||
      !subject ||
      subject.id !== entry.subject_id ||
      subject.type !== entry.subject_type ||
      !(subject.name_cn || subject.name)
    ) {
      skipped.invalid++;
      continue;
    }
    const isBook = meta.category === "book";
    const isAnime = meta.category === "anime";
    items.push({
      id: `bgm-${entry.subject_id}`,
      title: subject.name_cn || subject.name,
      originalTitle:
        subject.name_cn && subject.name && subject.name_cn !== subject.name
          ? subject.name
          : undefined,
      category: meta.category,
      status: COLLECTION_STATUS[entry.type],
      progress: (isBook ? entry.vol_status : entry.ep_status) ?? 0,
      total:
        (isBook ? subject.volumes : isAnime ? subject.eps : 0) || undefined,
      unit: meta.unit,
      rating: entry.rate > 0 ? entry.rate : undefined,
      tags: (entry.tags ?? []).slice(0, 4),
      note: entry.comment || subject.short_summary || "",
      updatedAt: String(entry.updated_at || "").slice(0, 7) || "unknown",
      url: `https://bgm.tv/subject/${entry.subject_id}`,
    });
  }
  return { items, skipped };
}

export function matchesSubject(item, subject, id) {
  const titles = [item.title, item.originalTitle].filter(Boolean);
  return (
    subject.id === id &&
    SUBJECT_TYPE[subject.type]?.category === item.category &&
    [subject.name_cn, subject.name].some(name => titles.includes(name))
  );
}

async function checkShelf() {
  const { SHELF_ITEMS } = await import("../src/data/shelf.ts");
  for (const item of SHELF_ITEMS) {
    if (!item.url) continue;
    const url = new URL(item.url);
    if (url.hostname !== "bgm.tv") continue;
    const id = Number(url.pathname.match(/^\/subject\/(\d+)\/?$/)?.[1]);
    if (!id) throw new Error(`无效的条目链接 ${item.url}`);
    const subject = await request(`subjects/${id}`);
    if (!matchesSubject(item, subject, id)) {
      throw new Error(`${item.title} 链接与名称或类型不符 ${item.url}`);
    }
    process.stderr.write(`✓ ${item.title} (${item.category}) ${item.url}\n`);
  }
}

export async function readCollections(username, limit, get = request) {
  if (!username || !Number.isSafeInteger(limit) || limit <= 0) {
    throw new Error(
      "Usage: node scripts/sync-bangumi.mjs <bangumi_username> [limit] | --check"
    );
  }
  const entries = [];
  while (entries.length < limit) {
    const pageSize = Math.min(50, limit - entries.length);
    const query = new URLSearchParams({
      limit: String(pageSize),
      offset: String(entries.length),
    });
    const { data, total } = await get(
      `users/${encodeURIComponent(username)}/collections?${query}`
    );
    if (!Array.isArray(data)) throw new Error("Bangumi 返回了无效的收藏列表");
    entries.push(...data.slice(0, pageSize));
    if (
      !data.length ||
      entries.length >= total ||
      (total == null && data.length < pageSize)
    )
      break;
  }
  return convertCollections(entries);
}

if (import.meta.main) {
  try {
    const [username, limit = "20"] = process.argv.slice(2);
    if (username === "--check") {
      await checkShelf();
    } else {
      const { items, skipped } = await readCollections(username, Number(limit));
      if (Object.values(skipped).some(Boolean)) {
        process.stderr.write(
          `已跳过：私密 ${skipped.private}，不支持的类别 ${skipped.category}，未知状态 ${skipped.status}，条目信息异常 ${skipped.invalid}\n`
        );
      }
      process.stdout.write(JSON.stringify(items, null, 2) + "\n");
    }
  } catch (error) {
    process.stderr.write(
      `${error.message}${error.cause?.message ? " " + error.cause.message : ""}\n`
    );
    process.exitCode = 1;
  }
}
