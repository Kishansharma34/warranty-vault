const KEY = "warranty-vault-name";
const DEFAULT_NAME = "Kishan Sharma";

export function getName() {
  try {
    return (localStorage.getItem(KEY) || "").trim() || DEFAULT_NAME;
  } catch {
    return DEFAULT_NAME;
  }
}

export function setName(name) {
  const clean = String(name).trim().replace(/\s+/g, " ").slice(0, 40);
  if (!clean) return getName();
  try { localStorage.setItem(KEY, clean); } catch {}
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