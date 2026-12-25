import { signOut } from "firebase/auth";
import { Pressable, Text, View } from "react-native";
import { auth } from "../../../firebaseConfig";
import { styles } from "../../constants/auth-styles";
import { useAuth } from "../../context/AuthContext";

export default function Home() {
  const { user } = useAuth();
  const name = user?.displayName || user?.email;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Hi, {name} 💜</Text>
      <Text style={styles.subtitle}>How are you feeling today?</Text>

      <Pressable style={styles.button} onPress={() => signOut(auth)}>
        <Text style={styles.buttonText}>Sign Out</Text>
      </Pressable>
    </View>
  );
}