import * as Notifications from "expo-notifications";
import { Stack, router } from "expo-router";
import { useEffect } from "react";
import "../../utils/notifications"; // sets up how notifications are shown

export default function AppLayout() {
  useEffect(() => {
    let isMounted = true;

    function openFromNotification(notification: Notifications.Notification) {
      const url = notification.request.content.data?.url;
      if (typeof url === "string") router.push(url as any);
    }

    // If the app was opened by tapping a notification
    Notifications.getLastNotificationResponseAsync().then((response) => {
      if (isMounted && response?.notification) openFromNotification(response.notification);
    });

    // If a notification is tapped while the app is running
    const subscription = Notifications.addNotificationResponseReceivedListener((response) =>
      openFromNotification(response.notification)
    );

    return () => {
      isMounted = false;
      subscription.remove();
    };
  }, []);

  return <Stack screenOptions={{ headerShown: false }} />;
}