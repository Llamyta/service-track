import { useFieldArray, useFormContext } from 'react-hook-form'
import { Button, TaskIcon, TextField, formChoiceGridClasses } from '../../shared/ui/index.ts'
import type { ServiceFormFields } from './serviceFormFields.ts'

/**
 * "Otro" tasks with a free name (RF-17), such as "Cambio de una llanta".
 * They are kept in the history but never change any task status.
 */
export function CustomTaskList() {
  const {
    control,
    register,
    formState: { errors },
  } = useFormContext<ServiceFormFields>()
  const { fields, append, remove } = useFieldArray({ control, name: 'customTasks' })

  return (
    <div className="flex flex-col gap-3">
      {fields.length > 0 && (
        <div className={formChoiceGridClasses}>
          {fields.map((field, index) => (
            <div key={field.id} className="flex items-start gap-3">
              <span className="mt-8">
                <TaskIcon />
              </span>
              <div className="flex min-w-0 flex-1 flex-col">
                <TextField
                  label="Otro mantenimiento"
                  placeholder="Por ejemplo, Cambio de una llanta"
                  error={errors.customTasks?.[index]?.name?.message}
                  {...register(`customTasks.${index}.name`)}
                />
                <button
                  type="button"
                  onClick={() => remove(index)}
                  className="-ml-2 inline-flex min-h-11 items-center self-start rounded-control px-2 font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-primary"
                >
                  Quitar<span className="sr-only"> este mantenimiento</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      <Button variant="secondary" onClick={() => append({ name: '' })}>
        Agregar otro mantenimiento
      </Button>
    </div>
  )
}
