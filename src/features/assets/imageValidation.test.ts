import { describe, expect, it } from 'vitest'
import { MAX_MAP_BYTES, validateMapFile } from './imageValidation'

describe('validateMapFile', () => {
  it('accepts supported map formats within the size budget', () =>
    expect(() =>
      validateMapFile(new File(['map'], 'map.webp', { type: 'image/webp' })),
    ).not.toThrow())
  it('rejects unsupported formats and oversized maps', () => {
    expect(() =>
      validateMapFile(new File(['map'], 'map.gif', { type: 'image/gif' })),
    ).toThrow()
    expect(() =>
      validateMapFile(
        new File([new Uint8Array(MAX_MAP_BYTES + 1)], 'map.png', {
          type: 'image/png',
        }),
      ),
    ).toThrow()
  })
})
