import { router } from "expo-router";
import { signOut } from "firebase/auth";
import { Pressable, Text, View } from "react-native";
import { auth } from "../../../firebaseConfig";
import { colors, styles } from "../../constants/auth-styles";
import { useAuth } from "../../context/AuthContext";

export default function Home() {
  const { user } = useAuth();
  const name = user?.displayName || user?.email;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Hi, {name} 💜</Text>
      <Text style={styles.subtitle}>
        Write a letter to your future self. It stays sealed until the day you choose.
      </Text>

      <Pressable style={styles.button} onPress={() => router.push("/write-letter")}>
        <Text style={styles.buttonText}>✍️  Write a letter</Text>
      </Pressable>

      <Pressable
        style={[styles.button, { backgroundColor: "#fff", borderWidth: 1, borderColor: colors.primary }]}
        onPress={() => router.push("/letters")}
      >
        <Text style={[styles.buttonText, { color: colors.primary }]}>💌  My letters</Text>
      </Pressable>

      <Pressable onPress={() => signOut(auth)}>
        <Text style={[styles.link, { color: colors.muted }]}>Sign out</Text>
      </Pressable>
    </View>
  );
}