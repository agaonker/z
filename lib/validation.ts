// Pure validation helpers — no I/O, unit-tested in lib/validation.test.ts.

export const USERNAME_RE = /^[a-z0-9_]{3,20}$/;
export const ZWEET_MAX = 280;

export function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase();
}

// Returns an error message, or null if valid. Expects an already-normalized name.
export function validateUsername(username: string): string | null {
  if (!USERNAME_RE.test(username)) {
    return "Username must be 3–20 chars: lowercase letters, numbers, or _.";
  }
  return null;
}

// Returns an error message, or null if valid.
export function validateZweet(content: string): string | null {
  const trimmed = content.trim();
  if (trimmed.length === 0) return "Zweet can't be empty.";
  if (content.length > ZWEET_MAX) return `Zweet must be ${ZWEET_MAX} characters or fewer.`;
  return null;
}
