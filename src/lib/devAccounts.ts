export const DEV_ACCOUNTS = {
  host: {
    id: "host",
    label: "Dev Host",
    email: process.env.NEXT_PUBLIC_DEV_EMAIL ?? "dev.supertrivia@gmail.com",
    password: process.env.NEXT_PUBLIC_DEV_PASSWORD ?? "SuperTriviaDev1!",
    displayName: "Dev Host",
  },
  friend: {
    id: "friend",
    label: "Dev Friend",
    email:
      process.env.NEXT_PUBLIC_DEV_FRIEND_EMAIL ?? "friend.supertrivia@gmail.com",
    password:
      process.env.NEXT_PUBLIC_DEV_FRIEND_PASSWORD ?? "SuperTriviaFriend1!",
    displayName: "Dev Friend",
  },
} as const;

export type DevAccountId = keyof typeof DEV_ACCOUNTS;

export function isDevPanelEnabled() {
  return process.env.NODE_ENV === "development";
}
