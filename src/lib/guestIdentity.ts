const TOKEN_KEY = "st_guest_token";
const NAME_KEY = "st_guest_name";

export function getOrCreateGuestToken(): string {
  if (typeof window === "undefined") return "";
  let token = window.localStorage.getItem(TOKEN_KEY);
  if (!token) {
    token = crypto.randomUUID();
    window.localStorage.setItem(TOKEN_KEY, token);
  }
  return token;
}

export function getGuestDisplayName(): string {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(NAME_KEY)?.trim() ?? "";
}

export function setGuestDisplayName(name: string) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(NAME_KEY, name.trim());
}

export function normalizeDisplayName(name: string) {
  const cleaned = name.trim().slice(0, 24);
  return cleaned || "Player";
}
