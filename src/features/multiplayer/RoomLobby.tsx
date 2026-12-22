import { useState } from 'react'
import { createRoomCode, normalizeRoomCode } from './roomCode'
import { createRemoteRoom, joinRemoteRoom, type RoomSession } from './rooms'
import { isSupabaseConfigured } from './supabase'

type Props = {
  gridSize: number
  roomName: string
  showGrid: boolean
  onJoined: (session: RoomSession) => void
}

export function RoomLobby({ gridSize, roomName, showGrid, onJoined }: Props) {
  const [displayName, setDisplayName] = useState('Jugador')
  const [code, setCode] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const enabled = isSupabaseConfigured

  async function run(action: () => Promise<RoomSession>) {
    if (!enabled || busy) return
    setBusy(true)
    setMessage('')
    try {
      onJoined(await action())
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'No se pudo conectar.',
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="control-group">
      <h2>Sala</h2>
      <label className="range-label" htmlFor="player-name">
        Nombre
      </label>
      <input
        id="player-name"
        maxLength={40}
        value={displayName}
        onChange={(event) => setDisplayName(event.target.value)}
      />
      <button
        type="button"
        disabled={!enabled || busy || !displayName.trim()}
        onClick={() =>
          run(() => {
            const roomCode = createRoomCode()
            return createRemoteRoom({
              code: roomCode,
              roomName,
              displayName: displayName.trim(),
              gridSize,
              showGrid,
            })
          })
        }
      >
        {busy ? 'Conectando…' : 'Crear sala'}
      </button>
      <label className="range-label" htmlFor="room-code">
        Código de invitación
      </label>
      <input
        id="room-code"
        maxLength={6}
        placeholder="ABC123"
        value={code}
        onChange={(event) => setCode(normalizeRoomCode(event.target.value))}
      />
      <button
        type="button"
        disabled={!enabled || busy || !displayName.trim() || code.length !== 6}
        onClick={() =>
          run(() => joinRemoteRoom({ code, displayName: displayName.trim() }))
        }
      >
        Unirse a sala
      </button>
      <p className="control-help">
        {message ||
          (enabled
            ? 'Usa un código de seis caracteres para invitar a otro jugador.'
            : 'Configura Supabase para habilitar salas multijugador.')}
      </p>
    </div>
  )
}
