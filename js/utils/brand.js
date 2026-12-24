// Brand ke naam se hamesha same rang (hue) aur initials banata hai
export function brandHue(name) {
  const s = String(name || "").trim().toLowerCase();
  let h = 0;
  for (const ch of s) h = (h * 31 + ch.codePointAt(0)) % 360;
  return h;
}

export function brandInitials(name) {
  const words = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (!words.length) return "?";
  const chars = (w) => Array.from(w);
  if (words.length === 1) return chars(words[0]).slice(0, 2).join("").toUpperCase();
  return (chars(words[0])[0] + chars(words[1])[0]).toUpperCase();
}