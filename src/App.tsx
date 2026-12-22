import { lazy, Suspense, useEffect, useState } from 'react'
import { BoardErrorBoundary } from './features/board/BoardErrorBoundary'
import './App.css'

const LocalBoard = lazy(() =>
  import('./features/board/LocalBoard').then(({ LocalBoard: Board }) => ({
    default: Board,
  })),
)

function App() {
  const [gridSize, setGridSize] = useState(100)
  const [showGrid, setShowGrid] = useState(true)
  const [mapUrl, setMapUrl] = useState<string | null>(null)
  const [mapName, setMapName] = useState('Mapa de ejemplo')
  const [resetCount, setResetCount] = useState(0)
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
    setResetCount((count) => count + 1)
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
            <button
              type="button"
              onClick={() => setResetCount((count) => count + 1)}
            >
              Restablecer vista
            </button>
          </div>
        </aside>
        <section className="board-panel" aria-label="Tablero">
          <BoardErrorBoundary>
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
              />
            </Suspense>
          </BoardErrorBoundary>
        </section>
      </section>
    </main>
  )
}
export default App
