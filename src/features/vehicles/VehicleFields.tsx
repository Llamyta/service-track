import { useFormContext, useWatch } from 'react-hook-form'
import { findModel, getModels, getModelYears } from '../../domain/catalog.ts'
import { useStore } from '../../state/index.ts'
import { SelectField, TextField } from '../../shared/ui/index.ts'
import type { VehicleFormFields } from './vehicleFormFields.ts'

/**
 * Brand, model and year chosen from the catalog in cascade (RF-02), plus
 * nickname, plate and current km (RF-01). Reused by the edit form.
 */
export function VehicleFields() {
  const { catalog } = useStore()
  const {
    register,
    setValue,
    formState: { errors },
  } = useFormContext<VehicleFormFields>()
  const [brandId, modelId] = useWatch<VehicleFormFields, ['brandId', 'modelId']>({
    name: ['brandId', 'modelId'],
  })
  const models = getModels(catalog, brandId)
  const model = findModel(catalog, brandId, modelId)
  // Newest first: most vehicles are recent.
  const years = model ? getModelYears(model).reverse() : []

  return (
    <>
      <SelectField
        label="Marca"
        error={errors.brandId?.message}
        {...register('brandId', {
          // A model and a year only make sense for the brand they belong to.
          onChange: () => {
            setValue('modelId', '')
            setValue('year', '')
          },
        })}
      >
        <option value="">Elige la marca</option>
        {catalog.brands.map((brand) => (
          <option key={brand.id} value={brand.id}>
            {brand.name}
          </option>
        ))}
      </SelectField>

      <SelectField
        label="Modelo"
        disabled={models.length === 0}
        error={errors.modelId?.message}
        {...register('modelId', { onChange: () => setValue('year', '') })}
      >
        <option value="">{brandId ? 'Elige el modelo' : 'Primero elige la marca'}</option>
        {models.map((option) => (
          <option key={option.id} value={option.id}>
            {option.name}
          </option>
        ))}
      </SelectField>

      <SelectField
        label="Año"
        disabled={years.length === 0}
        error={errors.year?.message}
        {...register('year')}
      >
        <option value="">{model ? 'Elige el año' : 'Primero elige el modelo'}</option>
        {years.map((year) => (
          <option key={year} value={year}>
            {year}
          </option>
        ))}
      </SelectField>

      <TextField
        label="Nombre del vehículo"
        hint="Opcional. Por ejemplo, La camioneta."
        autoComplete="off"
        error={errors.nickname?.message}
        {...register('nickname')}
      />

      <TextField
        label="Placa"
        hint="Opcional. Hasta 10 caracteres."
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        error={errors.plate?.message}
        {...register('plate')}
      />

      <TextField
        label="Km actual"
        inputMode="numeric"
        autoComplete="off"
        placeholder="Por ejemplo, 44.600"
        error={errors.currentKm?.message}
        {...register('currentKm')}
      />
    </>
  )
}
