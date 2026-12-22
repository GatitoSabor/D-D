const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

export function createRoomCode(random = Math.random) {
  return Array.from(
    { length: 6 },
    () => alphabet[Math.floor(random() * alphabet.length)],
  ).join('')
}

export function normalizeRoomCode(value: string) {
  return value
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
}
