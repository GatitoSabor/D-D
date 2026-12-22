import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { PersistedTableSchema, type Room, type Token } from './models'

const explorer: Token = {
  id: 'explorer',
  name: 'Explorador',
  x: 1200,
  y: 800,
  size: 72,
  color: 0xf59e0b,
  marked: false,
}
const initialRoom = {
  id: 'local-room',
  name: 'Mesa local',
  scene: {
    id: 'local-scene',
    name: 'Escena local',
    gridSize: 100,
    showGrid: true,
    tokens: [explorer],
  },
}
type TableState = {
  room: typeof initialRoom
  selectedTokenId: string | null
  resetCount: number
  setGridSize: (value: number) => void
  setShowGrid: (value: boolean) => void
  selectToken: (id: string | null) => void
  addToken: () => void
  updateToken: (id: string, update: Partial<Token>) => void
  deleteSelectedToken: () => void
  resetView: () => void
  replaceRoom: (room: Room) => void
}
export const useTableStore = create<TableState>()(
  persist(
    (set, get) => ({
      room: initialRoom,
      selectedTokenId: explorer.id,
      resetCount: 0,
      setGridSize: (gridSize) =>
        set((state) => ({
          room: { ...state.room, scene: { ...state.room.scene, gridSize } },
        })),
      setShowGrid: (showGrid) =>
        set((state) => ({
          room: { ...state.room, scene: { ...state.room.scene, showGrid } },
        })),
      selectToken: (selectedTokenId) => set({ selectedTokenId }),
      addToken: () => {
        const id = crypto.randomUUID()
        set((state) => ({
          room: {
            ...state.room,
            scene: {
              ...state.room.scene,
              tokens: [
                ...state.room.scene.tokens,
                {
                  id,
                  name: `Ficha ${state.room.scene.tokens.length + 1}`,
                  x: 600,
                  y: 400,
                  size: 72,
                  color: 0x38bdf8,
                  marked: false,
                },
              ],
            },
          },
          selectedTokenId: id,
        }))
      },
      updateToken: (id, update) =>
        set((state) => ({
          room: {
            ...state.room,
            scene: {
              ...state.room.scene,
              tokens: state.room.scene.tokens.map((token) =>
                token.id === id ? { ...token, ...update } : token,
              ),
            },
          },
        })),
      deleteSelectedToken: () => {
        const id = get().selectedTokenId
        if (!id) return
        set((state) => ({
          room: {
            ...state.room,
            scene: {
              ...state.room.scene,
              tokens: state.room.scene.tokens.filter(
                (token) => token.id !== id,
              ),
            },
          },
          selectedTokenId: null,
        }))
      },
      resetView: () => set((state) => ({ resetCount: state.resetCount + 1 })),
      replaceRoom: (room) => set({ room }),
    }),
    {
      name: 'mesa-2d-v1',
      version: 1,
      partialize: (state) => ({ room: state.room }),
      merge: (persisted, current) => {
        const parsed = PersistedTableSchema.safeParse({
          version: 1,
          ...(persisted as object),
        })
        return parsed.success ? { ...current, room: parsed.data.room } : current
      },
    },
  ),
)
