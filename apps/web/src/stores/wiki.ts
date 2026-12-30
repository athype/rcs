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

  return {
    pages,
    loading,
    loaded,
    error,
    fetchPages,
    updatePage,
  };
});
