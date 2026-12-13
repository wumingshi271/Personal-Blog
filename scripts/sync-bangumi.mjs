#!/usr/bin/env node
/**
 * Optional zero-dependency Bangumi API sync helper (Node 22+).
 * Usage:
 *   node scripts/sync-bangumi.mjs <bangumi_username> [limit]
 *
 * Outputs ShelfItem[] JSON to stdout so you can inspect and paste/merge into
 * `src/data/shelf.ts` without adding runtime API latency to the static blog.
 */

const username = process.argv[2];
const limit = Number(process.argv[3] || 20);

if (!username) {
  process.stderr.write(
    "Usage: node scripts/sync-bangumi.mjs <bangumi_username> [limit]\n"
  );
  process.exit(1);
}

const SUBJECT_TYPE = {
  1: { category: "book", unit: "册" },
  2: { category: "anime", unit: "话" },
  4: { category: "game", unit: "进度" },
};

const COLLECTION_STATUS = {
  1: "wish",
  2: "done",
  3: "doing",
  4: "doing",
  5: "done",
};

const url = new URL(
  `https://api.bgm.tv/v0/users/${encodeURIComponent(username)}/collections`
);
url.searchParams.set("limit", String(Math.min(50, Math.max(1, limit))));

const response = await fetch(url, {
  headers: {
    "User-Agent": "wumingshi271-personal-blog/1.0 (https://github.com/wumingshi271/Personal-Blog)",
    Accept: "application/json",
  },
});

if (!response.ok) {
  process.stderr.write(
    `Bangumi API request failed: ${response.status} ${response.statusText}\n`
  );
  process.exit(1);
}

const payload = await response.json();
const items = (payload.data ?? [])
  .filter(entry => entry.subject_type in SUBJECT_TYPE)
  .map(entry => {
    const meta = SUBJECT_TYPE[entry.subject_type];
    const subject = entry.subject ?? {};
    return {
      id: `bgm-${entry.subject_id}`,
      title: subject.name_cn || subject.name || `#${entry.subject_id}`,
      originalTitle:
        subject.name_cn && subject.name && subject.name_cn !== subject.name
          ? subject.name
          : undefined,
      category: meta.category,
      status: COLLECTION_STATUS[entry.type] ?? "doing",
      progress: entry.ep_status ?? 0,
      total: subject.eps || undefined,
      unit: meta.unit,
      rating: entry.rate > 0 ? entry.rate : undefined,
      tags: (entry.tags ?? []).slice(0, 4),
      note: entry.comment || subject.short_summary || "",
      updatedAt: String(entry.updated_at || "").slice(0, 7) || "unknown",
      url: `https://bgm.tv/subject/${entry.subject_id}`,
    };
  });

process.stdout.write(JSON.stringify(items, null, 2) + "\n");
