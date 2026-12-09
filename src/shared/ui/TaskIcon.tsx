import type { ReactNode } from 'react'
import type { TaskId } from '../../domain/types.ts'

// One icon per plan task, so each one is recognized at a glance
// (docs/design.md → Íconos). Same stroke for all; they go with the task
// name, never instead of it.
const TASK_ICONS: Record<TaskId, ReactNode> = {
  oil: <path d="M12 3c-3 4-5 6.5-5 9.5a5 5 0 0 0 10 0C17 9.5 15 7 12 3z" />,
  tireRotation: (
    <>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="3" />
      <path d="M12 4v5M12 15v5M4 12h5M15 12h5" />
    </>
  ),
  engineAirFilter: <path d="M4 5h16l-6 7v6l-4 2v-8z" />,
  cabinAirFilter: <path d="M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7" />,
  brakeFluid: (
    <>
      <circle cx="12" cy="12" r="7" />
      <circle cx="12" cy="12" r="2" />
      <path d="M18 5.5a9 9 0 0 1 0 13" />
    </>
  ),
  coolant: (
    <>
      <path d="M10 13V5a2 2 0 1 1 4 0v8a4 4 0 1 1-4 0z" />
      <path d="M12 9v6" />
    </>
  ),
  sparkPlugs: <path d="M13 3 5 14h6l-1 7 8-11h-6z" />,
  timingBelt: (
    <>
      <circle cx="7" cy="12" r="3" />
      <circle cx="17" cy="12" r="3" />
      <path d="M7 8h10M7 16h10" />
    </>
  ),
  batteryCheck: (
    <>
      <rect x="3" y="7" width="18" height="12" rx="2" />
      <path d="M7 4v3M17 4v3M7 13h3M14 13h3M15.5 11.5v3" />
    </>
  ),
}

/** Wrench: "Otro" tasks, and any task the catalog no longer has. */
const OTHER_ICON = (
  <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17v3h3l5.3-5.3a4 4 0 0 0 5.4-5.4l-2.4 2.4-2.6-2.6z" />
)

type TaskIconProps = {
  /** Leave it out for an "Otro" task. */
  taskId?: TaskId
}

/** The task icon inside its primary-soft rounded square. */
export function TaskIcon({ taskId }: TaskIconProps) {
  const icon =
    taskId !== undefined && Object.hasOwn(TASK_ICONS, taskId) ? TASK_ICONS[taskId] : OTHER_ICON
  return (
    <span className="flex size-10 shrink-0 items-center justify-center rounded-control bg-primary-soft text-primary">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="size-5"
      >
        {icon}
      </svg>
    </span>
  )
}
