import assert from "node:assert/strict";
import test from "node:test";
import { resolveGameDashboardConfig } from "../src/types/gameDashboard.ts";

test("游戏状态面板接口默认关闭，不会在生产构建中启用", () => {
  assert.deepEqual(resolveGameDashboardConfig(), {
    enabled: false,
    mode: "local-preview",
    showOnHome: true,
    showOnShelf: true,
  });
  assert.deepEqual(resolveGameDashboardConfig(false), {
    enabled: false,
    mode: "local-preview",
    showOnHome: true,
    showOnShelf: true,
  });
  assert.deepEqual(
    resolveGameDashboardConfig({
      enabled: false,
      mode: "endpoint",
      endpoint: "https://example.invalid/games.json",
    }),
    {
      enabled: false,
      mode: "local-preview",
      showOnHome: true,
      showOnShelf: true,
    }
  );
});

test("启用游戏状态面板扩展配置时保留模式、展示位置并清理端点空白", () => {
  assert.deepEqual(
    resolveGameDashboardConfig({
      enabled: true,
      mode: "endpoint",
      endpoint: "  https://api.example.com/game-status.json  ",
      showOnHome: false,
    }),
    {
      enabled: true,
      mode: "endpoint",
      endpoint: "https://api.example.com/game-status.json",
      showOnHome: false,
      showOnShelf: true,
    }
  );

  assert.deepEqual(
    resolveGameDashboardConfig({
      enabled: true,
      endpoint: "   ",
    }),
    {
      enabled: true,
      mode: "local-preview",
      showOnHome: true,
      showOnShelf: true,
    }
  );
});
