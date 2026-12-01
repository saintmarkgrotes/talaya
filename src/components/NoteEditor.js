import { useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import Feather from "@expo/vector-icons/Feather";
import { colors, serif } from "../theme";

/** @param {{ note: import('../storage/notes').Note | null, saving: boolean, onSave: (id: string | null, title: string, content: string) => Promise<void>, onClose: () => void }} props */
export default function NoteEditor({ note, saving, onSave, onClose }) {
  const [title, setTitle] = useState(note?.title ?? "");
  const [content, setContent] = useState(note?.content ?? "");
  const [error, setError] = useState("");
  const contentInput = useRef(
    /** @type {import('react').ComponentRef<typeof TextInput> | null} */ (null),
  );
  const submitting = useRef(false);
  const dirty =
    title !== (note?.title ?? "") || content !== (note?.content ?? "");
  const canSave = Boolean(title.trim() && content.trim()) && !saving;

  function close() {
    if (saving || submitting.current) return;
    if (!dirty) return onClose();
    Alert.alert("Discard changes?", "Your unsaved words will be lost.", [
      { text: "Keep writing", style: "cancel" },
      { text: "Discard", style: "destructive", onPress: onClose },
    ]);
  }

  async function save() {
    if (!canSave || submitting.current) return;
    submitting.current = true;
    setError("");
    try {
      await onSave(note?.id ?? null, title, content);
      onClose();
    } catch {
      setError(
        "Couldn’t save this note. Your draft is still here. Please try again.",
      );
    } finally {
      submitting.current = false;
    }
  }

  return (
    <Modal
      animationType="slide"
      onRequestClose={close}
      presentationStyle="fullScreen"
    >
      <SafeAreaProvider>
        <SafeAreaView style={styles.safe}>
          <KeyboardAvoidingView
            style={styles.flex}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
          >
            <View style={styles.sheet}>
              <View style={styles.header}>
                <View>
                  <Text style={styles.eyebrow}>YOUR NOTEBOOK</Text>
                  <Text accessibilityRole="header" style={styles.heading}>
                    {note ? "Edit Note" : "New Note"}
                  </Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Close editor"
                  disabled={saving}
                  onPress={close}
                  style={styles.close}
                >
                  <Feather name="x" size={22} color={colors.ink} />
                </Pressable>
              </View>
              <ScrollView
                style={styles.flex}
                contentContainerStyle={styles.fields}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag"
              >
                <Text style={styles.label}>TITLE</Text>
                <TextInput
                  accessibilityLabel="Note title"
                  style={styles.titleInput}
                  placeholder="Give your thought a title"
                  placeholderTextColor={colors.muted}
                  value={title}
                  onChangeText={setTitle}
                  editable={!saving}
                  autoCapitalize="sentences"
                  returnKeyType="next"
                  onSubmitEditing={() => contentInput.current?.focus()}
                />
                <View style={styles.rule} />
                <Text style={styles.label}>YOUR THOUGHTS</Text>
                <TextInput
                  ref={contentInput}
                  accessibilityLabel="Note content"
                  style={styles.contentInput}
                  placeholder="Start anywhere. This space is yours…"
                  placeholderTextColor={colors.muted}
                  value={content}
                  onChangeText={setContent}
                  editable={!saving}
                  multiline
                  textAlignVertical="top"
                  autoCapitalize="sentences"
                  scrollEnabled={false}
                />
              </ScrollView>
              <View style={styles.footer}>
                {!!error && (
                  <Text
                    accessibilityRole="alert"
                    accessibilityLiveRegion="polite"
                    style={styles.error}
                  >
                    {error}
                  </Text>
                )}
                <Text style={styles.hint}>
                  {saving
                    ? "Saving to your device…"
                    : "A title. A thought. Something worth keeping."}
                </Text>
                <View style={styles.actions}>
                  <Pressable
                    accessibilityRole="button"
                    disabled={saving}
                    onPress={close}
                    style={[styles.button, styles.cancel]}
                  >
                    <Text style={styles.cancelText}>Cancel</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ disabled: !canSave, busy: saving }}
                    disabled={!canSave}
                    onPress={save}
                    style={({ pressed }) => [
                      styles.button,
                      styles.save,
                      !canSave && styles.disabled,
                      pressed && styles.pressed,
                    ]}
                  >
                    {saving ? (
                      <ActivityIndicator color={colors.white} />
                    ) : (
                      <Feather name="check" size={18} color={colors.white} />
                    )}
                    <Text style={styles.saveText}>
                      {saving ? "Saving…" : "Save note"}
                    </Text>
                  </Pressable>
                </View>
              </View>
            </View>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safe: { flex: 1, backgroundColor: colors.cream },
  sheet: { flex: 1, width: "100%", maxWidth: 720, alignSelf: "center" },
  header: {
    padding: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  eyebrow: {
    fontSize: 10,
    letterSpacing: 2,
    fontWeight: "700",
    color: colors.green,
    marginBottom: 10,
  },
  heading: { fontFamily: serif, fontSize: 32, color: colors.ink },
  close: {
    minWidth: 48,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 24,
    backgroundColor: colors.sageLight,
  },
  fields: { flexGrow: 1, padding: 24 },
  label: {
    fontSize: 10,
    letterSpacing: 1.8,
    fontWeight: "700",
    color: colors.muted,
    marginBottom: 14,
  },
  titleInput: {
    fontFamily: serif,
    fontSize: 25,
    color: colors.ink,
    paddingVertical: 10,
    paddingHorizontal: 0,
  },
  rule: { height: 1, backgroundColor: colors.border, marginVertical: 24 },
  contentInput: {
    flex: 1,
    minHeight: 180,
    fontSize: 17,
    lineHeight: 29,
    color: colors.ink,
    padding: 0,
  },
  footer: { padding: 20, borderTopWidth: 1, borderTopColor: colors.border },
  hint: {
    textAlign: "center",
    fontSize: 12,
    lineHeight: 18,
    color: colors.muted,
    marginBottom: 16,
  },
  actions: { flexDirection: "row", gap: 12 },
  button: {
    minHeight: 52,
    borderRadius: 16,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  cancel: { flex: 1, borderWidth: 1, borderColor: colors.border },
  cancelText: { fontSize: 15, fontWeight: "600", color: colors.ink },
  save: { flex: 2, backgroundColor: colors.green },
  saveText: { fontSize: 15, fontWeight: "600", color: colors.white },
  disabled: { opacity: 0.5 },
  pressed: { opacity: 0.8 },
  error: {
    color: colors.danger,
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 12,
  },
});
