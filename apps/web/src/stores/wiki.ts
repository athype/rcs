import { ref } from "vue";
import { defineStore } from "pinia";

export interface WikiPageRecord {
  id: string;
  slug: string;
  redditSlug: string;
  title: string;
  eyebrow: string;
  markdown: string;
  revisedBy: string;
  lastRevisedAt: string;
  pendingSync: boolean;
  lastSyncedAt: string | null;
  lastSyncRevision: string | null;
}

export interface WikiRevisionSummary {
  id: string;
  title: string;
  eyebrow: string;
  revisedBy: string;
  lastRevisedAt: string;
  createdAt: string;
}

export interface WikiRevisionRecord extends WikiRevisionSummary {
  markdown: string;
}

const API_BASE = "/api";

function parseWikiPage(raw: unknown): WikiPageRecord | null {
  if (typeof raw !== "object" || raw === null) {
    return null;
  }
  if (
    !("id" in raw) ||
    typeof raw.id !== "string" ||
    !("slug" in raw) ||
    typeof raw.slug !== "string" ||
    !("redditSlug" in raw) ||
    typeof raw.redditSlug !== "string" ||
    !("title" in raw) ||
    typeof raw.title !== "string" ||
    !("markdown" in raw) ||
    typeof raw.markdown !== "string"
  ) {
    return null;
  }

  return {
    id: raw.id,
    slug: raw.slug,
    redditSlug: raw.redditSlug,
    title: raw.title,
    eyebrow: "eyebrow" in raw && typeof raw.eyebrow === "string" ? raw.eyebrow : "",
    markdown: raw.markdown,
    revisedBy: "revisedBy" in raw && typeof raw.revisedBy === "string" ? raw.revisedBy : "unknown",
    lastRevisedAt:
      "lastRevisedAt" in raw && typeof raw.lastRevisedAt === "string"
        ? raw.lastRevisedAt
        : new Date().toISOString(),
    pendingSync:
      "pendingSync" in raw && typeof raw.pendingSync === "boolean" ? raw.pendingSync : false,
    lastSyncedAt:
      "lastSyncedAt" in raw && typeof raw.lastSyncedAt === "string" ? raw.lastSyncedAt : null,
    lastSyncRevision:
      "lastSyncRevision" in raw && typeof raw.lastSyncRevision === "string"
        ? raw.lastSyncRevision
        : null,
  };
}

function parseRevisionSummary(raw: unknown): WikiRevisionSummary | null {
  if (typeof raw !== "object" || raw === null) {
    return null;
  }
  if (
    !("id" in raw) ||
    typeof raw.id !== "string" ||
    !("title" in raw) ||
    typeof raw.title !== "string" ||
    !("eyebrow" in raw) ||
    typeof raw.eyebrow !== "string" ||
    !("revisedBy" in raw) ||
    typeof raw.revisedBy !== "string" ||
    !("lastRevisedAt" in raw) ||
    typeof raw.lastRevisedAt !== "string" ||
    !("createdAt" in raw) ||
    typeof raw.createdAt !== "string"
  ) {
    return null;
  }

  return {
    id: raw.id,
    title: raw.title,
    eyebrow: raw.eyebrow,
    revisedBy: raw.revisedBy,
    lastRevisedAt: raw.lastRevisedAt,
    createdAt: raw.createdAt,
  };
}

function parseRevisionRecord(raw: unknown): WikiRevisionRecord | null {
  const summary = parseRevisionSummary(raw);
  if (
    !summary ||
    typeof raw !== "object" ||
    raw === null ||
    !("markdown" in raw) ||
    typeof raw.markdown !== "string"
  ) {
    return null;
  }
  return { ...summary, markdown: raw.markdown };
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

async function fetchRevisions(slug: string): Promise<Array<WikiRevisionSummary>> {
  const response = await fetch(`${API_BASE}/admin/wiki/${encodeURIComponent(slug)}/revisions`, {
    credentials: "include",
  });
  if (!response.ok) {
    throw new Error(await readError(response, "Unable to load wiki revision history."));
  }
  const data: unknown = await response.json();
  if (
    typeof data === "object" &&
    data !== null &&
    "revisions" in data &&
    Array.isArray(data.revisions)
  ) {
    return data.revisions
      .map(parseRevisionSummary)
      .filter((item): item is WikiRevisionSummary => item !== null);
  }
  throw new Error("Invalid wiki revisions response from API.");
}

async function fetchRevision(slug: string, revisionId: string): Promise<WikiRevisionRecord> {
  const response = await fetch(
    `${API_BASE}/admin/wiki/${encodeURIComponent(slug)}/revisions/${encodeURIComponent(revisionId)}`,
    { credentials: "include" },
  );
  if (!response.ok) {
    throw new Error(await readError(response, "Unable to load wiki revision."));
  }
  const revision = parseRevisionRecord(await response.json());
  if (!revision) {
    throw new Error("Invalid wiki revision response from API.");
  }
  return revision;
}

export const useWikiStore = defineStore("wiki", () => {
  const pages = ref<Array<WikiPageRecord>>([]);
  const loading = ref(false);
  const loaded = ref(false);
  const error = ref<string | null>(null);

  async function fetchPages(force = false): Promise<void> {
    if (loaded.value && !force) {
      return;
    }
    loading.value = true;
    error.value = null;
    try {
      const response = await fetch(`${API_BASE}/wiki`, { credentials: "include" });
      if (!response.ok) {
        error.value = await readError(response, "Unable to load wiki pages.");
        return;
      }
      const data: unknown = await response.json();
      if (
        typeof data === "object" &&
        data !== null &&
        "pages" in data &&
        Array.isArray(data.pages)
      ) {
        pages.value = data.pages
          .map(parseWikiPage)
          .filter((item): item is WikiPageRecord => item !== null);
        loaded.value = true;
      }
    } catch {
      error.value = "API unreachable — showing bundled wiki pages.";
    } finally {
      loading.value = false;
    }
  }

  async function updatePage(
    slug: string,
    patch: { title?: string; eyebrow?: string; markdown?: string },
  ): Promise<WikiPageRecord> {
    const response = await fetch(`${API_BASE}/admin/wiki/${encodeURIComponent(slug)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(patch),
    });
    if (!response.ok) {
      throw new Error(await readError(response, "Failed to update wiki page."));
    }
    const updated = parseWikiPage(await response.json());
    if (!updated) {
      throw new Error("Invalid wiki page response from API.");
    }
    const idx = pages.value.findIndex((item) => item.slug === slug);
    if (idx >= 0) {
      pages.value[idx] = updated;
    }
    return updated;
  }

  async function restoreRevision(slug: string, revisionId: string): Promise<WikiPageRecord> {
    const response = await fetch(
      `${API_BASE}/admin/wiki/${encodeURIComponent(slug)}/revisions/${encodeURIComponent(revisionId)}/restore`,
      {
        method: "POST",
        credentials: "include",
      },
    );
    if (!response.ok) {
      throw new Error(await readError(response, "Failed to restore wiki revision."));
    }
    const updated = parseWikiPage(await response.json());
    if (!updated) {
      throw new Error("Invalid wiki page response from API.");
    }
    const idx = pages.value.findIndex((item) => item.slug === slug);
    if (idx >= 0) {
      pages.value[idx] = updated;
    }
    return updated;
  }

  return {
    pages,
    loading,
    loaded,
    error,
    fetchPages,
    updatePage,
    fetchRevisions,
    fetchRevision,
    restoreRevision,
  };
});
