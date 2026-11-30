import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { stopValuesSchema } from '../model/stop'
import type { StopValues } from '../model/stop'

type StopFormProps = {
  initialValues?: StopValues
  isPending: boolean
  error: Error | null
  onSubmit: (values: StopValues) => void
  onCancel: () => void
}

export function StopForm({ initialValues, isPending, error, onSubmit, onCancel }: StopFormProps) {
  const { register, handleSubmit, formState: { errors } } = useForm<StopValues>({
    resolver: zodResolver(stopValuesSchema),
    defaultValues: initialValues ?? { title: '', startDate: '', endDate: '', notes: '' },
  })

  return (
    <form className="stop-form" onSubmit={handleSubmit(onSubmit)} noValidate aria-busy={isPending}>
      <fieldset className="stop-form__fields" disabled={isPending}>
        <legend className="stop-form__legend">Дані зупинки</legend>
        <div className="stop-form__field">
          <label htmlFor="stop-title">Назва зупинки *</label>
          <input id="stop-title" {...register('title')} maxLength={80} placeholder="Наприклад, Вихідні в Парижі" required aria-invalid={Boolean(errors.title)} aria-describedby={errors.title ? 'stop-title-error' : undefined} />
          {errors.title && <p className="stop-form__error" id="stop-title-error" role="alert">{errors.title.message}</p>}
        </div>
        <div className="stop-form__dates">
          <div className="stop-form__field">
            <label htmlFor="stop-start">Дата прибуття *</label>
            <input id="stop-start" {...register('startDate')} type="date" required aria-invalid={Boolean(errors.startDate)} aria-describedby={errors.startDate ? 'stop-start-error' : undefined} />
            {errors.startDate && <p className="stop-form__error" id="stop-start-error" role="alert">{errors.startDate.message}</p>}
          </div>
          <div className="stop-form__field">
            <label htmlFor="stop-end">Дата від’їзду *</label>
            <input id="stop-end" {...register('endDate')} type="date" required aria-invalid={Boolean(errors.endDate)} aria-describedby={errors.endDate ? 'stop-end-error' : undefined} />
            {errors.endDate && <p className="stop-form__error" id="stop-end-error" role="alert">{errors.endDate.message}</p>}
          </div>
        </div>
        <div className="stop-form__field">
          <label htmlFor="stop-notes">Нотатки</label>
          <textarea id="stop-notes" {...register('notes')} maxLength={1000} rows={4} placeholder="Що хочете відвідати, адреси та інші плани" aria-invalid={Boolean(errors.notes)} aria-describedby={errors.notes ? 'stop-notes-error' : undefined} />
          {errors.notes && <p className="stop-form__error" id="stop-notes-error" role="alert">{errors.notes.message}</p>}
        </div>
      </fieldset>
      {error && <p className="notice notice--error" role="alert">{error.message} Введені дані залишилися у формі.</p>}
      {isPending && <p role="status">Зберігаємо зупинку…</p>}
      <div className="stop-form__actions">
        <button className="button" type="submit" disabled={isPending}>{isPending ? 'Зберігаємо…' : error ? 'Повторити збереження' : 'Зберегти зупинку'}</button>
        <button className="button button--secondary" type="button" onClick={onCancel} disabled={isPending}>Скасувати</button>
      </div>
    </form>
  )
}
