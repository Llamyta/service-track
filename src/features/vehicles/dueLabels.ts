import type { TaskDue } from '../../domain/types.ts'
import { formatDate, formatInteger, formatKm } from '../../shared/format.ts'

// What is left (or how late a task is) in plain words (RF-09): "Faltan 400 km",
// "Atrasado por 30 días". Exactly 0 left is still on time: "Toca hoy".

export function describeRemainingKm(remainingKm: number): string {
  if (remainingKm > 0) {
    return `Faltan ${formatKm(remainingKm)}`
  }
  if (remainingKm === 0) {
    return 'Toca ahora'
  }
  return `Atrasado por ${formatKm(-remainingKm)}`
}

function formatDays(days: number): string {
  return days === 1 ? '1 día' : `${formatInteger(days)} días`
}

export function describeRemainingDays(remainingDays: number): string {
  if (remainingDays > 1) {
    return `Faltan ${formatDays(remainingDays)}`
  }
  if (remainingDays === 1) {
    return 'Falta 1 día'
  }
  if (remainingDays === 0) {
    return 'Toca hoy'
  }
  return `Atrasado por ${formatDays(-remainingDays)}`
}

type DueLine = {
  /** When it is due: "45.000 km" or "15/04/2027". */
  due: string
  remaining: string
}

/** One line per criterion the task has: by km, by time or both. */
export function getDueLines(task: TaskDue): DueLine[] {
  const lines: DueLine[] = []
  if (task.dueKm !== undefined && task.remainingKm !== undefined) {
    lines.push({ due: formatKm(task.dueKm), remaining: describeRemainingKm(task.remainingKm) })
  }
  if (task.dueDate !== undefined && task.remainingDays !== undefined) {
    lines.push({
      due: formatDate(task.dueDate),
      remaining: describeRemainingDays(task.remainingDays),
    })
  }
  return lines
}

/**
 * The criterion that comes first, for the sticker: the one with the larger
 * share of its interval used (the same measure the list is sorted by).
 */
export function getClosestDueLine(task: TaskDue): DueLine | undefined {
  const lines = getDueLines(task)
  if (lines.length < 2 || task.remainingKm === undefined || task.remainingDays === undefined) {
    return lines[0]
  }
  const everyKm = task.planItem.everyKm ?? 1
  // `consumed` is the larger of the km and the time shares, computed the
  // same way, so the km line is the closest one when its share reaches it.
  const kmShare = 1 - task.remainingKm / everyKm
  return kmShare >= task.consumed ? lines[0] : lines[1]
}
