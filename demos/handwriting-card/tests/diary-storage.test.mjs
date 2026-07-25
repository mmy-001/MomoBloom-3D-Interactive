import test from "node:test";
import assert from "node:assert/strict";
import {
  createDiaryEntry,
  DIARY_STORAGE_KEY,
  readDiaryEntries,
  saveDiaryEntry,
} from "../src/diary-storage.mjs";

class MemoryStorage {
  values = new Map();

  getItem(key) {
    return this.values.get(key) ?? null;
  }

  setItem(key, value) {
    this.values.set(key, String(value));
  }
}

function card(index = 0) {
  return {
    schemaVersion: "diary-card.v1",
    diary: { title: `慢慢向前走${index}`, content: ["向前走。"] },
  };
}

test("creates an entry with stable id and ISO time", () => {
  const entry = createDiaryEntry(card(), {
    idFactory: () => "entry-1",
    now: () => "2026-07-25T21:00:00.000Z",
  });

  assert.equal(entry.id, "entry-1");
  assert.equal(entry.createdAt, "2026-07-25T21:00:00.000Z");
  assert.equal(entry.card.schemaVersion, "diary-card.v1");
});

test("saves newest first and keeps only thirty entries", () => {
  const storage = new MemoryStorage();
  for (let index = 0; index < 32; index += 1) {
    saveDiaryEntry(
      storage,
      createDiaryEntry(card(index), {
        idFactory: () => `entry-${index}`,
        now: () => `2026-07-25T21:${String(index).padStart(2, "0")}:00.000Z`,
      }),
    );
  }

  const entries = readDiaryEntries(storage);
  assert.equal(entries.length, 30);
  assert.equal(entries[0].id, "entry-31");
  assert.equal(entries.at(-1).id, "entry-2");
  assert.ok(storage.getItem(DIARY_STORAGE_KEY));
});

test("recovers from malformed saved data", () => {
  const storage = new MemoryStorage();
  storage.setItem(DIARY_STORAGE_KEY, "{not-json");

  assert.deepEqual(readDiaryEntries(storage), []);
});
