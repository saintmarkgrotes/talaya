import { useEffect, useRef, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { readNotes, sortNotes, upsertNote, writeNotes } from "../storage/notes";

export default function useNotes() {
  const [notes, setNotes] = useState(
    /** @type {import('../storage/notes').Note[]} */ ([]),
  );
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const ready = useRef(false);
  const busy = useRef(false);
  const currentNotes = useRef(notes);

  function loadNotes() {
    if (busy.current) return;
    busy.current = true;
    ready.current = false;
    // Promise callbacks run after the storage read, outside the initial render/effect.
    void readNotes(AsyncStorage)
      .then((savedNotes) => {
        currentNotes.current = savedNotes;
        setNotes(savedNotes);
        ready.current = true;
      })
      .catch(() => {
        setLoadError(
          "Your notebook couldn’t be opened. Your stored notes have not been changed. Please try again.",
        );
      })
      .finally(() => {
        busy.current = false;
        setLoading(false);
      });
  }

  // The empty dependency array loads saved notes once when the app mounts.
  useEffect(() => {
    void loadNotes();
  }, []);

  function retry() {
    if (busy.current) return;
    setLoading(true);
    setLoadError("");
    void loadNotes();
  }

  /** @param {(current: import('../storage/notes').Note[]) => import('../storage/notes').Note[]} update */
  async function commit(update) {
    if (!ready.current || busy.current)
      throw new Error("Please wait for your notebook.");
    // A synchronous lock prevents rapid taps from starting overlapping writes.
    busy.current = true;
    setSaving(true);
    try {
      const nextNotes = sortNotes(update(currentNotes.current));
      await writeNotes(AsyncStorage, nextNotes);
      currentNotes.current = nextNotes;
      setNotes(nextNotes);
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }

  return {
    notes,
    loading,
    loadError,
    saving,
    retry,
    /** @param {string | null} id @param {string} title @param {string} content */
    saveNote: (id, title, content) =>
      commit((current) => upsertNote(current, id, title, content)),
    /** @param {string} id */
    deleteNote: (id) =>
      commit((current) => current.filter((note) => note.id !== id)),
  };
}
