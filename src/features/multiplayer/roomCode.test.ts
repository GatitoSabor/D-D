import { describe, expect, it } from 'vitest'
import { createRoomCode, normalizeRoomCode } from './roomCode'

describe('room codes', () => {
  it('creates a six-character invitation code', () => {
    expect(createRoomCode(() => 0)).toBe('AAAAAA')
  })

  it('normalizes a shared code before it reaches the service', () => {
    expect(normalizeRoomCode(' ab-12 c ')).toBe('AB12C')
  })
})
