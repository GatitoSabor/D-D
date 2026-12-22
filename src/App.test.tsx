import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App'

describe('App', () => {
  it('shows the local-table status', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: 'Mesa 2D' })).toBeInTheDocument()
    expect(screen.getByText('Modo local')).toBeInTheDocument()
  })
})
