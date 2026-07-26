export const DIARY_STORAGE_KEY = "momo.diary.entries.v1";

function defaultIdFactory() {
  return globalThis.crypto?.randomUUID?.() ??
    `diary-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function createDiaryEntry(
  card,
  {
    idFactory = defaultIdFactory,
    now = () => new Date().toISOString(),
  } = {},
) {
  return {
    id: idFactory(),
    createdAt: now(),
    card,
  };
}

export function readDiaryEntries(storage) {
  try {
    const parsed = JSON.parse(storage.getItem(DIARY_STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveDiaryEntry(storage, entry) {
  const entries = [entry, ...readDiaryEntries(storage)].slice(0, 30);
  storage.setItem(DIARY_STORAGE_KEY, JSON.stringify(entries));
  return entries;
}
