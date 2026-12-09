import { useFormContext } from 'react-hook-form'
import { getTaskName } from '../../domain/catalog.ts'
import type { Catalog, TaskId } from '../../domain/types.ts'
import {
  CheckboxField,
  TaskIcon,
  formChoiceGridClasses,
  formFullRowClasses,
} from '../../shared/ui/index.ts'
import { CustomTaskList } from './CustomTaskList.tsx'
import type { ServiceFormFields } from './serviceFormFields.ts'

type ServiceTaskPickerProps = {
  catalog: Catalog
  /**
   * The tasks that can be marked: the vehicle's effective plan (disabled
   * tasks are not offered, RF-23) plus, when editing, the record's own.
   */
  taskIds: TaskId[]
}

/** The tasks done in this visit: several plan tasks and "Otro" ones (RF-12, RF-17). */
export function ServiceTaskPicker({ catalog, taskIds }: ServiceTaskPickerProps) {
  const {
    register,
    formState: { errors },
  } = useFormContext<ServiceFormFields>()
  const error = errors.taskIds?.message

  return (
    <fieldset
      className={`flex flex-col gap-2 ${formFullRowClasses}`}
      aria-describedby={error ? 'task-error' : undefined}
    >
      <legend className="font-medium">Tareas realizadas</legend>
      <p className="mb-1 text-sm text-muted">Marca todo lo que se hizo en esta visita.</p>
      <div className={formChoiceGridClasses}>
        {taskIds.map((taskId) => (
          <CheckboxField
            key={taskId}
            value={taskId}
            label={
              <span className="flex items-center gap-3">
                <TaskIcon taskId={taskId} />
                <span>{getTaskName(catalog, taskId)}</span>
              </span>
            }
            {...register('taskIds')}
          />
        ))}
      </div>
      <CustomTaskList />
      {error && (
        <p id="task-error" data-form-error className="text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </fieldset>
  )
}
