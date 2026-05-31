const COLORS = ["#1d9bf0", "#7856ff", "#ff7a00", "#f91880", "#00ba7c", "#ffad1f"];

export function avatarBg(username: string): string {
  return COLORS[username.charCodeAt(0) % COLORS.length];
}
