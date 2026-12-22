import { lazy, Suspense, useEffect, useState } from 'react'
import { BoardErrorBoundary } from './features/board/BoardErrorBoundary'
import { useTableStore } from './features/table/store'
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
  const [mapUrl, setMapUrl] = useState<string | null>(null)
  const [mapName, setMapName] = useState('Mapa de ejemplo')
  const { gridSize, showGrid, tokens } = room.scene
  const selectedToken =
    tokens.find((token) => token.id === selectedTokenId) ?? null
  useEffect(
    () => () => {
      if (mapUrl) URL.revokeObjectURL(mapUrl)
    },
    [mapUrl],
  )
  function changeMap(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return
    setMapUrl(URL.createObjectURL(file))
    setMapName(file.name)
    resetView()
  }
  return (
    <main className="tabletop-app">
      <header className="topbar">
        <div>
          <p className="eyebrow">Capa 2 · tablero local</p>
          <h1>Mesa 2D</h1>
        </div>
        <div className="connection-status" role="status">
          <span aria-hidden="true" />
          Modo local
        </div>
      </header>
      <section className="table-layout" aria-label="Mesa virtual local">
        <aside className="toolbar" aria-label="Controles del tablero">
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
          </div>
          <div className="control-group">
            <h2>Cuadrícula</h2>
            <label className="toggle-label">
              <input
                type="checkbox"
                checked={showGrid}
                onChange={(event) => setShowGrid(event.target.checked)}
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
              onChange={(event) => setGridSize(Number(event.target.value))}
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
            <button type="button" onClick={addToken}>
              Añadir ficha
            </button>
            {selectedToken ? (
              <>
                <p className="control-help">
                  Seleccionada: {selectedToken.name}
                </p>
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
                  onChange={(event) =>
                    updateToken(selectedToken.id, {
                      size: Number(event.target.value),
                    })
                  }
                />
                <button
                  className="danger-button"
                  type="button"
                  onClick={deleteSelectedToken}
                >
                  Borrar ficha
                </button>
              </>
            ) : (
              <p className="control-help">
                Selecciona una ficha en el tablero.
              </p>
            )}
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
                onMoveToken={(id, x, y) => updateToken(id, { x, y })}
              />
            </Suspense>
          </BoardErrorBoundary>
        </section>
      </section>
    </main>
  )
}
export default App
