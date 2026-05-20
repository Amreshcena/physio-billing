// ── AUTH UTILS ──
// Single-user authentication for personal use
// Credentials are stored as SHA-256 hash in localStorage
// Default: username = "admin", password = "physio2024"

const SESSION_KEY = 'physio_session';
const CREDS_KEY   = 'physio_credentials';

// Default credentials (SHA-256 hashes)
// username: admin | password: physio2024
const DEFAULT_CREDENTIALS = {
  username: 'admin',
  // SHA-256 of "physio2024"
  passwordHash: '63efef59fb2274c1f23005e35c380f99ce26f419b32f57eb7745307ec8210095'
};

async function sha256(str) {
  const buf = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(str)
  );
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

export async function login(username, password) {
  const stored = JSON.parse(localStorage.getItem(CREDS_KEY) || 'null') || DEFAULT_CREDENTIALS;
  const hash = await sha256(password);
  if (username.trim().toLowerCase() === stored.username.toLowerCase() && hash === stored.passwordHash) {
    const token = crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36);
    sessionStorage.setItem(SESSION_KEY, token);
    return { ok: true };
  }
  return { ok: false, error: 'Invalid username or password.' };
}

export function isLoggedIn() {
  return !!sessionStorage.getItem(SESSION_KEY);
}

export function logout() {
  sessionStorage.removeItem(SESSION_KEY);
}

export async function changePassword(currentPassword, newPassword) {
  const stored = JSON.parse(localStorage.getItem(CREDS_KEY) || 'null') || DEFAULT_CREDENTIALS;
  const currentHash = await sha256(currentPassword);
  if (currentHash !== stored.passwordHash) {
    return { ok: false, error: 'Current password is incorrect.' };
  }
  const newHash = await sha256(newPassword);
  localStorage.setItem(CREDS_KEY, JSON.stringify({ ...stored, passwordHash: newHash }));
  return { ok: true };
}

export function getUsername() {
  const stored = JSON.parse(localStorage.getItem(CREDS_KEY) || 'null') || DEFAULT_CREDENTIALS;
  return stored.username;
}
