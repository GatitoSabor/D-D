import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { vi } from 'vitest'
import App from './App'

vi.mock('./features/board/LocalBoard', () => ({
  LocalBoard: () => <div aria-label="Tablero 2D local" />,
}))

describe('App', () => {
  it('shows the local-table status', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: 'Mesa 2D' })).toBeInTheDocument()
    expect(screen.getByText('Modo local')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Restablecer vista' }),
    ).toBeInTheDocument()
  })
})
