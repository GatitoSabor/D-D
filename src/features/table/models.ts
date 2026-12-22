import { z } from 'zod'

export const TokenSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(80),
  x: z.number().finite(),
  y: z.number().finite(),
  size: z.number().positive().max(400),
  color: z.number().int().min(0).max(0xffffff),
  marked: z.boolean().default(false),
  ownerId: z.string().uuid().optional(),
})
export const SceneSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  gridSize: z.number().min(40).max(200),
  showGrid: z.boolean(),
  tokens: z.array(TokenSchema),
})
export const RoomSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  scene: SceneSchema,
  hostId: z.string().min(1).optional(),
})
export const DiceRollSchema = z.object({
  id: z.string().min(1),
  formula: z.string().min(1),
  total: z.number().int(),
  createdAt: z.string().datetime(),
})
export const PersistedTableSchema = z.object({
  version: z.literal(1),
  room: RoomSchema,
})
export type Token = z.infer<typeof TokenSchema>
export type Scene = z.infer<typeof SceneSchema>
export type Room = z.infer<typeof RoomSchema>
export type DiceRoll = z.infer<typeof DiceRollSchema>
export type PersistedTable = z.infer<typeof PersistedTableSchema>
