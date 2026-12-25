import { router } from "expo-router";
import { collection, onSnapshot, orderBy, query, Timestamp } from "firebase/firestore";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { db } from "../../../firebaseConfig";
import { styles as base, colors } from "../../constants/auth-styles";
import { useAuth } from "../../context/AuthContext";
import { formatTimeLeft } from "../../utils/time";

type Letter = { id: string; unlockAt: Date; opened: boolean };

export default function Letters() {
  const { user } = useAuth();
  const [letters, setLetters] = useState<Letter[]>([]);
  const [loading, setLoading] = useState(true);
  const [, setTick] = useState(0);

  // Live updates from Firestore
  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, "users", user.uid, "letters"), orderBy("unlockAt", "asc"));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setLetters(
          snapshot.docs.map((d) => ({
            id: d.id,
            unlockAt: (d.data().unlockAt as Timestamp).toDate(),
            opened: d.data().opened ?? false,
          }))
        );
        setLoading(false);
      },
      () => setLoading(false)
    );
    return unsubscribe;
  }, [user]);

  // Refresh the countdowns every 15 seconds
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 15000);
    return () => clearInterval(id);
  }, []);

  function handlePress(letter: Letter) {
    if (letter.unlockAt.getTime() > Date.now()) {
      Alert.alert(
        "Still sealed 🔒",
        `This letter opens on ${letter.unlockAt.toLocaleDateString()} at ${letter.unlockAt.toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })}. Good things take time.`
      );
      return;
    }
    router.push({ pathname: "/letter/[id]", params: { id: letter.id } });
  }

  if (loading) {
    return (
      <View style={[s.container, { justifyContent: "center" }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={s.container}>
      <Text style={base.title}>My letters 💌</Text>

      <FlatList
        data={letters}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingVertical: 12 }}
        ListEmptyComponent={
          <Text style={s.empty}>No letters yet. Write one to your future self, and they'll thank you.</Text>
        }
        renderItem={({ item }) => {
          const unlocked = item.unlockAt.getTime() <= Date.now();
          return (
            <Pressable style={[s.card, unlocked && !item.opened && s.cardReady]} onPress={() => handlePress(item)}>
              <Text style={s.icon}>{unlocked ? (item.opened ? "📖" : "💌") : "🔒"}</Text>
              <View style={{ flex: 1 }}>
                <Text style={s.cardTitle}>
                  {unlocked ? (item.opened ? "Opened" : "Ready to open!") : "Sealed letter"}
                </Text>
                <Text style={s.cardText}>
                  {unlocked
                    ? `Unlocked ${item.unlockAt.toLocaleDateString()}`
                    : formatTimeLeft(item.unlockAt)}
                </Text>
              </View>
            </Pressable>
          );
        }}
      />

      <Pressable style={base.button} onPress={() => router.push("/write-letter")}>
        <Text style={base.buttonText}>Write a new letter</Text>
      </Pressable>
      <Pressable onPress={() => router.back()}>
        <Text style={[base.link, { color: colors.muted }]}>Back</Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, padding: 24, paddingTop: 60, backgroundColor: colors.background },
  empty: { color: colors.muted, textAlign: "center", marginTop: 40, lineHeight: 22 },
  card: {
    flexDirection: "row", alignItems: "center", backgroundColor: "#fff", borderRadius: 14,
    padding: 16, marginBottom: 10, borderWidth: 1, borderColor: colors.border,
  },
  cardReady: { borderColor: colors.primary, borderWidth: 2 },
  icon: { fontSize: 28, marginRight: 14 },
  cardTitle: { fontSize: 16, fontWeight: "700", color: colors.text },
  cardText: { color: colors.muted, marginTop: 2 },
});