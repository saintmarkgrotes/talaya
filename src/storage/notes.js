export const NOTES_STORAGE_KEY = "@talaya/notes:v1";

/** @typedef {{ id: string, title: string, content: string, createdAt: string, updatedAt: string }} Note */
/** @typedef {{ getItem: (key: string) => Promise<string | null>, setItem: (key: string, value: string) => Promise<unknown> }} Storage */

/** @param {Note[]} notes */
export function sortNotes(notes) {
  return [...notes].sort(
    (a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt),
  );
}

/** @param {Storage} storage @returns {Promise<Note[]>} */
export async function readNotes(storage) {
  const saved = await storage.getItem(NOTES_STORAGE_KEY);
  if (saved === null) return [];
  // AsyncStorage stores strings. Parse JSON back into an array, then validate it.
  const notes = JSON.parse(saved);
  if (
    !Array.isArray(notes) ||
    !notes.every(
      (note) =>
        note &&
        typeof note.id === "string" &&
        note.id.length > 0 &&
        typeof note.title === "string" &&
        typeof note.content === "string" &&
        typeof note.createdAt === "string" &&
        Number.isFinite(Date.parse(note.createdAt)) &&
        typeof note.updatedAt === "string" &&
        Number.isFinite(Date.parse(note.updatedAt)),
    ) ||
    new Set(notes.map((note) => note.id)).size !== notes.length
  ) {
    // Never replace unreadable saved data with an empty notebook.
    throw new Error("The saved notebook could not be read.");
  }
  return sortNotes(notes);
}

/** @param {Storage} storage @param {Note[]} notes */
export async function writeNotes(storage, notes) {
  // Serialize the updated array; callers update the UI only after this succeeds.
  await storage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
}

/** @param {Note[]} notes @param {string | null} id @param {string} title @param {string} content */
export function upsertNote(notes, id, title, content) {
  const trimmedTitle = title.trim();
  const trimmedContent = content.trim();
  if (!trimmedTitle || !trimmedContent)
    throw new Error("Add a title and a thought before saving.");
  const existing = id === null ? null : notes.find((note) => note.id === id);
  if (id !== null && !existing)
    throw new Error("This note is no longer available.");
  const timestamp = new Date().toISOString();
  let newId = id;
  if (newId === null) {
    do {
      newId = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    } while (notes.some((note) => note.id === newId));
  }
  const note = {
    id: newId,
    title: trimmedTitle,
    content: trimmedContent,
    createdAt: existing ? existing.createdAt : timestamp,
    updatedAt: timestamp,
  };
  return sortNotes(
    existing
      ? notes.map((item) => (item.id === id ? note : item))
      : [...notes, note],
  );
}
