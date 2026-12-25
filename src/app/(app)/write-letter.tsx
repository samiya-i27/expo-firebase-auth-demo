import { router } from "expo-router";
import { addDoc, collection, serverTimestamp, Timestamp } from "firebase/firestore";
import { useState } from "react";
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { db } from "../../../firebaseConfig";
import { styles as base, colors } from "../../constants/auth-styles";
import { useAuth } from "../../context/AuthContext";
import { scheduleLetterNotification, setupNotifications } from "../../utils/notifications";

const DAY = 24 * 60 * 60 * 1000;

const DURATIONS = [
  { label: "1 min (demo)", ms: 60 * 1000 },
  { label: "1 week", ms: 7 * DAY },
  { label: "1 month", ms: 30 * DAY },
  { label: "3 months", ms: 90 * DAY },
];

const PROMPTS = [
  "What's stressing you out right now that future you might laugh about?",
  "What are you proud of this week?",
  "What do you hope has changed by the time you read this?",
  "What advice would you give yourself on a hard day?",
  "What's something small that made you smile recently?",
];

export default function WriteLetter() {
  const { user } = useAuth();
  const [message, setMessage] = useState("");
  const [prompt, setPrompt] = useState<string | null>(null);
  const [durationIndex, setDurationIndex] = useState(1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function newPrompt() {
    const options = PROMPTS.filter((p) => p !== prompt);
    setPrompt(options[Math.floor(Math.random() * options.length)]);
  }

  async function handleSeal() {
    if (!user) return;
    if (message.trim().length < 10) {
      setError("Write a little more, at least a sentence 💭");
      return;
    }
    setError("");
    setSaving(true);
    try {
      const unlockAt = new Date(Date.now() + DURATIONS[durationIndex].ms);

      const ref = await addDoc(collection(db, "users", user.uid, "letters"), {
        message: message.trim(),
        prompt,
        createdAt: serverTimestamp(),
        unlockAt: Timestamp.fromDate(unlockAt),
        opened: false,
      });

      const allowed = await setupNotifications();
      if (allowed) await scheduleLetterNotification(ref.id, unlockAt);

      Alert.alert(
        "Letter sealed 💌",
        allowed
          ? "We'll send you a notification when it's ready to open."
          : "Turn on notifications in Settings to get a reminder when it unlocks.",
        [{ text: "OK", onPress: () => router.replace("/letters") }]
      );
    } catch (e) {
      setError("Couldn't save your letter. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={s.container} keyboardShouldPersistTaps="handled">
      <Text style={base.title}>Dear future me…</Text>
      <Text style={base.subtitle}>Write a letter you'll open later. It stays sealed until then.</Text>

      <Pressable onPress={newPrompt} style={s.promptButton}>
        <Text style={s.promptButtonText}>✨ {prompt ? "Try another prompt" : "Need inspiration?"}</Text>
      </Pressable>
      {prompt && <Text style={s.prompt}>"{prompt}"</Text>}

      <TextInput
        style={s.letterInput}
        placeholder="Start writing…"
        multiline
        value={message}
        onChangeText={setMessage}
      />

      <Text style={s.label}>Open this letter in:</Text>
      <View style={s.chipRow}>
        {DURATIONS.map((d, i) => (
          <Pressable key={d.label} onPress={() => setDurationIndex(i)} style={[s.chip, durationIndex === i && s.chipSelected]}>
            <Text style={[s.chipText, durationIndex === i && s.chipTextSelected]}>{d.label}</Text>
          </Pressable>
        ))}
      </View>

      {error ? <Text style={base.error}>{error}</Text> : null}

      <Pressable style={[base.button, saving && base.buttonDisabled]} onPress={handleSeal} disabled={saving}>
        {saving ? <ActivityIndicator color="#fff" /> : <Text style={base.buttonText}>Seal letter 🔒</Text>}
      </Pressable>

      <Pressable onPress={() => router.back()}>
        <Text style={[base.link, { color: colors.muted }]}>Cancel</Text>
      </Pressable>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flexGrow: 1, padding: 24, paddingTop: 60, backgroundColor: colors.background },
  promptButton: { alignSelf: "flex-start", marginBottom: 8 },
  promptButtonText: { color: colors.primary, fontWeight: "600" },
  prompt: { fontStyle: "italic", color: colors.text, marginBottom: 12, lineHeight: 22 },
  letterInput: {
    backgroundColor: "#FFFDF7", borderWidth: 1, borderColor: colors.border, borderRadius: 14,
    padding: 16, fontSize: 16, minHeight: 200, textAlignVertical: "top", color: colors.text, lineHeight: 24,
  },
  label: { fontSize: 16, fontWeight: "600", color: colors.text, marginTop: 20, marginBottom: 10 },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 8 },
  chip: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1, borderColor: colors.border, backgroundColor: "#fff" },
  chipSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.text },
  chipTextSelected: { color: "#fff", fontWeight: "600" },
});