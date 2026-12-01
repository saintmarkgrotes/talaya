import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Feather from "@expo/vector-icons/Feather";
import useNotes from "../hooks/useNotes";
import { colors, serif } from "../theme";
import NoteEditor from "./NoteEditor";

/** @param {string} timestamp */
function formatDate(timestamp) {
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function NotesScreen() {
  const { notes, loading, loadError, saving, retry, saveNote, deleteNote } =
    useNotes();
  const [editor, setEditor] = useState(
    /** @type {{ note: import('../storage/notes').Note | null } | null} */ (
      null
    ),
  );
  const [message, setMessage] = useState("");
  const unavailable = loading || Boolean(loadError) || saving;

  /** @param {import('../storage/notes').Note} note */
  function confirmDelete(note) {
    Alert.alert(
      "Delete this note?",
      `“${note.title}” will be permanently removed from your notebook.`,
      [
        { text: "Keep note", style: "cancel" },
        {
          text: "Delete note",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteNote(note.id);
              setMessage("Note deleted.");
            } catch {
              Alert.alert(
                "Couldn’t delete note",
                "Your note is still in your notebook. Please try again.",
              );
            }
          },
        },
      ],
    );
  }

  function newNote() {
    if (!unavailable) {
      setMessage("");
      setEditor({ note: null });
    }
  }

  const header = (
    <View>
      <View style={styles.brandRow}>
        <View style={styles.brandIcon}>
          <Feather name="book-open" size={25} color={colors.green} />
        </View>
        <Text style={styles.brandLabel}>A PLACE FOR YOUR THOUGHTS</Text>
      </View>
      <Text accessibilityRole="header" style={styles.wordmark}>
        Talaya<Text style={styles.period}>.</Text>
      </Text>
      <Text style={styles.tagline}>Every thought, worth keeping.</Text>
      <View style={styles.divider} />
      <View style={styles.sectionRow}>
        <View style={styles.sectionTitleRow}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>
            Your notes
          </Text>
          {!loading && !loadError && (
            <View style={styles.count}>
              <Text
                accessibilityLabel={`${notes.length} saved notes`}
                style={styles.countText}
              >
                {notes.length}
              </Text>
            </View>
          )}
        </View>
        <Feather name="feather" size={20} color={colors.sage} />
      </View>
      <Text style={styles.sectionSubtitle}>
        Little moments. Big ideas. All here.
      </Text>
      {!!message && (
        <Text accessibilityLiveRegion="polite" style={styles.message}>
          {message}
        </Text>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.page}>
        <FlatList
          data={notes}
          keyExtractor={(note) => note.id}
          contentContainerStyle={styles.list}
          ListHeaderComponent={header}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.empty}>
              {loading ? (
                <>
                  <ActivityIndicator size="large" color={colors.green} />
                  <Text style={styles.emptyBody}>Opening your notebook…</Text>
                </>
              ) : loadError ? (
                <>
                  <Feather
                    name="alert-circle"
                    size={38}
                    color={colors.danger}
                  />
                  <Text accessibilityRole="header" style={styles.emptyTitle}>
                    Let’s try that again.
                  </Text>
                  <Text accessibilityRole="alert" style={styles.emptyBody}>
                    {loadError}
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    onPress={retry}
                    style={styles.emptyButton}
                  >
                    <Text style={styles.emptyButtonText}>Try again</Text>
                    <Feather name="refresh-cw" size={16} color={colors.green} />
                  </Pressable>
                </>
              ) : (
                <>
                  <View accessible={false} style={styles.illustration}>
                    <View style={styles.notebook}>
                      <View style={styles.spine} />
                      <Feather name="feather" size={32} color={colors.green} />
                      <View style={styles.notebookLine} />
                      <View style={[styles.notebookLine, styles.shortLine]} />
                    </View>
                    <View style={styles.spark}>
                      <Feather name="plus" size={20} color={colors.sage} />
                    </View>
                  </View>
                  <Text accessibilityRole="header" style={styles.emptyTitle}>
                    A little space for your thoughts.
                  </Text>
                  <Text style={styles.emptyBody}>
                    An idea, a reminder, a moment to remember.{"\n"}Let your
                    first note be the beginning.
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    onPress={newNote}
                    style={({ pressed }) => [
                      styles.emptyButton,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={styles.emptyButtonText}>
                      Write your first note
                    </Text>
                    <Feather
                      name="arrow-right"
                      size={17}
                      color={colors.green}
                    />
                  </Pressable>
                </>
              )}
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Edit ${item.title}`}
                disabled={unavailable}
                onPress={() => {
                  setMessage("");
                  setEditor({ note: item });
                }}
                style={({ pressed }) => [
                  styles.cardBody,
                  pressed && styles.pressed,
                ]}
              >
                <Text numberOfLines={2} style={styles.noteTitle}>
                  {item.title}
                </Text>
                <Text numberOfLines={3} style={styles.preview}>
                  {item.content}
                </Text>
              </Pressable>
              <View style={styles.cardFooter}>
                <View style={styles.dateRow}>
                  <View style={styles.dateDot} />
                  <Text style={styles.date}>
                    Edited {formatDate(item.updatedAt)}
                  </Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Delete ${item.title}`}
                  disabled={unavailable}
                  onPress={() => confirmDelete(item)}
                  style={({ pressed }) => [
                    styles.deleteButton,
                    pressed && styles.pressed,
                  ]}
                >
                  <Feather name="trash-2" size={17} color={colors.muted} />
                </Pressable>
              </View>
            </View>
          )}
          ListFooterComponent={
            !loading && !loadError && notes.length > 0 ? (
              <Text style={styles.endNote}>
                A little more room for whatever comes next.
              </Text>
            ) : undefined
          }
        />
        <View style={styles.bottomBar}>
          <View style={styles.localLabel}>
            <Feather name="smartphone" size={14} color={colors.muted} />
            <Text style={styles.localText}>
              {saving ? "Saving…" : "On your device. Always yours."}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Add a new note"
            accessibilityState={{ disabled: unavailable }}
            disabled={unavailable}
            onPress={newNote}
            style={({ pressed }) => [
              styles.fab,
              unavailable && styles.disabled,
              pressed && styles.pressed,
            ]}
          >
            <Feather name="plus" size={25} color={colors.white} />
          </Pressable>
        </View>
      </View>
      {editor && (
        <NoteEditor
          note={editor.note}
          saving={saving}
          onClose={() => setEditor(null)}
          onSave={async (id, title, content) => {
            await saveNote(id, title, content);
            setMessage("Note saved to your device.");
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.cream },
  page: { flex: 1, width: "100%", maxWidth: 720, alignSelf: "center" },
  list: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 25,
    paddingBottom: 110,
  },
  brandRow: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
    marginBottom: 22,
  },
  brandIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.sageLight,
  },
  brandLabel: {
    flex: 1,
    fontSize: 10,
    letterSpacing: 1.9,
    color: colors.green,
    fontWeight: "600",
    lineHeight: 16,
  },
  wordmark: {
    fontFamily: serif,
    fontSize: 58,
    letterSpacing: -2.5,
    color: colors.ink,
  },
  period: { color: colors.sage },
  tagline: { fontSize: 15, lineHeight: 24, color: colors.muted, marginTop: 6 },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 30 },
  sectionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitleRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  sectionTitle: { fontFamily: serif, fontSize: 27, color: colors.ink },
  count: {
    backgroundColor: colors.sageLight,
    borderRadius: 12,
    minWidth: 28,
    paddingHorizontal: 9,
    paddingVertical: 4,
    alignItems: "center",
  },
  countText: { fontSize: 12, fontWeight: "600", color: colors.green },
  sectionSubtitle: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 8,
    marginBottom: 24,
    lineHeight: 18,
  },
  message: { fontSize: 12, color: colors.green, marginBottom: 16 },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 20,
  },
  illustration: {
    width: 154,
    height: 154,
    borderRadius: 77,
    backgroundColor: colors.sageLight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 26,
  },
  notebook: {
    width: 84,
    height: 108,
    borderWidth: 1.5,
    borderColor: colors.sage,
    backgroundColor: colors.cream,
    borderRadius: 9,
    transform: [{ rotate: "-9deg" }],
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingLeft: 9,
  },
  spine: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 12,
    width: 1,
    backgroundColor: colors.sage,
  },
  notebookLine: {
    width: 32,
    height: 2,
    borderRadius: 1,
    backgroundColor: colors.sage,
  },
  shortLine: { width: 22 },
  spark: { position: "absolute", right: 0, top: 10 },
  emptyTitle: {
    maxWidth: 280,
    fontFamily: serif,
    fontSize: 27,
    lineHeight: 35,
    textAlign: "center",
    color: colors.ink,
  },
  emptyBody: {
    fontSize: 13,
    lineHeight: 23,
    textAlign: "center",
    color: colors.muted,
    marginTop: 14,
    maxWidth: 320,
  },
  emptyButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minHeight: 48,
    padding: 12,
    marginTop: 16,
  },
  emptyButtonText: { fontSize: 14, fontWeight: "600", color: colors.green },
  card: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    marginBottom: 14,
    overflow: "hidden",
  },
  cardBody: { padding: 21, paddingBottom: 12 },
  noteTitle: {
    fontFamily: serif,
    fontSize: 23,
    lineHeight: 30,
    color: colors.ink,
    marginBottom: 9,
  },
  preview: { fontSize: 14, lineHeight: 23, color: colors.muted },
  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: 21,
    paddingRight: 8,
    paddingBottom: 4,
  },
  dateRow: { flex: 1, flexDirection: "row", alignItems: "center", gap: 7 },
  dateDot: {
    height: 5,
    width: 5,
    borderRadius: 3,
    backgroundColor: colors.sage,
  },
  date: { flexShrink: 1, fontSize: 11, color: colors.muted, lineHeight: 18 },
  deleteButton: {
    minWidth: 48,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  endNote: {
    textAlign: "center",
    color: colors.muted,
    fontSize: 12,
    lineHeight: 20,
    paddingVertical: 18,
  },
  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 24,
    paddingVertical: 16,
    backgroundColor: colors.cream,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  localLabel: { flex: 1, flexDirection: "row", alignItems: "center", gap: 7 },
  localText: {
    flexShrink: 1,
    fontSize: 10,
    lineHeight: 16,
    color: colors.muted,
  },
  fab: {
    width: 58,
    height: 58,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.green,
    elevation: 4,
    shadowColor: colors.ink,
    shadowOpacity: 0.14,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  disabled: { opacity: 0.45 },
  pressed: { opacity: 0.65 },
});
