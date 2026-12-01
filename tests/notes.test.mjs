import test from "node:test";
import assert from "node:assert/strict";
import {
  NOTES_STORAGE_KEY,
  readNotes,
  sortNotes,
  upsertNote,
  writeNotes,
} from "../src/storage/notes.js";

function memoryStorage(initial = null) {
  let value = initial;
  return {
    async getItem(key) {
      assert.equal(key, NOTES_STORAGE_KEY);
      return value;
    },
    async setItem(key, next) {
      assert.equal(key, NOTES_STORAGE_KEY);
      value = next;
    },
  };
}

test("create, edit, and delete survive fresh reads from storage", async () => {
  const storage = memoryStorage();
  assert.deepEqual(await readNotes(storage), []);
  const created = upsertNote(
    [],
    null,
    " A quiet morning ",
    " Coffee, then a walk. 🌿\nBring a notebook. ",
  );
  await writeNotes(storage, created);
  const reopened = await readNotes(storage);
  assert.deepEqual(reopened, created);
  assert.equal(reopened[0].title, "A quiet morning");
  const edited = upsertNote(
    reopened,
    reopened[0].id,
    "Morning plans",
    "Tea, then a walk.",
  );
  assert.equal(edited[0].id, created[0].id);
  assert.equal(edited[0].createdAt, created[0].createdAt);
  await writeNotes(storage, edited);
  assert.deepEqual(await readNotes(storage), edited);
  await writeNotes(
    storage,
    edited.filter((note) => note.id !== created[0].id),
  );
  assert.deepEqual(await readNotes(storage), []);
});

test("blank titles and content cannot be saved", () => {
  for (const [title, content] of [
    ["", ""],
    ["  ", "Thought"],
    ["Title", "\n\t"],
  ]) {
    assert.throws(
      () => upsertNote([], null, title, content),
      /title and a thought/,
    );
  }
});

test("edits update modification date and sort newest first without changing the original array", () => {
  const older = {
    id: "old",
    title: "Old",
    content: "Old thought",
    createdAt: "2020-01-01T00:00:00.000Z",
    updatedAt: "2020-01-01T00:00:00.000Z",
  };
  const newer = { ...older, id: "new", updatedAt: "2021-01-01T00:00:00.000Z" };
  const original = [older, newer];
  assert.deepEqual(
    sortNotes(original).map((note) => note.id),
    ["new", "old"],
  );
  const edited = upsertNote(original, "old", "Updated", "Updated thought");
  assert.equal(edited[0].id, "old");
  assert.ok(Date.parse(edited[0].updatedAt) > Date.parse(newer.updatedAt));
  assert.equal(original[0].title, "Old");
  assert.equal(edited[0].createdAt, older.createdAt);
});

test("malformed stored data is rejected and never overwritten", async () => {
  for (const raw of ["not json", "{}", "null", "[null]", '[{"id":"x"}]']) {
    const storage = memoryStorage(raw);
    await assert.rejects(readNotes(storage));
    assert.equal(await storage.getItem(NOTES_STORAGE_KEY), raw);
  }
  const [note] = upsertNote([], null, "Title", "Thought");
  await assert.rejects(readNotes(memoryStorage(JSON.stringify([note, note]))));
  await assert.rejects(
    readNotes(
      memoryStorage(JSON.stringify([{ ...note, updatedAt: "invalid" }])),
    ),
  );
});

test("storage errors propagate and a rejected write retains the previous notebook", async () => {
  const original = upsertNote([], null, "Keep me", "Already saved");
  const storage = memoryStorage(JSON.stringify(original));
  storage.setItem = async () => {
    throw new Error("Storage full");
  };
  await assert.rejects(writeNotes(storage, []), /Storage full/);
  assert.deepEqual(await readNotes(storage), original);
  storage.getItem = async () => {
    throw new Error("Storage unavailable");
  };
  await assert.rejects(readNotes(storage), /Storage unavailable/);
});

test("new notes have distinct IDs and editing an unknown note is rejected", () => {
  let notes = [];
  for (let i = 0; i < 100; i++)
    notes = upsertNote(notes, null, `Note ${i}`, "Thought");
  assert.equal(new Set(notes.map((note) => note.id)).size, 100);
  assert.throws(
    () => upsertNote(notes, "missing", "Title", "Content"),
    /no longer available/,
  );
});
