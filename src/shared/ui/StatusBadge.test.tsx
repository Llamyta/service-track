import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { TaskStatus } from '../../domain/types.ts'
import { StatusBadge } from './StatusBadge.tsx'

describe('StatusBadge', () => {
  it.each<[TaskStatus, string]>([
    ['overdue', 'Vencido'],
    ['urgent', 'Urgente'],
    ['upcoming', 'Próximo'],
    ['done', 'Al día'],
    ['none', 'Sin registro'],
  ])('shows the %s status with its text "%s", not only its color', (status, label) => {
    render(<StatusBadge status={status} />)

    expect(screen.getByText(label)).toBeTruthy()
  })
})
