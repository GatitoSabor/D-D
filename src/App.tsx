import './App.css'

function App() {
  return (
    <main className="app-shell">
      <section className="hero" aria-labelledby="app-title">
        <p className="eyebrow">Mesa virtual · prototipo local</p>
        <h1 id="app-title">Mesa 2D</h1>
        <p className="intro">
          Una base ligera para reunir a tu grupo alrededor de un mapa. La mesa
          todavía funciona sin conexión y no guarda información fuera de este
          navegador.
        </p>
        <div className="status-card" role="status">
          <span className="status-dot" aria-hidden="true" />
          <div>
            <strong>Modo local</strong>
            <p>Sin sala, cuenta ni backend configurados.</p>
          </div>
        </div>
      </section>
      <section className="next-step" aria-labelledby="next-step-title">
        <p className="eyebrow">Próxima capa</p>
        <h2 id="next-step-title">Tablero local</h2>
        <p>
          Aquí aparecerán el mapa, la cuadrícula, el zoom y el paneo cuando
          comience la Capa 2.
        </p>
      </section>
    </main>
  )
}

export default App
