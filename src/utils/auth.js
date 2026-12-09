
const USERS_KEY = "ardenrecon_users";
const SESSION_KEY = "ardenrecon_session";

const ITERATIONS = 310000;

function getUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
  } catch {
    return [];
  }
}

function bytesToHex(bytes) {
  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function hexToBytes(hex) {
  return new Uint8Array(
    hex.match(/.{1,2}/g).map((byte) => parseInt(byte, 16))
  );
}

async function hashPassword(password, salt) {
  const encoder = new TextEncoder();

  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );

  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt,
      iterations: ITERATIONS,
      hash: "SHA-256"
    },
    key,
    256
  );

  return bytesToHex(new Uint8Array(bits));
}

function saveSession(user, remember) {
  const session = {
    name: user.name,
    email: user.email,
    loggedInAt: new Date().toISOString()
  };

  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);

  const storage = remember ? localStorage : sessionStorage;
  storage.setItem(SESSION_KEY, JSON.stringify(session));

  return session;
}

export function getCurrentUser() {
  try {
    const session =
      localStorage.getItem(SESSION_KEY) ||
      sessionStorage.getItem(SESSION_KEY);

    return session ? JSON.parse(session) : null;
  } catch {
    return null;
  }
}

export async function registerUser({ name, email, password, remember = true }) {
  const normalizedEmail = email.trim().toLowerCase();
  const normalizedName = name.trim();

  if (!normalizedName || !normalizedEmail || !password) {
    throw new Error("Please complete all required fields.");
  }

  if (password.length < 8) {
    throw new Error("Password must contain at least 8 characters.");
  }

  const users = getUsers();

  if (users.some((user) => user.email === normalizedEmail)) {
    throw new Error("An account with this email already exists.");
  }

  if (!window.crypto || !window.crypto.subtle) {
    throw new Error("Secure password storage is unavailable in this browser.");
  }

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const passwordHash = await hashPassword(password, salt);

  const newUser = {
    name: normalizedName,
    email: normalizedEmail,
    salt: bytesToHex(salt),
    passwordHash,
    createdAt: new Date().toISOString()
  };

  users.push(newUser);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));

  return saveSession(newUser, remember);
}

export async function loginUser({ email, password, remember = true }) {
  const normalizedEmail = email.trim().toLowerCase();
  const users = getUsers();

  const user = users.find(
    (entry) => entry.email === normalizedEmail
  );

  if (!user) {
    throw new Error("Incorrect email or password.");
  }

  const salt = hexToBytes(user.salt);
  const passwordHash = await hashPassword(password, salt);

  if (passwordHash !== user.passwordHash) {
    throw new Error("Incorrect email or password.");
  }

  return saveSession(user, remember);
}

export function logoutUser() {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
}
