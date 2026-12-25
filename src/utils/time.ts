// Turns an unlock date into friendly text like "Opens in 3 days"
export function formatTimeLeft(unlockAt: Date): string {
  const ms = unlockAt.getTime() - Date.now();
  if (ms <= 0) return "Ready to open";

  const minutes = Math.ceil(ms / 60000);
  if (minutes < 60) return `Opens in ${minutes} min`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Opens in ${hours} hr${hours > 1 ? "s" : ""}`;

  const days = Math.floor(hours / 24);
  return `Opens in ${days} day${days > 1 ? "s" : ""}`;
}