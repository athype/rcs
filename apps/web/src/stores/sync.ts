import { ref } from "vue";
import { defineStore } from "pinia";

export interface SyncRunRecord {
  id: string;
  kind: string;
  status: string;
  summary: string;
  error: string | null;
  itemsUpdated: number;
  revision: string | null;
  createdAt: string;
}

export interface SyncStatusResponse {
  coc: {
    configured: boolean;
    authMode: string;
    cronEnabled: boolean;
    lastRun: {
      status: string;
      summary: string;
      error: string | null;
      itemsUpdated: number;
      createdAt: string;
    } | null;
  };
  reddit: {
    configured: boolean;
    subreddit: string;
    pendingCount: number;
    pendingPages: Array<{ slug: string; redditSlug: string; title: string }>;
    lastRun: {
      status: string;
      summary: string;
      error: string | null;
      revision: string | null;
      createdAt: string;
    } | null;
    previewMarkdown: string;
  };
  recentRuns: Array<SyncRunRecord>;
}

const API_BASE = "/api";

function parseSyncRun(raw: unknown): SyncRunRecord | null {
  if (typeof raw !== "object" || raw === null) {
    return null;
  }
  if (
    !("id" in raw) ||
    typeof raw.id !== "string" ||
    !("kind" in raw) ||
    typeof raw.kind !== "string" ||
    !("status" in raw) ||
    typeof raw.status !== "string" ||
    !("summary" in raw) ||
    typeof raw.summary !== "string" ||
    !("createdAt" in raw) ||
    typeof raw.createdAt !== "string"
  ) {
    return null;
  }
  return {
    id: raw.id,
    kind: raw.kind,
    status: raw.status,
    summary: raw.summary,
    error: "error" in raw && typeof raw.error === "string" ? raw.error : null,
    itemsUpdated:
      "itemsUpdated" in raw && typeof raw.itemsUpdated === "number" ? raw.itemsUpdated : 0,
    revision: "revision" in raw && typeof raw.revision === "string" ? raw.revision : null,
    createdAt: raw.createdAt,
  };
}

function parseSyncStatus(raw: unknown): SyncStatusResponse | null {
  if (typeof raw !== "object" || raw === null) {
    return null;
  }
  if (!("coc" in raw) || !("reddit" in raw) || !("recentRuns" in raw)) {
    return null;
  }
  if (typeof raw.coc !== "object" || raw.coc === null) {
    return null;
  }
  if (typeof raw.reddit !== "object" || raw.reddit === null) {
    return null;
  }
  if (!Array.isArray(raw.recentRuns)) {
    return null;
  }

  const coc = raw.coc;
  const reddit = raw.reddit;
  const pendingPages: Array<{ slug: string; redditSlug: string; title: string }> = [];
  if ("pendingPages" in reddit && Array.isArray(reddit.pendingPages)) {
    const rawPending: Array<unknown> = reddit.pendingPages;
    for (const entry of rawPending) {
      if (
        typeof entry === "object" &&
        entry !== null &&
        "slug" in entry &&
        typeof entry.slug === "string" &&
        "redditSlug" in entry &&
        typeof entry.redditSlug === "string" &&
        "title" in entry &&
        typeof entry.title === "string"
      ) {
        pendingPages.push({ slug: entry.slug, redditSlug: entry.redditSlug, title: entry.title });
      }
    }
  }

  return {
    coc: {
      configured:
        "configured" in coc && typeof coc.configured === "boolean" ? coc.configured : false,
      authMode:
        "authMode" in coc && typeof coc.authMode === "string" ? coc.authMode : "unconfigured",
      cronEnabled:
        "cronEnabled" in coc && typeof coc.cronEnabled === "boolean" ? coc.cronEnabled : true,
      lastRun:
        "lastRun" in coc && typeof coc.lastRun === "object" && coc.lastRun !== null
          ? {
              status:
                "status" in coc.lastRun && typeof coc.lastRun.status === "string"
                  ? coc.lastRun.status
                  : "unknown",
              summary:
                "summary" in coc.lastRun && typeof coc.lastRun.summary === "string"
                  ? coc.lastRun.summary
                  : "",
              error:
                "error" in coc.lastRun && typeof coc.lastRun.error === "string"
                  ? coc.lastRun.error
                  : null,
              itemsUpdated:
                "itemsUpdated" in coc.lastRun && typeof coc.lastRun.itemsUpdated === "number"
                  ? coc.lastRun.itemsUpdated
                  : 0,
              createdAt:
                "createdAt" in coc.lastRun && typeof coc.lastRun.createdAt === "string"
                  ? coc.lastRun.createdAt
                  : "",
            }
          : null,
    },
    reddit: {
      configured:
        "configured" in reddit && typeof reddit.configured === "boolean"
          ? reddit.configured
          : false,
      subreddit:
        "subreddit" in reddit && typeof reddit.subreddit === "string"
          ? reddit.subreddit
          : "RedditClanSystem",
      pendingCount:
        "pendingCount" in reddit && typeof reddit.pendingCount === "number"
          ? reddit.pendingCount
          : 0,
      pendingPages,
      lastRun:
        "lastRun" in reddit && typeof reddit.lastRun === "object" && reddit.lastRun !== null
          ? {
              status:
                "status" in reddit.lastRun && typeof reddit.lastRun.status === "string"
                  ? reddit.lastRun.status
                  : "unknown",
              summary:
                "summary" in reddit.lastRun && typeof reddit.lastRun.summary === "string"
                  ? reddit.lastRun.summary
                  : "",
              error:
                "error" in reddit.lastRun && typeof reddit.lastRun.error === "string"
                  ? reddit.lastRun.error
                  : null,
              revision:
                "revision" in reddit.lastRun && typeof reddit.lastRun.revision === "string"
                  ? reddit.lastRun.revision
                  : null,
              createdAt:
                "createdAt" in reddit.lastRun && typeof reddit.lastRun.createdAt === "string"
                  ? reddit.lastRun.createdAt
                  : "",
            }
          : null,
      previewMarkdown:
        "previewMarkdown" in reddit && typeof reddit.previewMarkdown === "string"
          ? reddit.previewMarkdown
          : "",
    },
    recentRuns: raw.recentRuns
      .map(parseSyncRun)
      .filter((item): item is SyncRunRecord => item !== null),
  };
}

async function readError(response: Response, fallback: string): Promise<string> {
  try {
    const data: unknown = await response.json();
    if (typeof data === "object" && data !== null && "message" in data) {
      if (typeof data.message === "string") {
        return data.message;
      }
      if (Array.isArray(data.message)) {
        return data.message.join(", ");
      }
    }
  } catch {
    return fallback;
  }
  return fallback;
}

export const useSyncStore = defineStore("sync", () => {
  const status = ref<SyncStatusResponse | null>(null);
  const loading = ref(false);
  const cocRunning = ref(false);
  const redditRunning = ref(false);
  const error = ref<string | null>(null);

  async function fetchStatus(): Promise<void> {
    loading.value = true;
    error.value = null;
    try {
      const response = await fetch(`${API_BASE}/admin/sync/status`, { credentials: "include" });
      if (!response.ok) {
        error.value = await readError(response, "Unable to load sync status.");
        return;
      }
      status.value = parseSyncStatus(await response.json());
    } catch {
      error.value = "API unreachable — unable to load sync status.";
    } finally {
      loading.value = false;
    }
  }

  async function runCocSync(): Promise<{ status: string; summary: string; errors: Array<string> }> {
    cocRunning.value = true;
    try {
      const response = await fetch(`${API_BASE}/admin/sync/coc`, {
        method: "POST",
        credentials: "include",
      });
      if (!response.ok) {
        throw new Error(await readError(response, "Clash of Clans sync failed."));
      }
      const data: unknown = await response.json();
      await fetchStatus();
      if (typeof data === "object" && data !== null) {
        return {
          status: "status" in data && typeof data.status === "string" ? data.status : "success",
          summary:
            "summary" in data && typeof data.summary === "string" ? data.summary : "Sync finished.",
          errors:
            "errors" in data && Array.isArray(data.errors)
              ? data.errors.filter((item): item is string => typeof item === "string")
              : [],
        };
      }
      return { status: "success", summary: "Sync finished.", errors: [] };
    } finally {
      cocRunning.value = false;
    }
  }

  async function pushRedditWiki(reason: string): Promise<string> {
    redditRunning.value = true;
    try {
      const response = await fetch(`${API_BASE}/admin/sync/reddit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ reason }),
      });
      if (!response.ok) {
        throw new Error(await readError(response, "Reddit wiki push failed."));
      }
      const data: unknown = await response.json();
      await fetchStatus();
      if (
        typeof data === "object" &&
        data !== null &&
        "summary" in data &&
        typeof data.summary === "string"
      ) {
        return data.summary;
      }
      return "Pushed updates to Reddit wiki.";
    } finally {
      redditRunning.value = false;
    }
  }

  return {
    status,
    loading,
    cocRunning,
    redditRunning,
    error,
    fetchStatus,
    runCocSync,
    pushRedditWiki,
  };
});
