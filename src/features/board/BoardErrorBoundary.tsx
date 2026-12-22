import { Component, type ErrorInfo, type ReactNode } from 'react'

type Props = { children: ReactNode }
type State = { failed: boolean; message: string }

export class BoardErrorBoundary extends Component<Props, State> {
  state: State = { failed: false, message: '' }

  static getDerivedStateFromError(error: Error): State {
    return { failed: true, message: error.message }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('No fue posible iniciar el tablero PixiJS.', error, info)
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="board-message" role="alert">
          No fue posible iniciar el tablero. Recarga la página para reintentar.
          <small>{this.state.message}</small>
        </div>
      )
    }

    return this.props.children
  }
}
