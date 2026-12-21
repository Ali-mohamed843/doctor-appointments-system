import { useState } from 'react'
import { useNavigate } from 'react-router'
import { SearchIcon } from '@/components/ui'

const FIELD = 'flex flex-col gap-0.5 px-4 py-2.5 text-xs font-semibold tracking-[0.06em] text-muted uppercase'
const CONTROL =
  'bg-transparent p-0 text-base font-medium tracking-normal text-ink normal-case outline-none placeholder:text-faint'

export default function HeroSearch({ specialties }) {
  const navigate = useNavigate()
  const [specialty, setSpecialty] = useState('')
  const [name, setName] = useState('')

  const submit = (event) => {
    event.preventDefault()
    const params = new URLSearchParams()
    if (specialty) params.set('specialty', specialty)
    if (name.trim()) params.set('q', name.trim())
    navigate(`/doctors${params.size ? `?${params}` : ''}`)
  }

  return (
    <form
      onSubmit={submit}
      role="search"
      className="flex animate-rise flex-wrap gap-1.5 rounded-tile border border-line bg-paper p-2 shadow-search stagger-3"
    >
      <label className={`${FIELD} flex-[1_1_9.5rem]`}>
        Specialty
        <select value={specialty} onChange={(event) => setSpecialty(event.target.value)} className={CONTROL}>
          <option value="">Any specialty</option>
          {specialties.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </label>
      <label className={`${FIELD} flex-[1_1_10.5rem] sm:border-l sm:border-line`}>
        Doctor name
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="e.g. Hassan"
          className={CONTROL}
        />
      </label>
      <button
        type="submit"
        className="flex min-h-14 flex-none nudge items-center gap-2 rounded-[18px] bg-ember px-6.5 text-base font-bold text-ink"
      >
        <SearchIcon size={18} strokeWidth={2.4} />
        Search
      </button>
    </form>
  )
}
