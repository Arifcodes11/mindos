import { getStore } from "./store";

export async function buildInsights(userId: string) {
  const store = getStore();
  const [memories, reminders] = await Promise.all([
    store.listMemories(userId),
    store.listReminders(userId),
  ]);

  const tagCounts = new Map<string, { tag: string; count: number; titles: string[] }>();
  const monthCounts = new Map<string, number>();
  const pairCounts = new Map<string, { a: string; b: string; count: number }>();
  let totalChars = 0;

  for (const m of memories) {
    totalChars += m.title.length + m.content.length;
    const month = m.createdAt.slice(0, 7);
    monthCounts.set(month, (monthCounts.get(month) ?? 0) + 1);
    const tags = m.tags.length > 0 ? m.tags : ["untagged"];
    for (const tag of tags) {
      const entry = tagCounts.get(tag) ?? { tag, count: 0, titles: [] };
      entry.count += 1;
      entry.titles.push(m.title);
      tagCounts.set(tag, entry);
    }
    const sorted = [...new Set(m.tags)].sort();
    for (let i = 0; i < sorted.length; i++) {
      for (let j = i + 1; j < sorted.length; j++) {
        const key = `${sorted[i]}|${sorted[j]}`;
        const pair = pairCounts.get(key) ?? { a: sorted[i], b: sorted[j], count: 0 };
        pair.count += 1;
        pairCounts.set(key, pair);
      }
    }
  }

  const tags = [...tagCounts.values()].sort((a, b) => b.count - a.count);
  const now = Date.now();
  return {
    total: memories.length,
    totalChars,
    pinnedCount: memories.filter((m) => m.pinned).length,
    tagCount: tags.filter((t) => t.tag !== "untagged").length,
    remindersUpcoming: reminders.filter((r) => new Date(r.datetime).getTime() >= now).length,
    tags,
    clusters: tags.map((t) => ({ name: t.tag, count: t.count, memories: t.titles })),
    cooccurrence: [...pairCounts.values()]
      .sort((a, b) => b.count - a.count)
      .slice(0, 24),
    byMonth: [...monthCounts.entries()]
      .map(([month, count]) => ({ month, count }))
      .sort((a, b) => a.month.localeCompare(b.month)),
    recent: memories.slice(0, 6).map((m) => ({
      id: m.id,
      title: m.title,
      tags: m.tags,
      pinned: m.pinned,
      createdAt: m.createdAt,
    })),
  };
}
