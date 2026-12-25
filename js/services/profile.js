import { currentUser, userKey } from "./auth.js";

const LEGACY_KEY = "warranty-vault-name";

function key() {
  const user = currentUser();
  return user ? userKey(user.id, "name") : LEGACY_KEY;
}

function defaultName() {
  return currentUser()?.name || "Guest";
}

export function getName() {
  try {
    return (localStorage.getItem(key()) || "").trim() || defaultName();
  } catch {
    return defaultName();
  }
}

export function setName(name) {
  const clean = String(name).trim().replace(/\s+/g, " ").slice(0, 40);
  if (!clean) return getName();
  try { localStorage.setItem(key(), clean); } catch {}
  window.dispatchEvent(new CustomEvent("profile-changed"));
  return clean;
}

export function getFirstName() {
  return getName().split(" ")[0];
}

export function getInitials() {
  const parts = getName().split(" ").filter(Boolean);
  const first = parts[0]?.[0] || "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase() || "U";
}