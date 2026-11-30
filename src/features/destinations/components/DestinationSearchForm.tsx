import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { searchSchema } from '../model/search'
import type { SearchValues } from '../model/search'

type DestinationSearchFormProps = {
  query: string
  onSearch: (query: string) => void
}

export function DestinationSearchForm({ query, onSearch }: DestinationSearchFormProps) {
  const { register, handleSubmit, formState: { errors } } = useForm<SearchValues>({
    resolver: zodResolver(searchSchema),
    defaultValues: { query },
  })

  return (
    <form className="search-form" onSubmit={handleSubmit(({ query }) => onSearch(query))} noValidate role="search">
      <label className="search-form__label" htmlFor="destination-query">Назва міста</label>
      <div className="search-form__controls">
        <input
          {...register('query')}
          id="destination-query"
          className="search-form__input"
          type="search"
          placeholder="Наприклад, Київ або Paris"
          maxLength={100}
          aria-invalid={Boolean(errors.query)}
          aria-describedby={errors.query ? 'search-help search-error' : 'search-help'}
        />
        <button className="button" type="submit">Знайти</button>
      </div>
      <p className="search-form__hint" id="search-help">Щонайменше 2 символи. Можна шукати українською або латиницею.</p>
      {errors.query && <p className="search-form__error" id="search-error" role="alert">{errors.query.message}</p>}
    </form>
  )
}
