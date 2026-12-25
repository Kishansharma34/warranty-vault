// Client-side auth (koi server nahi). Password plain text me kabhi save nahi hota:
// PBKDF2-SHA256 + random salt ka hash hi localStorage me jata hai.
// Har user ka data alag key / alag IndexedDB me (userKey, userDbName).
const USERS_KEY = "wv:users";
const SESSION_KEY = "wv:session";
const MAX_USERS = 20;
const MAX_FAILS = 5;
const LOCK_MS = 30 * 1000;
const ITERATIONS = 100000;
const enc = new TextEncoder();
const fails = { name: "", count: 0, until: 0 };

export function normalizeUsername(v) {
  return String(v ?? "").trim().toLowerCase();
}

export function usernameError(v) {
  const u = normalizeUsername(v);
  if (u.length < 3 || u.length > 20) return "Username 3 se 20 characters ka ho";
  if (!/^[a-z0-9._]+$/.test(u)) return "Username me sirf a-z, 0-9, dot aur _ chalega";
  if (!/[a-z0-9]/.test(u)) return "Username me kam se kam ek letter ya number ho";
  return "";
}

export function nameError(v) {
  const n = String(v ?? "").trim().replace(/\s+/g, " ");
  if (n.length < 2) return "Naam kam se kam 2 characters ka ho";
  if (n.length > 40) return "Naam 40 characters se chhota rakho";
  return "";
}

export function passwordError(v) {
  const p = String(v ?? "");
  if (p.length < 6) return "Password kam se kam 6 characters ka ho";
  if (p.length > 64) return "Password 64 characters se chhota rakho";
  if (!p.trim()) return "Password me sirf spaces mat rakho";
  return "";
}

export function safeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export function toHex(bytes) {
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function fromHex(hex) {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return out;
}

export function userKey(userId, name) {
  return `wv:${userId}:${name}`;
}

export function userDbName(userId) {
  return `warranty-vault-${userId}`;
}

function readJSON(store, key, fallback) {
  try {
    const raw = window[store].getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(store, key, value) {
  try {
    window[store].setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function readUsers() {
  const list = readJSON("localStorage", USERS_KEY, []);
  return Array.isArray(list) ? list.filter((u) => u && u.id && u.username && u.salt && u.hash) : [];
}

const subtle = () => globalThis.crypto?.subtle;

async function hashPassword(password, saltHex, iterations = ITERATIONS) {
  const key = await subtle().importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await subtle().deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: fromHex(saltHex), iterations },
    key,
    256
  );
  return toHex(new Uint8Array(bits));
}

function randomHex(bytes) {
  return toHex(globalThis.crypto.getRandomValues(new Uint8Array(bytes)));
}

// "Yaad rakho" ON = localStorage (browser band hone par bhi), OFF = sessionStorage (tab band hone tak)
function readSession() {
  const stored = readJSON("localStorage", SESSION_KEY, null) || readJSON("sessionStorage", SESSION_KEY, null);
  if (!stored?.id || !stored?.token) return null;
  const user = readUsers().find((u) => u.id === stored.id);
  return user && safeEqual(user.token || "", stored.token) ? user : null;
}

export function currentUser() {
  const u = readSession();
  return u ? { id: u.id, username: u.username, name: u.name } : null;
}

export function isLoggedIn() {
  return currentUser() !== null;
}

function clearSession() {
  try { localStorage.removeItem(SESSION_KEY); } catch {}
  try { sessionStorage.removeItem(SESSION_KEY); } catch {}
}

function startSession(user, remember) {
  clearSession();
  const ok = writeJSON(remember ? "localStorage" : "sessionStorage", SESSION_KEY, { id: user.id, token: user.token });
  if (!ok) throw new Error("Login save nahi ho paya (browser storage block hai)");
  return { id: user.id, username: user.username, name: user.name };
}

export function logout() {
  clearSession();
}

// signup -> { user, isFirst }. isFirst = is browser ka pehla account (purana data isi ko milega)
export async function signup({ username, name, password, remember = true }) {
  const problem = usernameError(username) || nameError(name) || passwordError(password);
  if (problem) throw new Error(problem);
  if (!subtle()) throw new Error("Login ke liye HTTPS ya localhost chahiye (Web Crypto nahi mila)");
  const users = readUsers();
  if (users.length >= MAX_USERS) throw new Error(`Ek device par max ${MAX_USERS} accounts ban sakte hain`);
  const uname = normalizeUsername(username);
  if (users.some((u) => u.username === uname)) throw new Error("Ye username pehle se liya hua hai");
  const salt = randomHex(16);
  const user = {
    id: randomHex(8),
    username: uname,
    name: String(name).trim().replace(/\s+/g, " "),
    salt,
    hash: await hashPassword(String(password), salt),
    iterations: ITERATIONS,
    token: randomHex(24),
    createdAt: new Date().toISOString(),
  };
  if (!writeJSON("localStorage", USERS_KEY, [...users, user])) {
    throw new Error("Account save nahi ho paya (browser storage block ya full hai)");
  }
  return { user: startSession(user, remember), isFirst: users.length === 0 };
}

// login -> { user }
export async function login({ username, password, remember = true }) {
  const uname = normalizeUsername(username);
  if (!uname || !password) throw new Error("Username aur password dono bharo");
  if (!subtle()) throw new Error("Login ke liye HTTPS ya localhost chahiye (Web Crypto nahi mila)");
  if (fails.name === uname && fails.until > Date.now()) {
    const sec = Math.ceil((fails.until - Date.now()) / 1000);
    throw new Error(`Bahut baar galat password. ${sec} second baad try karo`);
  }
  const user = readUsers().find((u) => u.username === uname);
  let ok = false;
  if (user) {
    try {
      const hash = await hashPassword(String(password), user.salt, user.iterations || ITERATIONS);
      ok = safeEqual(hash, user.hash);
    } catch {
      throw new Error("Password check nahi ho paya");
    }
  }
  if (!ok) {
    fails.count = fails.name === uname ? fails.count + 1 : 1;
    fails.name = uname;
    if (fails.count >= MAX_FAILS) {
      fails.count = 0;
      fails.until = Date.now() + LOCK_MS;
      throw new Error(`Bahut baar galat password. ${LOCK_MS / 1000} second baad try karo`);
    }
    throw new Error("Username ya password galat hai");
  }
  fails.name = "";
  fails.count = 0;
  fails.until = 0;
  return { user: startSession(user, remember) };
}