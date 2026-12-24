export type GameDashboardMode =
  "local-preview" | "static-snapshot" | "endpoint";

export interface GameDashboardConfig {
  /** Enable the reserved game dashboard extension slot. Defaults to false. */
  enabled: boolean;
  /** Data source mode reserved for future dashboard implementations. */
  mode?: GameDashboardMode;
  /** Optional snapshot or API URL for future static/endpoint integrations. */
  endpoint?: string;
  /** Show a compact summary strip on the home page when enabled. Defaults to true. */
  showOnHome?: boolean;
  /** Show the full dashboard panel on /shelf when enabled. Defaults to true. */
  showOnShelf?: boolean;
}

export interface ResolvedGameDashboardConfig {
  enabled: boolean;
  mode: GameDashboardMode;
  endpoint?: string;
  showOnHome: boolean;
  showOnShelf: boolean;
}

export interface GameMeter {
  current: number;
  max: number | null;
}

export interface GameStatusEntry {
  id: string;
  name: string;
  level?: number;
  asOf?: number;
  daily?: GameMeter;
  energy?: GameMeter;
  fullAt?: number;
  issue?: "unbound" | "unavailable";
  extras?: Record<string, unknown>;
}

export interface GameDashboardSnapshot {
  version: 1;
  updatedAt?: number;
  games: Record<string, GameStatusEntry>;
  resetHours?: Record<string, number>;
  history?: Record<string, Record<string, boolean>>;
}

export interface GameDashboardSlotProps {
  compact?: boolean;
  config: ResolvedGameDashboardConfig;
}

export function resolveGameDashboardConfig(
  input?: GameDashboardConfig | false
): ResolvedGameDashboardConfig {
  if (!input || !input.enabled) {
    return {
      enabled: false,
      mode: "local-preview",
      showOnHome: true,
      showOnShelf: true,
    };
  }

  const endpoint = input.endpoint?.trim() || undefined;
  return {
    enabled: true,
    mode: input.mode ?? "local-preview",
    ...(endpoint ? { endpoint } : {}),
    showOnHome: input.showOnHome ?? true,
    showOnShelf: input.showOnShelf ?? true,
  };
}
