import { getSupabaseClient } from './supabase'
import type { Room, Token } from '../table/models'

export type RoomSession = {
  id: string
  code: string
  role: 'host' | 'player'
  userId: string
}
export type RoomMember = {
  userId: string
  displayName: string
  role: 'host' | 'player'
}

async function requireSignedInClient() {
  const client = getSupabaseClient()
  if (!client) throw new Error('Supabase no está configurado.')
  const { data: existingSession } = await client.auth.getSession()
  if (existingSession.session)
    return { client, userId: existingSession.session.user.id }
  const { error } = await client.auth.signInAnonymously()
  if (error) throw error
  const { data: signedInSession } = await client.auth.getSession()
  if (!signedInSession.session) throw new Error('No se pudo iniciar sesión.')
  return { client, userId: signedInSession.session.user.id }
}

export async function createRemoteRoom(input: {
  code: string
  roomName: string
  displayName: string
  gridSize: number
  showGrid: boolean
}): Promise<RoomSession> {
  const { client, userId } = await requireSignedInClient()
  const { data, error } = await client.rpc('create_table_room', {
    p_code: input.code,
    p_name: input.roomName,
    p_display_name: input.displayName,
    p_grid_size: input.gridSize,
    p_show_grid: input.showGrid,
  })
  if (error) throw error
  return { id: String(data), code: input.code, role: 'host', userId }
}

export async function joinRemoteRoom(input: {
  code: string
  displayName: string
}): Promise<RoomSession> {
  const { client, userId } = await requireSignedInClient()
  const { data, error } = await client.rpc('join_table_room', {
    p_code: input.code,
    p_display_name: input.displayName,
  })
  if (error) throw error
  return { id: String(data), code: input.code, role: 'player', userId }
}

type RemoteToken = {
  id: string
  owner_id: string | null
  name: string
  x: number
  y: number
  size: number
  color: number
  marked: boolean
}

function toToken(token: RemoteToken): Token {
  return {
    id: token.id,
    name: token.name,
    x: token.x,
    y: token.y,
    size: token.size,
    color: token.color,
    marked: token.marked,
    ...(token.owner_id ? { ownerId: token.owner_id } : {}),
  }
}

export async function loadRemoteRoom(session: RoomSession): Promise<Room> {
  const client = getSupabaseClient()
  if (!client) throw new Error('Supabase no está configurado.')
  const [roomResult, sceneResult, tokenResult] = await Promise.all([
    client
      .from('table_rooms')
      .select('id,name,host_id')
      .eq('id', session.id)
      .single(),
    client
      .from('table_scenes')
      .select('grid_size,show_grid')
      .eq('room_id', session.id)
      .single(),
    client
      .from('table_tokens')
      .select('id,owner_id,name,x,y,size,color,marked')
      .eq('room_id', session.id),
  ])
  if (roomResult.error || sceneResult.error || tokenResult.error)
    throw roomResult.error || sceneResult.error || tokenResult.error
  return {
    id: roomResult.data.id,
    name: roomResult.data.name,
    hostId: roomResult.data.host_id,
    scene: {
      id: `${session.id}-scene`,
      name: 'Escena remota',
      gridSize: sceneResult.data.grid_size,
      showGrid: sceneResult.data.show_grid,
      tokens: tokenResult.data.map(toToken),
    },
  }
}

export async function loadRoomMembers(
  session: RoomSession,
): Promise<RoomMember[]> {
  const client = getSupabaseClient()
  if (!client) return []
  const { data, error } = await client
    .from('table_members')
    .select('user_id,display_name,role')
    .eq('room_id', session.id)
  if (error) throw error
  return data.map((member) => ({
    userId: member.user_id,
    displayName: member.display_name,
    role: member.role as RoomMember['role'],
  }))
}

export async function seedRemoteTokens(session: RoomSession, tokens: Token[]) {
  const client = getSupabaseClient()
  if (!client || session.role !== 'host') return
  const { error } = await client.from('table_tokens').upsert(
    tokens.map((token) => ({
      id: `${session.id}-${token.id}`,
      room_id: session.id,
      owner_id: session.userId,
      name: token.name,
      x: token.x,
      y: token.y,
      size: token.size,
      color: token.color,
      marked: token.marked,
    })),
  )
  if (error) throw error
}

export function subscribeToRoom(session: RoomSession, onChange: () => void) {
  const client = getSupabaseClient()
  if (!client) return () => {}
  const channel = client
    .channel(`room:${session.id}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'table_scenes',
        filter: `room_id=eq.${session.id}`,
      },
      onChange,
    )
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'table_tokens',
        filter: `room_id=eq.${session.id}`,
      },
      onChange,
    )
    .subscribe()
  return () => {
    void client.removeChannel(channel)
  }
}

export async function saveRemoteScene(
  session: RoomSession,
  patch: { gridSize?: number; showGrid?: boolean },
) {
  if (session.role !== 'host') return
  const client = getSupabaseClient()
  if (!client) return
  const { error } = await client
    .from('table_scenes')
    .update({
      ...(patch.gridSize !== undefined ? { grid_size: patch.gridSize } : {}),
      ...(patch.showGrid !== undefined ? { show_grid: patch.showGrid } : {}),
      updated_at: new Date().toISOString(),
    })
    .eq('room_id', session.id)
  if (error) throw error
}

export async function saveRemoteToken(session: RoomSession, token: Token) {
  const client = getSupabaseClient()
  if (!client) return
  const id = token.id.startsWith(`${session.id}-`)
    ? token.id
    : `${session.id}-${token.id}`
  const row = {
    id,
    room_id: session.id,
    owner_id: token.ownerId ?? session.userId,
    name: token.name,
    x: token.x,
    y: token.y,
    size: token.size,
    color: token.color,
    marked: token.marked,
  }
  const query =
    session.role === 'host'
      ? client.from('table_tokens').upsert(row)
      : client.from('table_tokens').update(row).eq('id', id)
  const { error } = await query
  if (error) throw error
}

export async function deleteRemoteToken(session: RoomSession, tokenId: string) {
  if (session.role !== 'host') return
  const client = getSupabaseClient()
  if (!client) return
  const { error } = await client.from('table_tokens').delete().eq('id', tokenId)
  if (error) throw error
}
