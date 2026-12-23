import { lazy, Suspense, useEffect, useState } from 'react'
import { BoardErrorBoundary } from './features/board/BoardErrorBoundary'
import { validateMapImage } from './features/assets/imageValidation'
import { RoomLobby } from './features/multiplayer/RoomLobby'
import {
  deleteRemoteToken,
  loadRoomMembers,
  loadRemoteRoom,
  saveRemoteScene,
  saveRemoteToken,
  seedRemoteTokens,
  subscribeToRoom,
  type RoomSession,
  type RoomMember,
} from './features/multiplayer/rooms'
import { useTableStore } from './features/table/store'
import { rollDice, type RollResult } from './features/dice/roll'
import './App.css'

const LocalBoard = lazy(() =>
  import('./features/board/LocalBoard').then(({ LocalBoard: Board }) => ({
    default: Board,
  })),
)

function App() {
  const room = useTableStore((state) => state.room)
  const selectedTokenId = useTableStore((state) => state.selectedTokenId)
  const resetCount = useTableStore((state) => state.resetCount)
  const setGridSize = useTableStore((state) => state.setGridSize)
  const setShowGrid = useTableStore((state) => state.setShowGrid)
  const selectToken = useTableStore((state) => state.selectToken)
  const addToken = useTableStore((state) => state.addToken)
  const updateToken = useTableStore((state) => state.updateToken)
  const deleteSelectedToken = useTableStore(
    (state) => state.deleteSelectedToken,
  )
  const resetView = useTableStore((state) => state.resetView)
  const replaceRoom = useTableStore((state) => state.replaceRoom)
  const [mapUrl, setMapUrl] = useState<string | null>(null)
  const [mapName, setMapName] = useState('Mapa de ejemplo')
  const [mapError, setMapError] = useState('')
  const [formula, setFormula] = useState('1d20')
  const [rolls, setRolls] = useState<RollResult[]>([])
  const [rollError, setRollError] = useState('')
  const [roomSession, setRoomSession] = useState<RoomSession | null>(null)
  const [members, setMembers] = useState<RoomMember[]>([])
  const [syncError, setSyncError] = useState('')
  const { gridSize, showGrid, tokens } = room.scene
  const selectedToken =
    tokens.find((token) => token.id === selectedTokenId) ?? null
  const otherToken = tokens.find((token) => token.id !== selectedTokenId)
  const distance =
    selectedToken && otherToken
      ? Math.round(
          Math.hypot(
            selectedToken.x - otherToken.x,
            selectedToken.y - otherToken.y,
          ),
        )
      : null
  useEffect(
    () => () => {
      if (mapUrl) URL.revokeObjectURL(mapUrl)
    },
    [mapUrl],
  )
  useEffect(() => {
    if (!roomSession) return
    let active = true
    const sync = async () => {
      try {
        if (roomSession.role === 'host')
          await seedRemoteTokens(roomSession, tokens)
        const remoteRoom = await loadRemoteRoom(roomSession)
        const remoteMembers = await loadRoomMembers(roomSession)
        if (active) {
          replaceRoom(remoteRoom)
          setMembers(remoteMembers)
          setSyncError('')
          selectToken(remoteRoom.scene.tokens[0]?.id ?? null)
        }
      } catch (error) {
        console.error('No se pudo sincronizar la sala.', error)
        if (active) setSyncError('No se pudo sincronizar la sala.')
      }
    }
    void sync()
    const unsubscribe = subscribeToRoom(roomSession, () => {
      void sync()
    })
    return () => {
      active = false
      unsubscribe()
    }
  }, [roomSession?.id])
  const canManage = !roomSession || roomSession.role === 'host'
  function changeGridSize(value: number) {
    setGridSize(value)
    if (roomSession) void saveRemoteScene(roomSession, { gridSize: value })
  }
  function changeGridVisibility(value: boolean) {
    setShowGrid(value)
    if (roomSession) void saveRemoteScene(roomSession, { showGrid: value })
  }
  function changeToken(id: string, patch: Parameters<typeof updateToken>[1]) {
    const current = tokens.find((token) => token.id === id)
    updateToken(id, patch)
    if (roomSession && current)
      void saveRemoteToken(roomSession, { ...current, ...patch }).catch(() =>
        setSyncError('No se pudo guardar la ficha.'),
      )
  }
  function addRemoteToken() {
    if (!canManage) return
    addToken()
    const token = useTableStore
      .getState()
      .room.scene.tokens.find(
        (item) => item.id === useTableStore.getState().selectedTokenId,
      )
    if (roomSession && token) void saveRemoteToken(roomSession, token)
  }
  function deleteRemoteSelected() {
    if (!selectedToken || !canManage) return
    deleteSelectedToken()
    if (roomSession) void deleteRemoteToken(roomSession, selectedToken.id)
  }
  async function changeMap(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      await validateMapImage(file)
      setMapUrl(URL.createObjectURL(file))
      setMapName(file.name)
      setMapError('')
      resetView()
    } catch (error) {
      setMapError(error instanceof Error ? error.message : 'Mapa inválido.')
    }
  }
  function roll(formulaToRoll = formula) {
    try {
      const result = rollDice(formulaToRoll)
      setRolls((items) => [result, ...items].slice(0, 8))
      setRollError('')
    } catch (error) {
      setRollError(error instanceof Error ? error.message : 'Tirada inválida.')
    }
  }
  return (
    <main className="tabletop-app">
      <header className="topbar">
        <div>
          <p className="eyebrow">Capa 6 · mesa 2D</p>
          <h1>Mesa 2D</h1>
        </div>
        <div className="connection-status" role="status">
          <span aria-hidden="true" />
          {roomSession
            ? `Sala ${roomSession.code} · ${roomSession.role === 'host' ? 'Anfitrión' : 'Jugador'}`
            : 'Modo local'}
        </div>
      </header>
      <section className="table-layout" aria-label="Mesa virtual local">
        <aside className="toolbar" aria-label="Controles del tablero">
          <RoomLobby
            gridSize={gridSize}
            roomName={room.name}
            showGrid={showGrid}
            onJoined={setRoomSession}
          />
          {syncError && (
            <p className="sync-error" role="alert">
              {syncError}
            </p>
          )}
          <div className="control-group">
            <h2>Mapa</h2>
            <label className="file-button" htmlFor="map-upload">
              Cargar mapa
            </label>
            <input
              id="map-upload"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={changeMap}
            />
            <p className="control-help" title={mapName}>
              {mapName}
            </p>
            {mapError && (
              <p className="sync-error" role="alert">
                {mapError}
              </p>
            )}
          </div>
          <div className="control-group">
            <h2>Cuadrícula</h2>
            <label className="toggle-label">
              <input
                type="checkbox"
                checked={showGrid}
                disabled={!canManage}
                onChange={(event) => changeGridVisibility(event.target.checked)}
              />
              Mostrar cuadrícula
            </label>
            <label className="range-label" htmlFor="grid-size">
              Tamaño: {gridSize}
            </label>
            <input
              id="grid-size"
              type="range"
              min="40"
              max="200"
              step="10"
              value={gridSize}
              disabled={!canManage}
              onChange={(event) => changeGridSize(Number(event.target.value))}
            />
          </div>
          <div className="control-group controls-note">
            <h2>Navegación</h2>
            <p>Arrastra para desplazar. Usa la rueda para acercar.</p>
            <button type="button" onClick={resetView}>
              Restablecer vista
            </button>
          </div>
          <div className="control-group token-controls">
            <h2>Miniaturas</h2>
            <button
              type="button"
              disabled={!canManage}
              onClick={addRemoteToken}
            >
              Añadir ficha
            </button>
            {selectedToken ? (
              <>
                <p className="control-help">
                  Seleccionada: {selectedToken.name}
                </p>
                {roomSession?.role === 'host' && members.length > 0 && (
                  <label className="range-label" htmlFor="token-owner">
                    Controla la ficha
                    <select
                      id="token-owner"
                      value={selectedToken.ownerId ?? ''}
                      onChange={(event) =>
                        changeToken(selectedToken.id, {
                          ownerId: event.target.value || undefined,
                        })
                      }
                    >
                      <option value="">Sin asignar</option>
                      {members.map((member) => (
                        <option key={member.userId} value={member.userId}>
                          {member.displayName} (
                          {member.role === 'host' ? 'Anfitrión' : 'Jugador'})
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                <label className="range-label" htmlFor="token-size">
                  Escala: {selectedToken.size}
                </label>
                <input
                  id="token-size"
                  type="range"
                  min="36"
                  max="180"
                  step="4"
                  value={selectedToken.size}
                  disabled={Boolean(
                    roomSession &&
                    !canManage &&
                    selectedToken.ownerId !== roomSession.userId,
                  )}
                  onChange={(event) =>
                    changeToken(selectedToken.id, {
                      size: Number(event.target.value),
                    })
                  }
                />
                <button
                  className="danger-button"
                  type="button"
                  disabled={!canManage}
                  onClick={deleteRemoteSelected}
                >
                  Borrar ficha
                </button>
                <button
                  type="button"
                  onClick={() =>
                    changeToken(selectedToken.id, {
                      marked: !selectedToken.marked,
                    })
                  }
                >
                  {selectedToken.marked ? 'Quitar marcador' : 'Marcar ficha'}
                </button>
                {distance !== null && (
                  <p className="control-help">
                    Distancia a {otherToken?.name}: {distance} u.
                  </p>
                )}
              </>
            ) : (
              <p className="control-help">
                Selecciona una ficha en el tablero.
              </p>
            )}
          </div>
          <div className="control-group">
            <h2>Dados</h2>
            <div className="dice-buttons">
              <button type="button" onClick={() => roll('1d20')}>
                d20
              </button>
              <button type="button" onClick={() => roll('1d6')}>
                d6
              </button>
            </div>
            <label className="range-label" htmlFor="dice-formula">
              Fórmula
            </label>
            <input
              id="dice-formula"
              value={formula}
              onChange={(event) => setFormula(event.target.value)}
            />
            <button type="button" onClick={() => roll()}>
              Tirar
            </button>
            {rollError && <p className="control-help">{rollError}</p>}
            <ol className="roll-history">
              {rolls.map((item, index) => (
                <li key={`${item.formula}-${index}`}>
                  <strong>{item.total}</strong> · {item.formula}
                </li>
              ))}
            </ol>
          </div>
        </aside>
        <section className="board-panel" aria-label="Tablero">
          <BoardErrorBoundary key={resetCount}>
            <Suspense
              fallback={
                <div className="board-message">Cargando tablero local…</div>
              }
            >
              <LocalBoard
                gridSize={gridSize}
                mapUrl={mapUrl}
                resetCount={resetCount}
                showGrid={showGrid}
                tokens={tokens}
                selectedTokenId={selectedTokenId}
                onSelectToken={selectToken}
                onMoveToken={(id, x, y) => changeToken(id, { x, y })}
              />
            </Suspense>
          </BoardErrorBoundary>
        </section>
      </section>
    </main>
  )
}
export default App
