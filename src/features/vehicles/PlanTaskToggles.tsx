import { useFormContext, useWatch } from 'react-hook-form'
import { getModelPlan, getTaskName } from '../../domain/catalog.ts'
import { useStore } from '../../state/index.ts'
import {
  CheckboxField,
  TaskIcon,
  formChoiceGridClasses,
  formFullRowClasses,
} from '../../shared/ui/index.ts'
import { describeInterval } from './planItemLabels.ts'
import type { EditVehicleFormFields } from './vehicleFormFields.ts'

/**
 * Turn plan tasks on and off for this vehicle (RF-23). The list follows the
 * model chosen in the form; a task turned off keeps its past records.
 */
export function PlanTaskToggles() {
  const { catalog } = useStore()
  const { register } = useFormContext<EditVehicleFormFields>()
  const [brandId, modelId] = useWatch<EditVehicleFormFields, ['brandId', 'modelId']>({
    name: ['brandId', 'modelId'],
  })
  const plan = getModelPlan(catalog, brandId, modelId)

  return (
    <fieldset className={`flex flex-col gap-2 ${formFullRowClasses}`}>
      <legend className="font-medium">Tareas del plan</legend>
      <p className="mb-1 text-sm text-muted text-pretty">
        Desmarca las que no apliquen a este vehículo, por ejemplo Bujías en un motor diésel. Sus
        registros anteriores se conservan.
      </p>
      <div className={formChoiceGridClasses}>
        {plan.map((item) => (
          <CheckboxField
            key={item.task}
            value={item.task}
            label={
              <span className="flex items-center gap-3">
                <TaskIcon taskId={item.task} />
                <span>
                  <span className="block">{getTaskName(catalog, item.task)}</span>
                  <span className="block text-sm text-muted">{describeInterval(item)}</span>
                </span>
              </span>
            }
            {...register('activeTaskIds')}
          />
        ))}
      </div>
    </fieldset>
  )
}
