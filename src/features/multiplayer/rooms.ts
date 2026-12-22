import { getSupabaseClient } from './supabase'

export type RoomSession = {
  id: string
  code: string
  role: 'host' | 'player'
}

async function requireSignedInClient() {
  const client = getSupabaseClient()
  if (!client) throw new Error('Supabase no está configurado.')
  const { data } = await client.auth.getSession()
  if (data.session) return client
  const { error } = await client.auth.signInAnonymously()
  if (error) throw error
  return client
}

export async function createRemoteRoom(input: {
  code: string
  roomName: string
  displayName: string
  gridSize: number
  showGrid: boolean
}): Promise<RoomSession> {
  const client = await requireSignedInClient()
  const { data, error } = await client.rpc('create_table_room', {
    p_code: input.code,
    p_name: input.roomName,
    p_display_name: input.displayName,
    p_grid_size: input.gridSize,
    p_show_grid: input.showGrid,
  })
  if (error) throw error
  return { id: String(data), code: input.code, role: 'host' }
}

export async function joinRemoteRoom(input: {
  code: string
  displayName: string
}): Promise<RoomSession> {
  const client = await requireSignedInClient()
  const { data, error } = await client.rpc('join_table_room', {
    p_code: input.code,
    p_display_name: input.displayName,
  })
  if (error) throw error
  return { id: String(data), code: input.code, role: 'player' }
}
