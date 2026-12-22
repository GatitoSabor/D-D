import { Component, type ErrorInfo, type ReactNode } from 'react'

type Props = { children: ReactNode }
type State = { failed: boolean }

export class BoardErrorBoundary extends Component<Props, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('No fue posible iniciar el tablero PixiJS.', error, info)
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="board-message" role="alert">
          No fue posible iniciar el tablero. Recarga la página para reintentar.
        </div>
      )
    }

    return this.props.children
  }
}
