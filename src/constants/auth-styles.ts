import { StyleSheet } from "react-native";

export const colors = {
  background: "#F7F5FF",
  primary: "#6C5CE7",
  text: "#2D2A3E",
  muted: "#7A7790",
  error: "#D63031",
  success: "#00A878",
  border: "#DDD8F5",
};

export const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 24, backgroundColor: colors.background },
  title: { fontSize: 30, fontWeight: "700", color: colors.text, marginBottom: 6 },
  subtitle: { fontSize: 16, color: colors.muted, marginBottom: 28 },
  input: {
    backgroundColor: "#fff", borderWidth: 1, borderColor: colors.border, borderRadius: 12,
    padding: 14, fontSize: 16, marginBottom: 12, color: colors.text,
  },
  button: { backgroundColor: colors.primary, padding: 16, borderRadius: 12, alignItems: "center", marginTop: 8 },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  error: { color: colors.error, marginBottom: 8 },
  success: { color: colors.success, marginBottom: 8 },
  link: { color: colors.primary, fontWeight: "600", textAlign: "center", marginTop: 18 },
  smallLink: { color: colors.primary, textAlign: "right", marginBottom: 8 },
});