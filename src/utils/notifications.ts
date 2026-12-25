import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

// Show notifications even when the app is open
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Ask for permission (only when the user seals their first letter)
export async function setupNotifications(): Promise<boolean> {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("letters", {
      name: "Letters to Future Self",
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  const { status } = await Notifications.getPermissionsAsync();
  if (status === "granted") return true;
  const result = await Notifications.requestPermissionsAsync();
  return result.status === "granted";
}

// Schedule a local notification for when the letter unlocks
export async function scheduleLetterNotification(letterId: string, unlockAt: Date) {
  return Notifications.scheduleNotificationAsync({
    content: {
      title: "A letter from past you is ready 💌",
      body: "Tap to open the letter you wrote to yourself.",
      data: { url: `/letter/${letterId}` },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: unlockAt,
      channelId: "letters",
    },
  });
}