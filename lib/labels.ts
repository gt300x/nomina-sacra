// Client-safe copies of labels, so the browser never downloads the full corpus.
export const CATEGORY_LABELS = {
  name: "People named Jesus", notice: "Early notices of Christians", scripture: "Gospels and scripture",
  prayer: "Prayers, hymns, sermons", charm: "Charms and healing", inscription: "Christian inscriptions", letter: "Letters", legal: "Contracts and records",
} as const;
export const STATUS_LABELS = { draft: "Draft here", open: "Openly translated", none: "Needs a translation" } as const;
