import { router, useLocalSearchParams } from "expo-router";
import { doc, getDoc, serverTimestamp, Timestamp, updateDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { db } from "../../../../firebaseConfig";
import { styles as base, colors } from "../../../constants/auth-styles";
import { useAuth } from "../../../context/AuthContext";

type LoadedLetter = { message: string; prompt: string | null; createdAt: Date | null };

export default function LetterDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const [letter, setLetter] = useState<LoadedLetter | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "locked" | "missing">("loading");

  useEffect(() => {
    if (!user || !id) return;
    (async () => {
      const ref = doc(db, "users", user.uid, "letters", id);
      const snap = await getDoc(ref);
      if (!snap.exists()) return setStatus("missing");

      const data = snap.data();
      const unlockAt = (data.unlockAt as Timestamp).toDate();
      // Double-check on this screen too, so a sealed letter can't be opened early
      if (unlockAt.getTime() > Date.now()) return setStatus("locked");

      setLetter({
        message: data.message,
        prompt: data.prompt ?? null,
        createdAt: data.createdAt ? (data.createdAt as Timestamp).toDate() : null,
      });
      setStatus("ready");

      if (!data.opened) await updateDoc(ref, { opened: true, openedAt: serverTimestamp() });
    })();
  }, [user, id]);

  if (status === "loading") {
    return (
      <View style={[s.container, { justifyContent: "center" }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (status !== "ready" || !letter) {
    return (
      <View style={[s.container, { justifyContent: "center" }]}>
        <Text style={base.title}>{status === "locked" ? "Still sealed 🔒" : "Letter not found"}</Text>
        <Pressable style={base.button} onPress={() => router.replace("/letters")}>
          <Text style={base.buttonText}>Back to my letters</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={s.container}>
      <Text style={s.from}>
        A letter from past you{letter.createdAt ? `, written ${letter.createdAt.toLocaleDateString()}` : ""}
      </Text>

      <View style={s.paper}>
        {letter.prompt && <Text style={s.prompt}>"{letter.prompt}"</Text>}
        <Text style={s.greeting}>Dear future me,</Text>
        <Text style={s.message}>{letter.message}</Text>
      </View>

      <Text style={s.reflect}>How does it feel reading this now? 💭</Text>

      <Pressable style={base.button} onPress={() => router.replace("/write-letter")}>
        <Text style={base.buttonText}>Write back to your future self</Text>
      </Pressable>
      <Pressable onPress={() => router.replace("/letters")}>
        <Text style={[base.link, { color: colors.muted }]}>Back to my letters</Text>
      </Pressable>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flexGrow: 1, padding: 24, paddingTop: 60, backgroundColor: colors.background },
  from: { color: colors.muted, marginBottom: 12 },
  paper: {
    backgroundColor: "#FFFDF7", borderRadius: 16, padding: 22, borderWidth: 1, borderColor: "#EFE6CF",
    shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 8, elevation: 2,
  },
  prompt: { fontStyle: "italic", color: colors.muted, marginBottom: 14 },
  greeting: { fontSize: 18, fontWeight: "600", color: colors.text, marginBottom: 10 },
  message: { fontSize: 17, lineHeight: 27, color: colors.text },
  reflect: { textAlign: "center", color: colors.muted, marginVertical: 20 },
});