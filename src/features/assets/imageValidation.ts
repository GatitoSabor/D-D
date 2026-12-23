export const MAX_MAP_BYTES = 10 * 1024 * 1024
export const MAX_MAP_DIMENSION = 4096
const supportedTypes = new Set(['image/png', 'image/jpeg', 'image/webp'])

export function validateMapFile(file: File) {
  if (!supportedTypes.has(file.type)) throw new Error('Usa PNG, JPG o WebP.')
  if (file.size > MAX_MAP_BYTES)
    throw new Error('El mapa supera el límite de 10 MB.')
}

export async function validateMapImage(file: File) {
  validateMapFile(file)
  const url = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    if (image.width > MAX_MAP_DIMENSION || image.height > MAX_MAP_DIMENSION)
      throw new Error('El mapa supera 4096 px por lado.')
  } finally {
    URL.revokeObjectURL(url)
  }
}
